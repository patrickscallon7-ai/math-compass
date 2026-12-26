export interface MathProblem {
  prompt: string;
  answer: string;
  steps: string[];
}

export interface Track {
  id: number;
  name: string;
  description: string;
}

export interface Lesson {
  id: number;
  trackId: number;
  title: string;
  idea: string;
  generateExample: () => MathProblem;
}

export interface FormulaInputField {
  key: string;
  label: string;
  defaultValue: number;
  step?: string;
}

export interface FormulaCalculation {
  result: string;
  steps: string[];
}

export interface MathFormula {
  id: string;
  trackId: number;
  name: string;
  expression: string;
  variables: string;
  whenToUse: string;
  example: string;
  lessonId: number;
  calculator?: {
    fields: FormulaInputField[];
    compute: (values: Record<string, number>) => FormulaCalculation;
  };
}

export interface SkillStats {
  right: number;
  try: number;
  latest: boolean | null;
  run: number;
}

export interface DiagnosticResult {
  id: number;
  ok: boolean;
  skipped: boolean;
}

export interface DiagnosticRecord {
  results: DiagnosticResult[];
  time: string;
}

export interface AttemptQuestionRef {
  id: number;
  n: number;
}

export interface AttemptAnswer {
  value: string | null;
  ok: boolean;
}

export interface ActiveAttempt {
  questions: AttemptQuestionRef[];
  answers: AttemptAnswer[];
  pending?: boolean;
}

export interface CourseRecord {
  score: number;
  best: number;
  questions: AttemptQuestionRef[];
}

export interface MistakeEntry {
  lessonId: number;
  questionNumber: number | null;
  missedAt: string;
}

export interface MathCompassState {
  stats: Record<number, SkillStats>;
  diagnostic: DiagnosticRecord | null;
  course: Record<string, CourseRecord>;
  attempts: Record<string, ActiveAttempt>;
  mistakes?: MistakeEntry[];
}

export type StudyModeType = 'practice' | 'test' | 'unit';

export type AppRoute =
  | { screen: 'home' }
  | { screen: 'learn'; trackId?: number }
  | { screen: 'formulas'; trackId?: number; mode?: 'sheet' | 'memorize' }
  | { screen: 'units' }
  | { screen: 'check' }
  | { screen: 'progress' }
  | { screen: 'mistakes' }
  | { screen: 'warmup' }
  | { screen: 'sprint' }
  | { screen: 'certificates' }
  | { screen: 'tables' }
  | { screen: 'visuals' }
  | { screen: 'converter' }
  | { screen: 'worksheets' }
  | { screen: 'focus' }
  | { screen: 'creator' }
  | { screen: 'lesson'; id: number }
  | { screen: 'study'; mode: StudyModeType; id: number };
