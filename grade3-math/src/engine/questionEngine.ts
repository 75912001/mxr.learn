import type { Question } from '../types/curriculum';
import type { LearnerProfile } from '../types/learning';

type QuestionGenerator = () => Question[];

const generatorRegistry = new Map<string, QuestionGenerator>();
const poolCache = new Map<string, Question[]>();

export function registerQuestionPool(kpId: string, generator: QuestionGenerator) {
  generatorRegistry.set(kpId, generator);
  poolCache.delete(kpId);
}

export function getQuestionPool(kpId: string): Question[] {
  const cached = poolCache.get(kpId);
  if (cached) return cached;
  const gen = generatorRegistry.get(kpId);
  if (!gen) return [];
  const pool = gen();
  poolCache.set(kpId, pool);
  return pool;
}

export function getQuestionById(kpId: string, questionId: string): Question | undefined {
  return getQuestionPool(kpId).find((q) => q.id === questionId);
}

export function getAllRegisteredPools(): Record<string, Question[]> {
  const result: Record<string, Question[]> = {};
  for (const kpId of generatorRegistry.keys()) {
    result[kpId] = getQuestionPool(kpId);
  }
  return result;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Smart practice drawer:
 * 1. Pull up to 30% due/unmastered mistakes for spaced repetition.
 * 2. Fill remaining slots prioritizing unseen questions with balanced difficulty (40% basic / 40% intermediate / 20% challenge).
 */
export function drawPracticeQuestions(
  kpId: string,
  count: number,
  learner: LearnerProfile
): Question[] {
  const pool = getQuestionPool(kpId);
  if (pool.length === 0) return [];

  const targetCount = Math.min(count, pool.length);
  const selected: Question[] = [];
  const usedIds = new Set<string>();

  // 1. Prioritize active mistakes for this KP
  const now = Date.now();
  const activeMistakes = Object.values(learner.mistakes)
    .filter((m) => m.kpId === kpId && !m.mastered)
    .sort((a, b) => {
      const aDue = new Date(a.nextReviewAt).getTime() <= now ? 0 : 1;
      const bDue = new Date(b.nextReviewAt).getTime() <= now ? 0 : 1;
      if (aDue !== bDue) return aDue - bDue;
      return b.wrongCount - a.wrongCount;
    });

  const maxMistakeSlots = Math.max(1, Math.floor(targetCount * 0.3));
  for (const m of activeMistakes.slice(0, maxMistakeSlots)) {
    const q = pool.find((item) => item.id === m.questionId);
    if (q && !usedIds.has(q.id)) {
      selected.push(q);
      usedIds.add(q.id);
    }
  }

  // 2. Partition remaining pool into unseen vs seen, then by difficulty
  const progress = learner.progressByKp[kpId];
  const answeredSet = new Set(progress?.answeredQuestionIds ?? []);
  const remainingNeeded = targetCount - selected.length;

  const pickByDifficulty = (
    diff: Question['difficulty'],
    quota: number
  ): Question[] => {
    const candidates = pool.filter((q) => q.difficulty === diff && !usedIds.has(q.id));
    const unseen = shuffleArray(candidates.filter((q) => !answeredSet.has(q.id)));
    const seen = shuffleArray(candidates.filter((q) => answeredSet.has(q.id)));
    const ordered = [...unseen, ...seen].slice(0, quota);
    for (const q of ordered) usedIds.add(q.id);
    return ordered;
  };

  if (remainingNeeded > 0) {
    const basicQuota = Math.round(remainingNeeded * 0.4);
    const interQuota = Math.round(remainingNeeded * 0.4);
    const chalQuota = Math.max(0, remainingNeeded - basicQuota - interQuota);

    selected.push(
      ...pickByDifficulty('basic', basicQuota),
      ...pickByDifficulty('intermediate', interQuota),
      ...pickByDifficulty('challenge', chalQuota)
    );
  }

  // Fill any rounding shortfall
  if (selected.length < targetCount) {
    const rest = shuffleArray(pool.filter((q) => !usedIds.has(q.id)));
    for (const q of rest) {
      if (selected.length >= targetCount) break;
      selected.push(q);
      usedIds.add(q.id);
    }
  }

  // Order gently from basic -> intermediate -> challenge for learner confidence
  const rank = { basic: 0, intermediate: 1, challenge: 2 };
  return selected.sort((a, b) => rank[a.difficulty] - rank[b.difficulty]);
}

/** Build a dedicated mistake-elimination drill across a unit, KP, or all mistakes */
export function drawMistakeReviewQuestions(
  learner: LearnerProfile,
  filter?: { unitId?: string; kpId?: string; misconceptionId?: string; maxCount?: number }
): Question[] {
  const mistakes = Object.values(learner.mistakes).filter((m) => {
    if (m.mastered) return false;
    if (filter?.unitId && m.unitId !== filter.unitId) return false;
    if (filter?.kpId && m.kpId !== filter.kpId) return false;
    if (filter?.misconceptionId && m.misconceptionId !== filter.misconceptionId) return false;
    return true;
  });

  const sorted = mistakes.sort((a, b) => b.wrongCount - a.wrongCount);
  const limit = filter?.maxCount ?? 10;
  const out: Question[] = [];
  for (const m of sorted) {
    if (out.length >= limit) break;
    const q = getQuestionById(m.kpId, m.questionId);
    if (q) out.push(q);
  }
  return out;
}
