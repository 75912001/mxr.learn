import { describe, expect, it } from 'vitest';
import { initAllQuestionPools, GRADE3_UNITS } from '../../units/catalog';
import { drawPracticeQuestions, getQuestionPool } from '../questionEngine';
import { createDefaultLearner } from '../../services/storage';

initAllQuestionPools();

describe('Grade 3 Full-Year 16-Unit 4,400-Question Bank Integrity', () => {
  const readyUnits = GRADE3_UNITS.filter((u) => u.status === 'ready');
  const allKps = readyUnits.flatMap((u) => u.knowledgePoints);

  it('registers all 16 Grade 3 units (8 Up + 8 Down) with 44 knowledge points', () => {
    expect(GRADE3_UNITS.length).toBe(16);
    expect(readyUnits.length).toBe(16);
    expect(allKps.length).toBe(44);
  });

  it('generates strictly 100 unique, valid questions for every knowledge point (4,400 total)', () => {
    let total = 0;
    const globalIdSet = new Set<string>();

    for (const kp of allKps) {
      const pool = getQuestionPool(kp.id);
      expect(pool.length, `KP ${kp.id} should have 100 questions`).toBe(100);
      total += pool.length;

      const idSet = new Set(pool.map((q) => q.id));
      expect(idSet.size, `KP ${kp.id} IDs must be unique`).toBe(100);

      for (const q of pool) {
        expect(globalIdSet.has(q.id), `Global duplicate ID ${q.id}`).toBe(false);
        globalIdSet.add(q.id);
        expect(q.prompt.length).toBeGreaterThan(3);
        expect(q.correctAnswer.length).toBeGreaterThan(0);
        expect(q.explanation.length).toBeGreaterThan(0);

        if (q.options) {
          const values = q.options.map((o) => o.value);
          expect(values, `Question ${q.id} options must include correctAnswer`).toContain(
            q.correctAnswer
          );
          expect(new Set(values).size, `Question ${q.id} options must be distinct`).toBe(
            values.length
          );
        }

        // Verify arithmetic answers on Unit 1-4
        if (
          q.unitId === 'u1-4-add-sub' &&
          q.answerFormat === 'number' &&
          q.meta &&
          typeof q.meta.a === 'number' &&
          typeof q.meta.b === 'number' &&
          (q.meta.op === '+' || q.meta.op === '-') &&
          q.meta.subtype !== 'check'
        ) {
          const expected = q.meta.op === '+' ? q.meta.a + q.meta.b : q.meta.a - q.meta.b;
          expect(expected).toBeGreaterThanOrEqual(0);
          expect(Number(q.correctAnswer), `Arithmetic check failed on ${q.id}`).toBe(expected);
        }

        // Verify fraction comparisons on Unit 1-8
        if (
          q.unitId === 'u1-8-fractions' &&
          q.answerFormat === 'symbol' &&
          q.meta?.subtype === 'compare'
        ) {
          const l = Number(q.meta.leftNum) / Number(q.meta.leftDen);
          const r = Number(q.meta.rightNum) / Number(q.meta.rightDen);
          const expectedSym = Math.abs(l - r) < 1e-6 ? '=' : l > r ? '>' : '<';
          expect(q.correctAnswer, `Compare check failed on ${q.id}`).toBe(expectedSym);
        }

        // Verify fraction add/sub on Unit 1-8
        if (
          q.unitId === 'u1-8-fractions' &&
          q.answerFormat === 'fraction' &&
          q.meta?.subtype === 'add-sub'
        ) {
          const n1 = Number(q.meta.n1);
          const n2 = Number(q.meta.n2);
          const den = Number(q.meta.den);
          const resNum = q.meta.op === '+' ? n1 + n2 : n1 - n2;
          expect(resNum).toBeGreaterThan(0);
          expect(resNum).toBeLessThanOrEqual(den);
          const expectedStr = resNum === den ? '1' : `${resNum}/${den}`;
          expect(q.correctAnswer, `Fraction arithmetic check failed on ${q.id}`).toBe(expectedStr);
        }
      }
    }
    expect(total).toBe(4400);
  });

  it('smart drawer prioritizes active mistakes and draws requested batch size across all units', () => {
    const learner = createDefaultLearner();
    const pool = getQuestionPool('u2-4-kp2-written');
    const targetQ = pool[12];
    learner.mistakes[targetQ.id] = {
      questionId: targetQ.id,
      unitId: targetQ.unitId,
      kpId: targetQ.kpId,
      prompt: targetQ.prompt,
      correctAnswer: targetQ.correctAnswer,
      explanation: targetQ.explanation,
      wrongAnswers: ['42'],
      misconceptionId: 'two_digit_shift_error',
      wrongCount: 2,
      consecutiveCorrect: 0,
      mastered: false,
      lastWrongAt: new Date().toISOString(),
      nextReviewAt: new Date(Date.now() - 1000).toISOString(),
    };

    const drawn = drawPracticeQuestions('u2-4-kp2-written', 10, learner);
    expect(drawn.length).toBe(10);
    expect(new Set(drawn.map((q) => q.id)).size).toBe(10);
    expect(drawn.some((q) => q.id === targetQ.id)).toBe(true);
  });
});
