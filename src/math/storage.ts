import type { MathCompassState } from './types';

export const STORAGE_KEY = 'math-compass-v1';

export function createInitialState(): MathCompassState {
  return {
    stats: {},
    diagnostic: null,
    course: {},
    attempts: {},
    mistakes: [],
  };
}

export function loadState(): { state: MathCompassState; storageAvailable: boolean } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { state: createInitialState(), storageAvailable: true };
    }
    const parsed = JSON.parse(raw) as Partial<MathCompassState> | null;
    if (parsed && typeof parsed === 'object' && parsed.stats) {
      return {
        state: {
          stats: parsed.stats || {},
          diagnostic: parsed.diagnostic ?? null,
          course: parsed.course || {},
          attempts: parsed.attempts || {},
          mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes.slice(0, 30) : [],
        },
        storageAvailable: true,
      };
    }
    return { state: createInitialState(), storageAvailable: true };
  } catch {
    return { state: createInitialState(), storageAvailable: false };
  }
}

export function saveState(state: MathCompassState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function parseHashRoute(hash: string): import('./types').AppRoute {
  const path = hash.replace(/^#/, '') || 'home';
  const lessonMatch = path.match(/^lesson-(\d+)$/);
  if (lessonMatch) {
    return { screen: 'lesson', id: Number(lessonMatch[1]) };
  }
  const studyMatch = path.match(/^(practice|test|unit)-(\d+)$/);
  if (studyMatch) {
    return {
      screen: 'study',
      mode: studyMatch[1] as 'practice' | 'test' | 'unit',
      id: Number(studyMatch[2]),
    };
  }
  if (path === 'formulas') return { screen: 'formulas', mode: 'sheet' };
  const formulasTrackMatch = path.match(/^formulas-(\d+)$/);
  if (formulasTrackMatch) {
    return { screen: 'formulas', trackId: Number(formulasTrackMatch[1]), mode: 'sheet' };
  }
  if (path === 'memorize') return { screen: 'formulas', mode: 'memorize' };
  const memorizeTrackMatch = path.match(/^memorize-(\d+)$/);
  if (memorizeTrackMatch) {
    return { screen: 'formulas', trackId: Number(memorizeTrackMatch[1]), mode: 'memorize' };
  }
  if (path === 'learn') return { screen: 'learn' };
  const learnTrackMatch = path.match(/^learn-(\d+)$/);
  if (learnTrackMatch) {
    return { screen: 'learn', trackId: Number(learnTrackMatch[1]) };
  }
  if (path === 'units') return { screen: 'units' };
  if (path === 'check') return { screen: 'check' };
  if (path === 'progress') return { screen: 'progress' };
  if (path === 'mistakes') return { screen: 'mistakes' };
  if (path === 'warmup') return { screen: 'warmup' };
  if (path === 'sprint') return { screen: 'sprint' };
  if (path === 'certificates') return { screen: 'certificates' };
  if (path === 'tables') return { screen: 'tables' };
  if (path === 'visuals') return { screen: 'visuals' };
  if (path === 'converter') return { screen: 'converter' };
  if (path === 'worksheets') return { screen: 'worksheets' };
  if (path === 'focus') return { screen: 'focus' };
  if (path === 'creator') return { screen: 'creator' };
  return { screen: 'home' };
}
