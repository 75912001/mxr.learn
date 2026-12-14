import { describe, expect, it } from 'vitest';
import { GRADE3_ENGLISH_UNITS, getAllKnowledgePoints } from '../../units/catalog';
import {
  getAllQuestions,
  getQuestionPool,
  initAllQuestionPools,
  pickPracticeQuestions,
} from '../questionEngine';
import { MISCONCEPTIONS } from '../misconceptionAnalyzer';

describe('Grade 3 English PEP 2024 Question Bank', () => {
  initAllQuestionPools();

  it('covers all 12 units (6 upper + 6 lower) and 36 knowledge points', () => {
    expect(GRADE3_ENGLISH_UNITS).toHaveLength(12);
    expect(GRADE3_ENGLISH_UNITS.filter((u) => u.term === 'grade3-up')).toHaveLength(6);
    expect(GRADE3_ENGLISH_UNITS.filter((u) => u.term === 'grade3-down')).toHaveLength(6);
    expect(getAllKnowledgePoints()).toHaveLength(36);
  });

  it('generates rich unique questions per KP with valid misconception IDs', () => {
    const allIds = new Set<string>();
    const kindsSeen = new Set<string>();

    for (const kp of getAllKnowledgePoints()) {
      const pool = getQuestionPool(kp.id);
      expect(pool.length).toBeGreaterThanOrEqual(8);
      for (const q of pool) {
        expect(allIds.has(q.id)).toBe(false);
        allIds.add(q.id);
        kindsSeen.add(q.kind);
        expect(q.correctAnswer.trim().length).toBeGreaterThan(0);
        expect(MISCONCEPTIONS[q.defaultMisconceptionId]).toBeDefined();
        if (q.options) {
          expect(q.options.some((o) => o.value === q.correctAnswer)).toBe(true);
        }
      }
    }

    expect(getAllQuestions().length).toBeGreaterThanOrEqual(550);
    expect(kindsSeen.has('listen-choice')).toBe(true);
    expect(kindsSeen.has('phonics-choice')).toBe(true);
    expect(kindsSeen.has('dialogue-choice')).toBe(true);
    expect(kindsSeen.has('spell-fill')).toBe(true);
    expect(kindsSeen.has('sentence-order')).toBe(true);
    expect(kindsSeen.has('judge')).toBe(true);
  });

  it('prioritizes unseen questions and keeps deterministic selection with fixed seed', () => {
    const kpId = 'e2-1-people-kp1-phonics';
    const batch1 = pickPracticeQuestions(kpId, 6, [], 'seed-a');
    const batch2 = pickPracticeQuestions(kpId, 6, [], 'seed-a');
    expect(batch1.map((q) => q.id)).toEqual(batch2.map((q) => q.id));

    const firstIds = batch1.map((q) => q.id);
    const nextBatch = pickPracticeQuestions(kpId, 6, firstIds, 'seed-b');
    const overlap = nextBatch.filter((q) => firstIds.includes(q.id));
    expect(overlap.length).toBeLessThan(nextBatch.length);
  });
});
