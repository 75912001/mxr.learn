import { describe, expect, it } from 'vitest';
import type { Question } from '../../types/curriculum';
import { diagnoseMisconception, isAnswerCorrect } from '../misconceptionAnalyzer';
import { createDefaultLearner } from '../../services/storage';
import { applyAnswerToLearner } from '../../context/LearningContext';

describe('Misconception Analyzer & 2-Streak Mistake Elimination', () => {
  const zeroSubQ: Question = {
    id: 'test-sub-zero',
    unitId: 'u1-4-add-sub',
    kpId: 'u1-4-kp2-subtraction',
    kind: 'fill',
    difficulty: 'intermediate',
    prompt: '304 - 168 = ?',
    correctAnswer: '136',
    answerFormat: 'number',
    explanation: ['0 上有点看作 9'],
    meta: { op: '-', a: 304, b: 168 },
  };

  const carryAddQ: Question = {
    id: 'test-add-carry',
    unitId: 'u1-4-add-sub',
    kpId: 'u1-4-kp1-addition',
    kind: 'fill',
    difficulty: 'intermediate',
    prompt: '368 + 275 = ?',
    correctAnswer: '643',
    answerFormat: 'number',
    explanation: ['满十进一'],
    meta: { op: '+', a: 368, b: 275 },
  };

  const fracAddQ: Question = {
    id: 'test-frac-add',
    unitId: 'u1-8-fractions',
    kpId: 'u1-8-kp3-arithmetic',
    kind: 'fill',
    difficulty: 'basic',
    prompt: '1/5 + 2/5 = ?',
    correctAnswer: '3/5',
    answerFormat: 'fraction',
    explanation: ['分母不变，分子相加'],
    meta: { subtype: 'add-sub', op: '+', n1: 1, n2: 2, den: 5, fromWhole: false },
  };

  const fracWholeSubQ: Question = {
    id: 'test-frac-whole-sub',
    unitId: 'u1-8-fractions',
    kpId: 'u1-8-kp3-arithmetic',
    kind: 'fill',
    difficulty: 'intermediate',
    prompt: '1 - 3/7 = ?',
    correctAnswer: '4/7',
    answerFormat: 'fraction',
    explanation: ['把 1 变成 7/7'],
    meta: { subtype: 'add-sub', op: '-', n1: 7, n2: 3, den: 7, fromWhole: true },
  };

  it('diagnoses exact Grade 3 misconceptions from wrong answers', () => {
    // 304 - 168: forgetting 0->9 gives 146
    expect(diagnoseMisconception(zeroSubQ, '146')).toBe('borrow_zero_trap');
    // 304 - 168: reverse subtraction |3-1||0-6||4-8| = 264
    expect(diagnoseMisconception(zeroSubQ, '264')).toBe('reverse_subtraction');
    // 368 + 275: forgot carries -> 533 or 633
    expect(diagnoseMisconception(carryAddQ, '633')).toBe('carry_forgot_add');
    expect(diagnoseMisconception(carryAddQ, '533')).toBe('carry_forgot_add');
    // 1/5 + 2/5 = 3/10 -> add denominators trap
    expect(diagnoseMisconception(fracAddQ, '3/10')).toBe('fraction_add_denoms');
    // 1 - 3/7 wrong -> whole minus fraction
    expect(diagnoseMisconception(fracWholeSubQ, '2/7')).toBe('whole_minus_fraction');
  });

  it('normalizes spaces, full-width symbols, and whole fraction equivalence', () => {
    const wholeQ: Question = {
      ...fracAddQ,
      id: 'test-whole',
      correctAnswer: '1',
    };
    expect(isAnswerCorrect(fracAddQ, ' ３ ／ ５ ')).toBe(true);
    expect(isAnswerCorrect(wholeQ, '5/5')).toBe(true);
    expect(isAnswerCorrect(wholeQ, '1')).toBe(true);
  });

  it('eliminates a mistake only after 2 consecutive correct answers and resets on wrong', () => {
    let learner = createDefaultLearner();

    // 1. Answer wrong -> recorded as active mistake
    const r1 = applyAnswerToLearner(learner, zeroSubQ, '146');
    learner = r1.updatedLearner;
    expect(r1.result.isCorrect).toBe(false);
    expect(r1.result.misconceptionId).toBe('borrow_zero_trap');
    expect(learner.mistakes[zeroSubQ.id].mastered).toBe(false);
    expect(learner.mistakes[zeroSubQ.id].consecutiveCorrect).toBe(0);

    // 2. Answer right once -> progress 1/2, still active
    const r2 = applyAnswerToLearner(learner, zeroSubQ, '136');
    learner = r2.updatedLearner;
    expect(r2.result.isCorrect).toBe(true);
    expect(r2.result.consecutiveCorrect).toBe(1);
    expect(r2.result.mistakeMasteredNow).toBe(false);
    expect(learner.mistakes[zeroSubQ.id].mastered).toBe(false);

    // 3. Answer right second consecutive time -> mastered!
    const r3 = applyAnswerToLearner(learner, zeroSubQ, '136');
    learner = r3.updatedLearner;
    expect(r3.result.isCorrect).toBe(true);
    expect(r3.result.consecutiveCorrect).toBe(2);
    expect(r3.result.mistakeMasteredNow).toBe(true);
    expect(learner.mistakes[zeroSubQ.id].mastered).toBe(true);

    // 4. Relapse wrong answer -> reactivates mistake
    const r4 = applyAnswerToLearner(learner, zeroSubQ, '264');
    learner = r4.updatedLearner;
    expect(learner.mistakes[zeroSubQ.id].mastered).toBe(false);
    expect(learner.mistakes[zeroSubQ.id].consecutiveCorrect).toBe(0);
    expect(learner.mistakes[zeroSubQ.id].wrongCount).toBe(2);
  });
});
