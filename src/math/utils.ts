import type { MathCompassState, MathProblem, SkillStats } from './types';

export function rnd(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : Math.abs(a);
}

export function frac(numerator: number, denominator: number): string {
  const g = gcd(numerator, denominator);
  const num = numerator / g;
  const den = denominator / g;
  return den === 1 ? String(num) : `${num}/${den}`;
}

export function fmt(n: number): string {
  return String(Math.round(n * 1e8) / 1e8);
}

export function q(prompt: string, answer: string | number, steps: string[]): MathProblem {
  return {
    prompt,
    answer: String(answer),
    steps,
  };
}

export function parseNumeric(raw: string): number | null {
  const cleaned = String(raw)
    .trim()
    .replace(/[−–]/g, '-')
    .replace(/,/g, '')
    .replace(/^\$/, '')
    .trim();

  if (!cleaned) return null;

  const decimalPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
  if (decimalPattern.test(cleaned)) {
    return Number(cleaned);
  }

  const parts = cleaned.split('/').map((part) => part.trim());
  if (
    parts.length === 2 &&
    parts.every((part) => decimalPattern.test(part)) &&
    Number(parts[1]) !== 0
  ) {
    return Number(parts[0]) / Number(parts[1]);
  }

  return null;
}

export function isAnswerCorrect(guess: string, expected: string): boolean {
  const x = parseNumeric(guess);
  const y = parseNumeric(expected);
  return (
    x !== null &&
    y !== null &&
    Number.isFinite(x) &&
    Math.abs(x - y) <= 1e-8 * Math.max(1, Math.abs(y))
  );
}

export function isSimplifiedFraction(raw: string): boolean {
  const match = raw.match(/^\s*(\d+)\s*\/\s*(\d+)\s*$/);
  if (!match) return false;
  return gcd(Number(match[1]), Number(match[2])) === 1;
}

export function checkQuestionAnswer(
  guess: string,
  expected: string,
  options?: { lessonId?: number; questionNumber?: number }
): boolean {
  const ok = isAnswerCorrect(guess, expected);
  if (!ok) return false;
  if (
    options?.lessonId === 4 &&
    options.questionNumber !== undefined &&
    options.questionNumber % 3 === 0
  ) {
    return isSimplifiedFraction(guess);
  }
  return true;
}

export const LESSON_MASTERY_TARGET = 5;

export const EMPTY_SKILL_STATS: SkillStats = {
  right: 0,
  try: 0,
  latest: null,
  run: 0,
};

export function readSkillStats(
  stats: Record<number, SkillStats>,
  lessonId: number
): SkillStats {
  return stats[lessonId] || { ...EMPTY_SKILL_STATS };
}

export function isLessonCompleted(state: MathCompassState, lessonId: number): boolean {
  const st = readSkillStats(state.stats, lessonId);
  const test = state.course[`test-${lessonId}`];
  return st.right >= LESSON_MASTERY_TARGET || Boolean(test && test.best >= 8);
}

export function nextRecommendedSkill(
  state: MathCompassState,
  totalLessons: number
): number | null {
  const diagnosticResults = state.diagnostic?.results || [];
  const flaggedFromCheckup = diagnosticResults.find(
    (item) => !item.ok && readSkillStats(state.stats, item.id).run < 3
  );
  if (flaggedFromCheckup) {
    return flaggedFromCheckup.id;
  }

  for (let i = 0; i < totalLessons; i++) {
    if (readSkillStats(state.stats, i).latest === false) {
      return i;
    }
  }

  return null;
}
