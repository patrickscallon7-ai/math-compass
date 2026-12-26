import type { MemorizedMap } from './memorize';
import { MAX_MISTAKES, mergeMistakes } from './mistakes';
import type { CourseRecord, DiagnosticRecord, MathCompassState, SkillStats } from './types';

function clampString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.slice(0, maxLen);
}

export function mergeSkillStats(
  local: Record<number, SkillStats>,
  remote?: Record<number, SkillStats> | null
): Record<number, SkillStats> {
  const merged: Record<number, SkillStats> = {};
  const keys = new Set<string>([
    ...Object.keys(local || {}),
    ...Object.keys(remote || {}),
  ]);

  for (const key of keys) {
    const id = Number(key);
    if (!Number.isInteger(id) || id < 0) continue;
    const l = local?.[id];
    const r = remote?.[id];
    if (l && !r) {
      merged[id] = l;
    } else if (r && !l) {
      merged[id] = r;
    } else if (l && r) {
      const preferLocal = l.try >= r.try;
      merged[id] = {
        right: Math.max(l.right, r.right),
        try: Math.max(l.try, r.try),
        latest: preferLocal ? l.latest : r.latest,
        run: preferLocal ? l.run : r.run,
      };
    }
  }
  return merged;
}

export function mergeDiagnostic(
  local: DiagnosticRecord | null,
  remote?: DiagnosticRecord | null
): DiagnosticRecord | null {
  if (!local && !remote) return null;
  if (local && !remote) return local;
  if (remote && !local) return remote;
  if (!local || !remote) return null;
  const lt = Date.parse(local.time || '') || 0;
  const rt = Date.parse(remote.time || '') || 0;
  return lt >= rt ? local : remote;
}

export function mergeCourseRecords(
  local: Record<string, CourseRecord>,
  remote?: Record<string, CourseRecord> | null
): Record<string, CourseRecord> {
  const merged: Record<string, CourseRecord> = {};
  const keys = new Set<string>([
    ...Object.keys(local || {}),
    ...Object.keys(remote || {}),
  ]);

  for (const key of keys) {
    const l = local?.[key];
    const r = remote?.[key];
    if (l && !r) merged[key] = l;
    else if (r && !l) merged[key] = r;
    else if (l && r) {
      merged[key] = l.best >= r.best ? l : r;
    }
  }
  return merged;
}

export function mergeProgressState(
  local: MathCompassState,
  remote?: Partial<MathCompassState> | null
): MathCompassState {
  if (!remote) return local;

  const mergedAttempts: MathCompassState['attempts'] = { ...(remote.attempts || {}) };
  for (const [k, lAttempt] of Object.entries(local.attempts || {})) {
    const rAttempt = mergedAttempts[k];
    if (!rAttempt || lAttempt.answers.length >= rAttempt.answers.length) {
      mergedAttempts[k] = lAttempt;
    }
  }

  return {
    stats: mergeSkillStats(local.stats, remote.stats),
    diagnostic: mergeDiagnostic(local.diagnostic, remote.diagnostic),
    course: mergeCourseRecords(local.course, remote.course),
    attempts: mergedAttempts,
    mistakes: mergeMistakes(local.mistakes, remote.mistakes),
  };
}

export function mergeMemorizedMaps(
  local: MemorizedMap,
  remote?: Record<string, unknown> | null
): MemorizedMap {
  const merged: MemorizedMap = {};
  for (const [k, v] of Object.entries(remote || {})) {
    if (v === true) merged[k] = true;
  }
  for (const [k, v] of Object.entries(local || {})) {
    if (v === true) merged[k] = true;
  }
  return merged;
}

function limitMapEntries<T>(obj: Record<string, T>, maxKeys: number): Record<string, T> {
  const entries = Object.entries(obj).slice(0, maxKeys);
  return Object.fromEntries(entries);
}

export function sanitizeAge(age: unknown): number | null {
  if (typeof age !== 'number' || !Number.isFinite(age)) return null;
  const rounded = Math.trunc(age);
  if (rounded < 5 || rounded > 120) return null;
  return rounded;
}

export function sanitizeUserProfilePayload(user: {
  uid: string;
  displayName?: string | null;
  photoURL?: string | null;
  gradeLevel?: string | null;
  age?: number | null;
}) {
  return {
    uid: clampString(user.uid, 128),
    displayName: clampString(user.displayName || 'Math Compass Learner', 100),
    photoURL: clampString(user.photoURL || '', 500),
    gradeLevel: clampString(user.gradeLevel || '', 40),
    age: sanitizeAge(user.age),
  };
}

export function sanitizeLearnerProgressPayload(
  uid: string,
  state: MathCompassState,
  memorized: MemorizedMap
) {
  const statsEntries = Object.entries(state.stats || {})
    .slice(0, 100)
    .map(([k, v]) => [String(k), v]);

  const cleanDiagnostic: DiagnosticRecord | null = state.diagnostic
    ? {
        time: clampString(state.diagnostic.time, 64),
        results: (state.diagnostic.results || []).slice(0, 20),
      }
    : null;

  const cleanMistakes = (Array.isArray(state.mistakes) ? state.mistakes : [])
    .slice(0, MAX_MISTAKES)
    .map((m) => ({
      lessonId: Number.isInteger(m.lessonId) ? m.lessonId : 0,
      questionNumber:
        typeof m.questionNumber === 'number' && Number.isInteger(m.questionNumber)
          ? m.questionNumber
          : null,
      missedAt: clampString(m.missedAt || '', 64),
    }));

  return {
    ownerId: clampString(uid, 128),
    stats: Object.fromEntries(statsEntries),
    diagnostic: cleanDiagnostic,
    course: limitMapEntries(state.course || {}, 200),
    attempts: limitMapEntries(state.attempts || {}, 200),
    memorized: limitMapEntries(memorized || {}, 100),
    mistakes: cleanMistakes,
  };
}
