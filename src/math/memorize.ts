import type { MathFormula } from './types';

export const MEMORIZE_STORAGE_KEY = 'math-compass-memorized-v1';

export type MemorizedMap = Record<string, boolean>;
export type DeckFilter = 'all' | 'review';

export function loadMemorizedMap(): MemorizedMap {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(MEMORIZE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: MemorizedMap = {};
    for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (val === true) clean[key] = true;
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveMemorizedMap(map: MemorizedMap): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(MEMORIZE_STORAGE_KEY, JSON.stringify(map));
    return true;
  } catch {
    return false;
  }
}

export function computeDeckProgress(
  formulas: MathFormula[],
  memorizedMap: MemorizedMap
): { knownCount: number; remainingCount: number; totalCount: number } {
  const totalCount = formulas.length;
  let knownCount = 0;
  for (const formula of formulas) {
    if (memorizedMap[formula.id]) knownCount++;
  }
  return {
    knownCount,
    remainingCount: Math.max(0, totalCount - knownCount),
    totalCount,
  };
}

export function filterDeckFormulas(
  formulas: MathFormula[],
  memorizedMap: MemorizedMap,
  filter: DeckFilter
): MathFormula[] {
  if (filter === 'review') {
    return formulas.filter((f) => !memorizedMap[f.id]);
  }
  return formulas;
}

export function shuffleFormulas(formulas: MathFormula[]): MathFormula[] {
  const copy = [...formulas];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
