export type TermId = 'grade3-up' | 'grade3-down';

export type DifficultyLevel = 'basic' | 'intermediate' | 'challenge';

export type QuestionKind = 'judge' | 'choice' | 'fill' | 'interactive' | 'word';

export type LabPreset =
  | {
      unitId: 'u1-1-time';
      mode: 'clock' | 'elapsed';
      startH: number;
      startM: number;
      endH?: number;
      endM?: number;
      note?: string;
    }
  | {
      unitId: 'u1-2-add-sub-1';
      mode: 'mental' | 'estimate';
      op: '+' | '-';
      a: number;
      b: number;
      budget?: number;
      note?: string;
    }
  | {
      unitId: 'u1-3-measurement';
      mode: 'ruler' | 'scale';
      startCm?: number;
      lengthMm?: number;
      targetKg?: number;
      note?: string;
    }
  | {
      unitId: 'u1-4-add-sub';
      op: '+' | '-';
      a: number;
      b: number;
      autoStart?: boolean;
      note?: string;
    }
  | {
      unitId: 'u1-5-multiples';
      baseCount: number;
      multiplier: number;
      mode?: 'ratio' | 'amount';
      note?: string;
    }
  | {
      unitId: 'u1-6-multi-by-one';
      a: number;
      b: number;
      note?: string;
    }
  | {
      unitId: 'u1-7-perimeter';
      mode?: 'rect' | 'wall' | 'join';
      width: number;
      height: number;
      note?: string;
    }
  | {
      unitId: 'u1-8-fractions';
      mode: 'explore' | 'compare' | 'arithmetic';
      shape?: 'pizza' | 'bar';
      leftNum: number;
      leftDen: number;
      rightNum?: number;
      rightDen?: number;
      op?: '+' | '-';
      fromWhole?: boolean;
      unequalDemo?: boolean;
      note?: string;
    }
  | {
      unitId: 'u2-1-directions';
      centerId: string;
      targetId?: string;
      note?: string;
    }
  | {
      unitId: 'u2-2-division';
      dividend: number;
      divisor: number;
      note?: string;
    }
  | {
      unitId: 'u2-3-tables';
      dataset?: 'clubs' | 'books' | 'sports';
      merged?: boolean;
      note?: string;
    }
  | {
      unitId: 'u2-4-two-digit-mult';
      a: number;
      b: number;
      note?: string;
    }
  | {
      unitId: 'u2-5-area';
      mode?: 'tiles' | 'compare' | 'units';
      width: number;
      height: number;
      note?: string;
    }
  | {
      unitId: 'u2-6-calendar';
      mode: 'year' | 'time24';
      year?: number;
      hour24?: number;
      minute?: number;
      note?: string;
    }
  | {
      unitId: 'u2-7-decimals';
      mode: 'ruler' | 'compare' | 'calc';
      valA: number;
      valB?: number;
      op?: '+' | '-';
      note?: string;
    }
  | {
      unitId: 'u2-8-combinatorics';
      mode: 'outfits' | 'digits' | 'matches';
      topCount?: number;
      bottomCount?: number;
      digits?: number[];
      teamCount?: number;
      note?: string;
    };

export type QuestionVisual =
  | {
      type: 'fraction-circle';
      denominator: number;
      shaded: number;
      unequalParts?: boolean;
    }
  | {
      type: 'fraction-bar';
      denominator: number;
      shaded: number;
      unequalParts?: boolean;
    }
  | {
      type: 'fraction-compare';
      left: [number, number];
      right: [number, number];
      showHints?: boolean;
    }
  | {
      type: 'vertical-calc';
      op: '+' | '-' | '×' | '÷';
      a: number;
      b: number;
      showResult?: boolean;
      givenWrongResult?: number;
    }
  | {
      type: 'clock-face';
      hour: number;
      minute: number;
      second?: number;
    }
  | {
      type: 'rect-grid';
      width: number;
      height: number;
      unitLabel?: string;
      highlight?: 'perimeter' | 'area';
    };

export interface InteractiveConfig {
  kind: 'shade-fraction' | 'vertical-fill';
  shape?: 'pizza' | 'bar';
  denominator?: number;
  targetShaded?: number;
  op?: '+' | '-';
  a?: number;
  b?: number;
}

export interface Question {
  id: string;
  unitId: string;
  kpId: string;
  kind: QuestionKind;
  difficulty: DifficultyLevel;
  prompt: string;
  subPrompt?: string;
  visual?: QuestionVisual;
  options?: { label: string; value: string }[];
  correctAnswer: string;
  answerFormat?: 'number' | 'fraction' | 'text' | 'symbol';
  unitSuffix?: string;
  interactive?: InteractiveConfig;
  explanation: string[];
  labPreset?: LabPreset;
  meta?: Record<string, string | number | boolean>;
}

export interface GuidedTask {
  id: string;
  title: string;
  instruction: string;
  hint: string;
  preset: LabPreset;
  completionTip: string;
}

export interface PitfallExample {
  title: string;
  wrongDemo: string;
  whyWrong: string;
  correctDemo: string;
  misconceptionId: string;
}

export interface KnowledgePoint {
  id: string;
  unitId: string;
  order: number;
  title: string;
  subtitle: string;
  storyTitle: string;
  storyText: string;
  storyQuestion: string;
  keyTakeaways: string[];
  guidedTasks: GuidedTask[];
  pitfalls: PitfallExample[];
  questionCount: number;
}

export interface UnitDefinition {
  id: string;
  term: TermId;
  order: number;
  title: string;
  shortTitle: string;
  description: string;
  color: string;
  icon: string;
  status: 'ready' | 'planned';
  previewTopics: string[];
  knowledgePoints: KnowledgePoint[];
}
