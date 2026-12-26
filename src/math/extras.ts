export const EXTRAS_STORAGE_KEY = 'math-compass-extras-v1';

export interface SprintRecord {
  completedAt: string;
  trackId: number | 'all';
  correct: number;
  total: number;
  seconds: number;
}

export interface WarmupRecord {
  completedDates: string[]; // YYYY-MM-DD local dates
  totalCompleted: number;
  bestScore: number;
  lastCompletedAt: string | null;
}

export interface MathCompassExtras {
  bookmarks: number[];
  notes: Record<number, string>;
  warmup: WarmupRecord;
  sprints: SprintRecord[];
  learnerName: string;
}

export const MAX_NOTE_LENGTH = 400;
export const MAX_LEARNER_NAME_LENGTH = 60;
export const ORGANIZER_CERT_TARGET = 3;

export function createInitialExtras(): MathCompassExtras {
  return {
    bookmarks: [],
    notes: {},
    warmup: {
      completedDates: [],
      totalCompleted: 0,
      bestScore: 0,
      lastCompletedAt: null,
    },
    sprints: [],
    learnerName: '',
  };
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateStreakDays(completedDates: string[], today: Date = new Date()): number {
  const unique = new Set(completedDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)));
  if (unique.size === 0) return 0;

  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayKey = getLocalDateKey(cursor);

  // Allow streak to continue if yesterday was completed and today isn't done yet
  if (!unique.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!unique.has(getLocalDateKey(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (unique.has(getLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function toggleBookmark(bookmarks: number[], lessonId: number): number[] {
  if (!Number.isInteger(lessonId) || lessonId < 0) return bookmarks;
  if (bookmarks.includes(lessonId)) {
    return bookmarks.filter((id) => id !== lessonId);
  }
  return [...bookmarks, lessonId].sort((a, b) => a - b);
}

export function setSkillNote(
  notes: Record<number, string>,
  lessonId: number,
  rawNote: string
): Record<number, string> {
  if (!Number.isInteger(lessonId) || lessonId < 0) return notes;
  const cleaned = rawNote.slice(0, MAX_NOTE_LENGTH).trim();
  const next = { ...notes };
  if (!cleaned) {
    delete next[lessonId];
  } else {
    next[lessonId] = cleaned;
  }
  return next;
}

export function countOrganizedSkills(extras: MathCompassExtras): number {
  const ids = new Set<number>();
  for (const id of extras.bookmarks) {
    ids.add(id);
  }
  for (const [idStr, note] of Object.entries(extras.notes)) {
    if (note && note.trim().length > 0) {
      ids.add(Number(idStr));
    }
  }
  return ids.size;
}

export function recordWarmupCompletion(
  warmup: WarmupRecord,
  score: number,
  now: Date = new Date()
): WarmupRecord {
  const dateKey = getLocalDateKey(now);
  const completedDates = warmup.completedDates.includes(dateKey)
    ? warmup.completedDates
    : [...warmup.completedDates, dateKey].slice(-365);

  return {
    completedDates,
    totalCompleted: warmup.totalCompleted + 1,
    bestScore: Math.max(warmup.bestScore, score),
    lastCompletedAt: now.toISOString(),
  };
}

export function recordSprintCompletion(
  sprints: SprintRecord[],
  record: SprintRecord
): SprintRecord[] {
  return [record, ...sprints].slice(0, 50);
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function sanitizeLearnerName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_LEARNER_NAME_LENGTH);
}

export function loadExtras(): MathCompassExtras {
  try {
    const raw = window.localStorage.getItem(EXTRAS_STORAGE_KEY);
    if (!raw) return createInitialExtras();
    const parsed = JSON.parse(raw) as Partial<MathCompassExtras> | null;
    if (!parsed || typeof parsed !== 'object') return createInitialExtras();

    const bookmarks = Array.isArray(parsed.bookmarks)
      ? parsed.bookmarks.filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0)
      : [];

    const notes: Record<number, string> = {};
    if (parsed.notes && typeof parsed.notes === 'object') {
      for (const [k, v] of Object.entries(parsed.notes)) {
        const id = Number(k);
        if (Number.isInteger(id) && id >= 0 && typeof v === 'string' && v.trim()) {
          notes[id] = v.slice(0, MAX_NOTE_LENGTH).trim();
        }
      }
    }

    const rawWarmup = parsed.warmup;
    const warmup: WarmupRecord = {
      completedDates: Array.isArray(rawWarmup?.completedDates)
        ? rawWarmup.completedDates.filter((d): d is string => typeof d === 'string').slice(-365)
        : [],
      totalCompleted:
        typeof rawWarmup?.totalCompleted === 'number' && Number.isFinite(rawWarmup.totalCompleted)
          ? Math.max(0, Math.trunc(rawWarmup.totalCompleted))
          : 0,
      bestScore:
        typeof rawWarmup?.bestScore === 'number' && Number.isFinite(rawWarmup.bestScore)
          ? Math.max(0, Math.trunc(rawWarmup.bestScore))
          : 0,
      lastCompletedAt:
        typeof rawWarmup?.lastCompletedAt === 'string' ? rawWarmup.lastCompletedAt : null,
    };

    const sprints = Array.isArray(parsed.sprints)
      ? parsed.sprints
          .filter(
            (s): s is SprintRecord =>
              Boolean(s) &&
              typeof s.completedAt === 'string' &&
              (s.trackId === 'all' || typeof s.trackId === 'number') &&
              typeof s.correct === 'number' &&
              typeof s.total === 'number' &&
              typeof s.seconds === 'number'
          )
          .slice(0, 50)
      : [];

    return {
      bookmarks: Array.from(new Set(bookmarks)).sort((a, b) => a - b),
      notes,
      warmup,
      sprints,
      learnerName: typeof parsed.learnerName === 'string' ? sanitizeLearnerName(parsed.learnerName) : '',
    };
  } catch {
    return createInitialExtras();
  }
}

export function saveExtras(extras: MathCompassExtras): boolean {
  try {
    window.localStorage.setItem(EXTRAS_STORAGE_KEY, JSON.stringify(extras));
    return true;
  } catch {
    return false;
  }
}
