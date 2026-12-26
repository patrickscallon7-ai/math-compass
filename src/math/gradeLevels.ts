export type GradeLevelId = 'k-2' | '3-5' | '6-8' | '9-10' | '11-12' | 'college';

export interface GradeLevelOption {
  id: GradeLevelId;
  shortLabel: string;
  label: string;
  description: string;
  trackIds: number[];
}

export const GRADE_LEVELS: GradeLevelOption[] = [
  {
    id: 'k-2',
    shortLabel: 'K–2',
    label: 'Grades K–2 · Early Math',
    description: 'Place value, addition, subtraction, and basic multiplication facts.',
    trackIds: [0],
  },
  {
    id: '3-5',
    shortLabel: '3–5',
    label: 'Grades 3–5 · Elementary',
    description: 'Number sense, fractions, decimals, and early percents.',
    trackIds: [0, 1],
  },
  {
    id: '6-8',
    shortLabel: '6–8',
    label: 'Grades 6–8 · Middle School',
    description: 'Fractions, percents, ratios, unit rates, integers, and pre-algebra.',
    trackIds: [1, 2],
  },
  {
    id: '9-10',
    shortLabel: '9–10',
    label: 'Grades 9–10 · Algebra I & Geometry',
    description: 'Linear equations, inequalities, systems, triangles, circles, and volume.',
    trackIds: [3, 4],
  },
  {
    id: '11-12',
    shortLabel: '11–12',
    label: 'Grades 11–12 · Adv. Algebra & Calculus',
    description: 'Quadratics, logs, trigonometry, statistics, and calculus.',
    trackIds: [5, 6, 7, 8],
  },
  {
    id: 'college',
    shortLabel: 'College / Adult',
    label: 'College & Adult Refresher',
    description: 'Probability, statistics, calculus, vectors, and matrices.',
    trackIds: [7, 8, 9],
  },
];

export const CREATOR_EMAIL = 'patrick.scallon7@gmail.com';

export function isCreatorAccount(
  user: { email?: string | null; emailVerified?: boolean } | null | undefined
): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.trim().toLowerCase() === CREATOR_EMAIL;
}

export function getGradeLevelOption(id?: string | null): GradeLevelOption | null {
  if (!id) return null;
  return GRADE_LEVELS.find((g) => g.id === id) || null;
}

export function getAgeGroupLabel(age: number | null | undefined): string {
  if (typeof age !== 'number' || !Number.isFinite(age)) return 'Not shared';
  if (age <= 9) return '9 & under';
  if (age <= 13) return '10–13';
  if (age <= 17) return '14–17';
  if (age <= 24) return '18–24';
  return '25+';
}
