export type TermId = 'grade3-up' | 'grade3-down';

export type SkillDomain = 'phonics' | 'vocab' | 'dialogue' | 'grammar';

export type LabKind = 'phonics-words' | 'dialogue-stage' | 'sentence-spell';

export type DifficultyLevel = 'basic' | 'intermediate' | 'challenge';

export type QuestionKind =
  | 'listen-choice'
  | 'phonics-choice'
  | 'dialogue-choice'
  | 'spell-fill'
  | 'sentence-order'
  | 'judge';

export interface VocabItem {
  word: string;
  ipa: string;
  zh: string;
  emoji: string;
  category?: string;
  /** Phoneme segments for visual blending, e.g. ["c", "a", "t"] or ["c", "a_e", "k"] */
  phonicsChunks?: string[];
  highlightPart?: string;
  sampleSentence: string;
  sampleZh: string;
}

export interface PhonicsRuleItem {
  symbol: string;
  sound: string;
  label: string;
  tip: string;
  chant: string;
  /** Words showcasing this rule */
  exampleWords: Array<{ word: string; zh: string; emoji: string; highlight: string }>;
  /** Optional contrast pairs for Magic-e or Hard/Soft C & G */
  contrastPairs?: Array<{
    shortWord: string;
    shortIpa: string;
    shortZh: string;
    longWord: string;
    longIpa: string;
    longZh: string;
  }>;
}

export interface DialogueLine {
  speaker: 'A' | 'B';
  name: string;
  avatarEmoji: string;
  en: string;
  zh: string;
  /** Optional choices when this line is hidden in Role-Play mode */
  rolePlayChoices?: string[];
}

export interface DialogueScene {
  id: string;
  title: string;
  setting: string;
  lines: DialogueLine[];
}

export interface SentencePattern {
  id: string;
  template: string;
  zh: string;
  grammarTip: string;
  /** Ordered tokens for interactive sentence builder */
  tokens: Array<{ text: string; role: 'subject' | 'verb' | 'object' | 'prep' | 'wh' | 'punct' }>;
  distractorTokens?: string[];
  /** Full canonical sentence */
  fullSentence: string;
}

export interface GuidedTask {
  id: string;
  title: string;
  goal: string;
  hint: string;
}

export interface LabPreset {
  unitId: string;
  kpId?: string;
  labKind: LabKind;
  focusWord?: string;
  focusRuleSymbol?: string;
  focusSentenceId?: string;
  note?: string;
}

export interface KnowledgePoint {
  id: string;
  unitId: string;
  order: number;
  title: string;
  subtitle: string;
  labKind: LabKind;
  domain: SkillDomain;
  storyTitle: string;
  storyText: string;
  coreTakeaways: string[];
  guidedTasks: GuidedTask[];
  misconceptionIds: string[];
}

export interface UnitDefinition {
  id: string;
  term: TermId;
  order: number;
  unitNumberLabel: string;
  titleEn: string;
  titleZh: string;
  description: string;
  color: string;
  accentHex: string;
  icon: string;
  sceneTheme:
    | 'friends'
    | 'family'
    | 'animals'
    | 'plants'
    | 'colours'
    | 'numbers'
    | 'countries'
    | 'express'
    | 'classroom'
    | 'food'
    | 'toys'
    | 'shop';
  phonicsBadge: string;
  vocab: VocabItem[];
  phonicsRules: PhonicsRuleItem[];
  dialogues: DialogueScene[];
  sentencePatterns: SentencePattern[];
  grammarJudges: Array<{
    statementEn: string;
    promptZh: string;
    isCorrect: boolean;
    fixEn: string;
    explanation: string;
    misconceptionId: string;
  }>;
  knowledgePoints: KnowledgePoint[];
}

export interface QuestionOption {
  label: string;
  value: string;
  subLabel?: string;
  emoji?: string;
}

export interface Question {
  id: string;
  unitId: string;
  kpId: string;
  domain: SkillDomain;
  kind: QuestionKind;
  difficulty: DifficultyLevel;
  prompt: string;
  promptSub?: string;
  /** Audio text spoken by English TTS (essential for listen-choice / dialogue) */
  audioText?: string;
  /** Optional dialogue bubble pair for dialogue-choice */
  dialoguePrompt?: {
    speakerName: string;
    avatarEmoji: string;
    lineEn: string;
    lineZh?: string;
  };
  /** Optional letter tiles for spell-fill */
  spellMeta?: {
    emoji: string;
    meaningZh: string;
    wordPattern: string;
    letterPool: string[];
    highlightHint?: string;
  };
  /** Optional word chips for sentence-order */
  wordChips?: string[];
  options?: QuestionOption[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  explanation: string[];
  defaultMisconceptionId: string;
  misconceptionByWrongValue?: Record<string, string>;
  labPreset: LabPreset;
}
