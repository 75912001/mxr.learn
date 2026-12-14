import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Question } from '../types/curriculum';
import type {
  KnowledgeProgress,
  LearnerProfile,
  LearnerSettings,
  LearningStore,
  PracticeSessionRecord,
} from '../types/learning';
import {
  createDefaultStore,
  loadLearningStore,
  saveLearningStore,
} from '../services/storage';
import { diagnoseMisconception, isAnswerCorrect } from '../engine/misconceptionAnalyzer';

export interface RecordAnswerResult {
  isCorrect: boolean;
  misconceptionId?: string;
  mistakeMasteredNow?: boolean;
  consecutiveCorrect?: number;
}

interface LearningContextValue {
  store: LearningStore;
  learner: LearnerProfile;
  loading: boolean;
  storageMode: 'local-file' | 'browser-only';
  lastSavedAt: string | null;
  updateSettings: (patch: Partial<LearnerSettings>) => void;
  renameLearner: (newName: string) => void;
  markGuidedTaskCompleted: (kpId: string, taskId: string) => void;
  markStepVisited: (kpId: string, stepIndex: number) => void;
  recordQuestionAnswer: (question: Question, rawAnswer: string) => RecordAnswerResult;
  recordPracticeSession: (session: Omit<PracticeSessionRecord, 'id' | 'completedAt'>) => void;
  importStoreData: (incoming: LearningStore) => void;
  resetLearnerData: () => void;
}

const LearningContext = createContext<LearningContextValue | null>(null);

function ensureKpProgress(learner: LearnerProfile, kpId: string): KnowledgeProgress {
  return (
    learner.progressByKp[kpId] ?? {
      kpId,
      completedGuidedTaskIds: [],
      visitedSteps: [],
      answeredQuestionIds: [],
      correctQuestionIds: [],
      bestAccuracy: 0,
      stars: 0,
    }
  );
}

/** Pure helper exported for unit testing mistake elimination logic */
export function applyAnswerToLearner(
  learner: LearnerProfile,
  question: Question,
  rawAnswer: string,
  nowIso = new Date().toISOString()
): { updatedLearner: LearnerProfile; result: RecordAnswerResult } {
  const correct = isAnswerCorrect(question, rawAnswer);
  const kpProgress = ensureKpProgress(learner, question.kpId);
  const answeredSet = new Set(kpProgress.answeredQuestionIds);
  const correctSet = new Set(kpProgress.correctQuestionIds);
  answeredSet.add(question.id);
  if (correct) correctSet.add(question.id);

  const existingMistake = learner.mistakes[question.id];
  const nextMistakes = { ...learner.mistakes };
  let misconceptionId: string | undefined;
  let mistakeMasteredNow = false;
  let consecutiveCorrect = existingMistake?.consecutiveCorrect ?? 0;

  if (correct) {
    if (existingMistake && !existingMistake.mastered) {
      consecutiveCorrect = existingMistake.consecutiveCorrect + 1;
      const mastered = consecutiveCorrect >= 2;
      mistakeMasteredNow = mastered;
      // If 1/2 done, schedule next review 12 hours later (still manually reviewable anytime)
      const nextReviewDate = new Date(Date.parse(nowIso) + 12 * 3600 * 1000).toISOString();
      nextMistakes[question.id] = {
        ...existingMistake,
        consecutiveCorrect,
        mastered,
        lastReviewedAt: nowIso,
        nextReviewAt: mastered ? existingMistake.nextReviewAt : nextReviewDate,
      };
    }
  } else {
    misconceptionId = diagnoseMisconception(question, rawAnswer);
    consecutiveCorrect = 0;
    const prevWrongs = existingMistake?.wrongAnswers ?? [];
    nextMistakes[question.id] = {
      questionId: question.id,
      unitId: question.unitId,
      kpId: question.kpId,
      prompt: question.prompt,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
      labPreset: question.labPreset,
      wrongAnswers: [...prevWrongs.slice(-4), rawAnswer.trim() || '(未填写)'],
      misconceptionId,
      wrongCount: (existingMistake?.wrongCount ?? 0) + 1,
      consecutiveCorrect: 0,
      mastered: false,
      lastWrongAt: nowIso,
      lastReviewedAt: nowIso,
      nextReviewAt: nowIso,
    };
  }

  const nextProgress: KnowledgeProgress = {
    ...kpProgress,
    answeredQuestionIds: Array.from(answeredSet),
    correctQuestionIds: Array.from(correctSet),
    lastStudiedAt: nowIso,
  };

  return {
    updatedLearner: {
      ...learner,
      progressByKp: {
        ...learner.progressByKp,
        [question.kpId]: nextProgress,
      },
      mistakes: nextMistakes,
    },
    result: {
      isCorrect: correct,
      misconceptionId,
      mistakeMasteredNow,
      consecutiveCorrect,
    },
  };
}

export const LearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [store, setStore] = useState<LearningStore>(() => createDefaultStore());
  const [loading, setLoading] = useState(true);
  const [storageMode, setStorageMode] = useState<'local-file' | 'browser-only'>('local-file');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const storeRef = useRef(store);
  storeRef.current = store;

  useEffect(() => {
    let active = true;
    loadLearningStore().then(({ store: loaded, storageMode: mode }) => {
      if (!active) return;
      setStore(loaded);
      setStorageMode(mode);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const persistStore = useCallback((nextStore: LearningStore) => {
    const stamped: LearningStore = {
      ...nextStore,
      updatedAt: new Date().toISOString(),
    };
    storeRef.current = stamped;
    setStore(stamped);
    saveLearningStore(stamped).then((mode) => {
      setStorageMode(mode);
      setLastSavedAt(new Date().toISOString());
    });
  }, []);

  const updateActiveLearner = useCallback(
    (updater: (learner: LearnerProfile) => LearnerProfile) => {
      const cur = storeRef.current;
      const activeLearner = cur.learners[cur.activeLearnerId] ?? Object.values(cur.learners)[0];
      const updated = updater(activeLearner);
      persistStore({
        ...cur,
        learners: {
          ...cur.learners,
          [updated.id]: updated,
        },
      });
    },
    [persistStore]
  );

  const updateSettings = useCallback(
    (patch: Partial<LearnerSettings>) => {
      updateActiveLearner((learner) => ({
        ...learner,
        settings: { ...learner.settings, ...patch },
      }));
    },
    [updateActiveLearner]
  );

  const renameLearner = useCallback(
    (newName: string) => {
      const trimmed = newName.trim();
      if (!trimmed) return;
      updateActiveLearner((learner) => ({ ...learner, name: trimmed }));
    },
    [updateActiveLearner]
  );

  const markGuidedTaskCompleted = useCallback(
    (kpId: string, taskId: string) => {
      updateActiveLearner((learner) => {
        const cur = ensureKpProgress(learner, kpId);
        if (cur.completedGuidedTaskIds.includes(taskId)) return learner;
        return {
          ...learner,
          progressByKp: {
            ...learner.progressByKp,
            [kpId]: {
              ...cur,
              completedGuidedTaskIds: [...cur.completedGuidedTaskIds, taskId],
              lastStudiedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [updateActiveLearner]
  );

  const markStepVisited = useCallback(
    (kpId: string, stepIndex: number) => {
      updateActiveLearner((learner) => {
        const cur = ensureKpProgress(learner, kpId);
        if (cur.visitedSteps.includes(stepIndex)) return learner;
        return {
          ...learner,
          progressByKp: {
            ...learner.progressByKp,
            [kpId]: {
              ...cur,
              visitedSteps: [...cur.visitedSteps, stepIndex],
              lastStudiedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [updateActiveLearner]
  );

  const recordQuestionAnswer = useCallback(
    (question: Question, rawAnswer: string): RecordAnswerResult => {
      const cur = storeRef.current;
      const activeLearner = cur.learners[cur.activeLearnerId] ?? Object.values(cur.learners)[0];
      const { updatedLearner, result } = applyAnswerToLearner(activeLearner, question, rawAnswer);
      persistStore({
        ...cur,
        learners: {
          ...cur.learners,
          [updatedLearner.id]: updatedLearner,
        },
      });
      return result;
    },
    [persistStore]
  );

  const recordPracticeSession = useCallback(
    (session: Omit<PracticeSessionRecord, 'id' | 'completedAt'>) => {
      const nowIso = new Date().toISOString();
      const fullSession: PracticeSessionRecord = {
        ...session,
        id: `sess_${Date.now()}`,
        completedAt: nowIso,
      };
      updateActiveLearner((learner) => {
        const cur = ensureKpProgress(learner, session.kpId);
        const bestAccuracy = Math.max(cur.bestAccuracy, session.accuracy);
        const stars: 0 | 1 | 2 | 3 =
          bestAccuracy >= 90 ? 3 : bestAccuracy >= 70 ? 2 : bestAccuracy > 0 ? 1 : cur.stars;
        return {
          ...learner,
          progressByKp: {
            ...learner.progressByKp,
            [session.kpId]: {
              ...cur,
              bestAccuracy,
              stars: Math.max(cur.stars, stars) as 0 | 1 | 2 | 3,
              lastStudiedAt: nowIso,
            },
          },
          sessions: [fullSession, ...learner.sessions].slice(0, 100),
        };
      });
    },
    [updateActiveLearner]
  );

  const importStoreData = useCallback(
    (incoming: LearningStore) => {
      if (incoming && incoming.version === 1 && incoming.learners) {
        persistStore(incoming);
      }
    },
    [persistStore]
  );

  const resetLearnerData = useCallback(() => {
    persistStore(createDefaultStore());
  }, [persistStore]);

  const learner = store.learners[store.activeLearnerId] ?? Object.values(store.learners)[0];

  return (
    <LearningContext.Provider
      value={{
        store,
        learner,
        loading,
        storageMode,
        lastSavedAt,
        updateSettings,
        renameLearner,
        markGuidedTaskCompleted,
        markStepVisited,
        recordQuestionAnswer,
        recordPracticeSession,
        importStoreData,
        resetLearnerData,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
};

export function useLearning(): LearningContextValue {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error('useLearning must be used inside LearningProvider');
  return ctx;
}
