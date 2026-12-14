import type { LabPreset } from './curriculum';

export interface MisconceptionDefinition {
  id: string;
  unitId: string;
  name: string;
  shortLabel: string;
  kidTip: string;
  parentGuidance: string;
  homeActivity: string;
  severity: 'high' | 'medium';
}

export interface MistakeRecord {
  questionId: string;
  unitId: string;
  kpId: string;
  prompt: string;
  correctAnswer: string;
  explanation: string[];
  labPreset?: LabPreset;
  wrongAnswers: string[];
  misconceptionId: string;
  wrongCount: number;
  consecutiveCorrect: number;
  mastered: boolean;
  lastWrongAt: string;
  lastReviewedAt?: string;
  nextReviewAt: string;
}

export interface PracticeAttempt {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  misconceptionId?: string;
  timestamp: string;
}

export interface PracticeSessionRecord {
  id: string;
  unitId: string;
  kpId: string;
  mode: 'standard' | 'mistake-review';
  total: number;
  correct: number;
  accuracy: number;
  durationSec: number;
  completedAt: string;
  misconceptionCounts: Record<string, number>;
}

export interface KnowledgeProgress {
  kpId: string;
  completedGuidedTaskIds: string[];
  visitedSteps: number[];
  answeredQuestionIds: string[];
  correctQuestionIds: string[];
  bestAccuracy: number;
  stars: 0 | 1 | 2 | 3;
  lastStudiedAt?: string;
}

export interface LearnerSettings {
  autoReadQuestion: boolean;
  soundEnabled: boolean;
  eyeCareMode: boolean;
}

export interface LearnerProfile {
  id: string;
  name: string;
  gradeLabel: string;
  createdAt: string;
  settings: LearnerSettings;
  progressByKp: Record<string, KnowledgeProgress>;
  mistakes: Record<string, MistakeRecord>;
  sessions: PracticeSessionRecord[];
}

export interface LearningStore {
  version: 1;
  activeLearnerId: string;
  learners: Record<string, LearnerProfile>;
  updatedAt: string;
}
