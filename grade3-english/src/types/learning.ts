import type { LabPreset, SkillDomain } from './curriculum';

export type AccentPreference = 'en-US' | 'en-GB';

export interface MisconceptionDefinition {
  id: string;
  domain: SkillDomain;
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
  domain: SkillDomain;
  prompt: string;
  audioText?: string;
  correctAnswer: string;
  explanation: string[];
  labPreset: LabPreset;
  wrongAnswers: string[];
  misconceptionId: string;
  wrongCount: number;
  consecutiveCorrect: number;
  mastered: boolean;
  lastWrongAt: string;
  lastReviewedAt?: string;
  nextReviewAt: string;
}

export interface PracticeSessionRecord {
  id: string;
  unitId: string;
  kpId: string;
  domain: SkillDomain;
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
  autoReadEnglish: boolean;
  slowSpeech: boolean;
  accent: AccentPreference;
  soundEnabled: boolean;
  showChineseHint: boolean;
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
