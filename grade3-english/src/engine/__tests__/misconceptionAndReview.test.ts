import { describe, expect, it } from 'vitest';
import { createDefaultLearner } from '../../services/storage';
import { applyAnswerToLearner } from '../../context/LearningContext';
import { diagnoseMisconception, isAnswerCorrect } from '../misconceptionAnalyzer';
import type { Question } from '../../types/curriculum';

const sampleSentenceQuestion: Question = {
  id: 'test-sent-1',
  unitId: 'e2-1-people',
  kpId: 'e2-1-people-kp3-sentence',
  domain: 'grammar',
  kind: 'sentence-order',
  difficulty: 'intermediate',
  prompt: '连词成句：我来自英国。',
  correctAnswer: 'I am from the UK.',
  acceptedAnswers: ['I am from the UK'],
  explanation: ['the UK 前面需要加 the。'],
  defaultMisconceptionId: 'en-sentence-word-order',
  labPreset: {
    unitId: 'e2-1-people',
    kpId: 'e2-1-people-kp3-sentence',
    labKind: 'sentence-spell',
  },
};

describe('English Answer Checking & Mistake Elimination', () => {
  it('accepts contractions, case differences, and optional trailing punctuation', () => {
    expect(isAnswerCorrect(sampleSentenceQuestion, "i'm from the uk")).toBe(true);
    expect(isAnswerCorrect(sampleSentenceQuestion, 'I am from the UK.')).toBe(true);
    expect(isAnswerCorrect(sampleSentenceQuestion, 'I am from UK')).toBe(false);
  });

  it('diagnoses misconception and eliminates mistake after 2 consecutive correct reviews', () => {
    let learner = createDefaultLearner();

    // Wrong attempt -> recorded as active mistake
    const step1 = applyAnswerToLearner(learner, sampleSentenceQuestion, 'I am from UK');
    expect(step1.result.isCorrect).toBe(false);
    expect(step1.result.misconceptionId).toBe(
      diagnoseMisconception(sampleSentenceQuestion, 'I am from UK')
    );
    learner = step1.updatedLearner;
    expect(learner.mistakes[sampleSentenceQuestion.id].mastered).toBe(false);
    expect(learner.mistakes[sampleSentenceQuestion.id].wrongCount).toBe(1);

    // First correct review -> 1/2
    const step2 = applyAnswerToLearner(learner, sampleSentenceQuestion, 'I am from the UK.');
    expect(step2.result.isCorrect).toBe(true);
    expect(step2.result.consecutiveCorrect).toBe(1);
    expect(step2.result.mistakeMasteredNow).toBe(false);
    learner = step2.updatedLearner;
    expect(learner.mistakes[sampleSentenceQuestion.id].mastered).toBe(false);

    // Second consecutive correct review -> mastered!
    const step3 = applyAnswerToLearner(learner, sampleSentenceQuestion, "I'm from the UK");
    expect(step3.result.isCorrect).toBe(true);
    expect(step3.result.consecutiveCorrect).toBe(2);
    expect(step3.result.mistakeMasteredNow).toBe(true);
    learner = step3.updatedLearner;
    expect(learner.mistakes[sampleSentenceQuestion.id].mastered).toBe(true);
  });
});
