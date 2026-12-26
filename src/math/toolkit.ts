import type { MemorizedMap } from './memorize';
import type { MathCompassExtras } from './extras';
import type { MathCompassState } from './types';

export const TOOLKIT_STORAGE_KEY = 'math-compass-toolkit-v1';

export const WEEKLY_GOAL_OPTIONS = [5, 10, 15, 25, 50] as const;

export interface FocusSessionRecord {
  completedAt: string;
  minutes: number;
}

export interface TableMasteryRecord {
  bestCorrect: number;
  bestTotal: number;
  attempts: number;
}

export interface MathCompassToolkit {
  weeklyGoal: number;
  dailyActivity: Record<string, number>; // YYYY-MM-DD -> questions practiced
  focusSessions: FocusSessionRecord[];
  tableMastery: Record<number, TableMasteryRecord>; // table number (2..12) -> best quiz
}

export function createInitialToolkit(): MathCompassToolkit {
  return {
    weeklyGoal: 15,
    dailyActivity: {},
    focusSessions: [],
    tableMastery: {},
  };
}

export function getToolkitDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function recordDailyPractice(
  toolkit: MathCompassToolkit,
  amount = 1,
  now: Date = new Date()
): MathCompassToolkit {
  const safeAmount = Number.isFinite(amount) && amount > 0 ? Math.trunc(amount) : 1;
  const key = getToolkitDateKey(now);
  const nextActivity: Record<string, number> = {
    ...toolkit.dailyActivity,
    [key]: (toolkit.dailyActivity[key] || 0) + safeAmount,
  };

  // Trim old keys beyond ~90 days so localStorage stays lean
  const sortedKeys = Object.keys(nextActivity).sort();
  if (sortedKeys.length > 90) {
    for (const oldKey of sortedKeys.slice(0, sortedKeys.length - 90)) {
      delete nextActivity[oldKey];
    }
  }

  return {
    ...toolkit,
    dailyActivity: nextActivity,
  };
}

export function recordFocusSession(
  toolkit: MathCompassToolkit,
  minutes: number,
  now: Date = new Date()
): MathCompassToolkit {
  const safeMinutes = Number.isFinite(minutes) ? Math.max(1, Math.min(180, Math.round(minutes))) : 5;
  const entry: FocusSessionRecord = {
    completedAt: now.toISOString(),
    minutes: safeMinutes,
  };
  return {
    ...toolkit,
    focusSessions: [entry, ...toolkit.focusSessions].slice(0, 100),
  };
}

export function recordTableQuiz(
  toolkit: MathCompassToolkit,
  table: number,
  correct: number,
  total: number
): MathCompassToolkit {
  if (!Number.isInteger(table) || table < 2 || table > 12 || total <= 0) return toolkit;
  const prev = toolkit.tableMastery[table];
  const prevRatio = prev && prev.bestTotal > 0 ? prev.bestCorrect / prev.bestTotal : -1;
  const nextRatio = correct / total;
  const isBetter = nextRatio > prevRatio || (nextRatio === prevRatio && correct > (prev?.bestCorrect || 0));

  return {
    ...toolkit,
    tableMastery: {
      ...toolkit.tableMastery,
      [table]: {
        bestCorrect: isBetter ? correct : prev?.bestCorrect || 0,
        bestTotal: isBetter ? total : prev?.bestTotal || total,
        attempts: (prev?.attempts || 0) + 1,
      },
    },
  };
}

export function setWeeklyGoal(toolkit: MathCompassToolkit, goal: number): MathCompassToolkit {
  const safe = Number.isFinite(goal) ? Math.max(1, Math.min(500, Math.round(goal))) : 15;
  return {
    ...toolkit,
    weeklyGoal: safe,
  };
}

export interface DayActivityPoint {
  dateKey: string;
  label: string;
  count: number;
  isToday: boolean;
}

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function getLastSevenDaysActivity(
  toolkit: MathCompassToolkit,
  today: Date = new Date()
): DayActivityPoint[] {
  const points: DayActivityPoint[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const key = getToolkitDateKey(d);
    points.push({
      dateKey: key,
      label: WEEKDAY_SHORT[d.getDay()],
      count: toolkit.dailyActivity[key] || 0,
      isToday: offset === 0,
    });
  }
  return points;
}

export function getWeeklyProgress(toolkit: MathCompassToolkit, today: Date = new Date()) {
  const days = getLastSevenDaysActivity(toolkit, today);
  const completed = days.reduce((sum, d) => sum + d.count, 0);
  const goal = toolkit.weeklyGoal > 0 ? toolkit.weeklyGoal : 15;
  const pct = Math.min(100, Math.round((completed / goal) * 100));
  const totalFocusMinutes = toolkit.focusSessions.reduce((sum, s) => sum + s.minutes, 0);
  const activeDays = days.filter((d) => d.count > 0).length;

  return {
    days,
    completed,
    goal,
    pct,
    activeDays,
    goalReached: completed >= goal,
    totalFocusMinutes,
    focusCount: toolkit.focusSessions.length,
  };
}

export function loadToolkit(): MathCompassToolkit {
  try {
    const raw = window.localStorage.getItem(TOOLKIT_STORAGE_KEY);
    if (!raw) return createInitialToolkit();
    const parsed = JSON.parse(raw) as Partial<MathCompassToolkit> | null;
    return sanitizeToolkit(parsed);
  } catch {
    return createInitialToolkit();
  }
}

export function sanitizeToolkit(parsed: Partial<MathCompassToolkit> | null | undefined): MathCompassToolkit {
  if (!parsed || typeof parsed !== 'object') return createInitialToolkit();

  const weeklyGoal =
    typeof parsed.weeklyGoal === 'number' && Number.isFinite(parsed.weeklyGoal)
      ? Math.max(1, Math.min(500, Math.round(parsed.weeklyGoal)))
      : 15;

  const dailyActivity: Record<string, number> = {};
  if (parsed.dailyActivity && typeof parsed.dailyActivity === 'object') {
    for (const [key, val] of Object.entries(parsed.dailyActivity)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(key) && typeof val === 'number' && Number.isFinite(val) && val > 0) {
        dailyActivity[key] = Math.trunc(val);
      }
    }
  }

  const focusSessions = Array.isArray(parsed.focusSessions)
    ? parsed.focusSessions
        .filter(
          (s): s is FocusSessionRecord =>
            Boolean(s) &&
            typeof s.completedAt === 'string' &&
            typeof s.minutes === 'number' &&
            Number.isFinite(s.minutes) &&
            s.minutes > 0
        )
        .slice(0, 100)
    : [];

  const tableMastery: Record<number, TableMasteryRecord> = {};
  if (parsed.tableMastery && typeof parsed.tableMastery === 'object') {
    for (const [key, val] of Object.entries(parsed.tableMastery)) {
      const table = Number(key);
      if (
        Number.isInteger(table) &&
        table >= 2 &&
        table <= 12 &&
        val &&
        typeof val === 'object' &&
        typeof val.bestCorrect === 'number' &&
        typeof val.bestTotal === 'number' &&
        typeof val.attempts === 'number'
      ) {
        tableMastery[table] = {
          bestCorrect: Math.max(0, Math.trunc(val.bestCorrect)),
          bestTotal: Math.max(1, Math.trunc(val.bestTotal)),
          attempts: Math.max(0, Math.trunc(val.attempts)),
        };
      }
    }
  }

  return {
    weeklyGoal,
    dailyActivity,
    focusSessions,
    tableMastery,
  };
}

export function saveToolkit(toolkit: MathCompassToolkit): boolean {
  try {
    window.localStorage.setItem(TOOLKIT_STORAGE_KEY, JSON.stringify(toolkit));
    return true;
  } catch {
    return false;
  }
}

export interface FullBackupPayload {
  app: 'math-compass';
  version: 2;
  exportedAt: string;
  state: MathCompassState;
  extras?: MathCompassExtras;
  memorized?: MemorizedMap;
  toolkit?: MathCompassToolkit;
}

export function buildFullBackup(
  state: MathCompassState,
  extras: MathCompassExtras,
  memorized: MemorizedMap,
  toolkit: MathCompassToolkit
): FullBackupPayload {
  return {
    app: 'math-compass',
    version: 2,
    exportedAt: new Date().toISOString(),
    state,
    extras,
    memorized,
    toolkit,
  };
}

export function parseFullBackup(rawJson: string): {
  ok: true;
  state: MathCompassState;
  extras?: MathCompassExtras;
  memorized?: MemorizedMap;
  toolkit?: MathCompassToolkit;
} | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'That file does not contain valid backup data.' };
    }

    // Support both v2 full backup and legacy v1 state-only JSON export
    if (parsed.app === 'math-compass' && parsed.state && typeof parsed.state === 'object') {
      const s = parsed.state as Partial<MathCompassState>;
      if (!s.stats || typeof s.stats !== 'object') {
        return { ok: false, error: 'Backup is missing skill progress data.' };
      }
      const cleanState: MathCompassState = {
        stats: s.stats,
        diagnostic: s.diagnostic ?? null,
        course: s.course && typeof s.course === 'object' ? s.course : {},
        attempts: s.attempts && typeof s.attempts === 'object' ? s.attempts : {},
        mistakes: Array.isArray(s.mistakes) ? s.mistakes.slice(0, 30) : [],
      };
      return {
        ok: true,
        state: cleanState,
        extras:
          parsed.extras && typeof parsed.extras === 'object'
            ? (parsed.extras as MathCompassExtras)
            : undefined,
        memorized:
          parsed.memorized && typeof parsed.memorized === 'object'
            ? (parsed.memorized as MemorizedMap)
            : undefined,
        toolkit:
          parsed.toolkit && typeof parsed.toolkit === 'object'
            ? sanitizeToolkit(parsed.toolkit as Partial<MathCompassToolkit>)
            : undefined,
      };
    }

    if (parsed.stats && typeof parsed.stats === 'object') {
      const s = parsed as Partial<MathCompassState>;
      return {
        ok: true,
        state: {
          stats: s.stats!,
          diagnostic: s.diagnostic ?? null,
          course: s.course && typeof s.course === 'object' ? s.course : {},
          attempts: s.attempts && typeof s.attempts === 'object' ? s.attempts : {},
          mistakes: Array.isArray(s.mistakes) ? s.mistakes.slice(0, 30) : [],
        },
      };
    }

    return { ok: false, error: 'Unrecognized file format. Choose a Math Compass JSON backup.' };
  } catch {
    return { ok: false, error: 'Could not read JSON file. Please pick an exported backup.' };
  }
}

export function formatTimerSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
