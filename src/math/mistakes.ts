import type { MistakeEntry } from './types';

export const MAX_MISTAKES = 30;

export function recordMistake(
  existing: MistakeEntry[] | undefined,
  lessonId: number,
  questionNumber: number | null = null,
  timestamp = new Date().toISOString()
): MistakeEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  const filtered = list.filter(
    (item) => !(item.lessonId === lessonId && item.questionNumber === questionNumber)
  );
  return [{ lessonId, questionNumber, missedAt: timestamp }, ...filtered].slice(0, MAX_MISTAKES);
}

export function resolveMistake(
  existing: MistakeEntry[] | undefined,
  lessonId: number,
  questionNumber: number | null = null
): MistakeEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  if (questionNumber !== null) {
    const exactRemoved = list.filter(
      (item) => !(item.lessonId === lessonId && item.questionNumber === questionNumber)
    );
    if (exactRemoved.length !== list.length) {
      return exactRemoved;
    }
  }
  return list.filter((item) => item.lessonId !== lessonId);
}

export function mergeMistakes(
  local: MistakeEntry[] | undefined,
  remote: MistakeEntry[] | undefined
): MistakeEntry[] {
  const combined = [...(Array.isArray(local) ? local : []), ...(Array.isArray(remote) ? remote : [])];
  const byKey = new Map<string, MistakeEntry>();

  for (const item of combined) {
    if (!item || typeof item.lessonId !== 'number' || !Number.isInteger(item.lessonId)) continue;
    const qn =
      typeof item.questionNumber === 'number' && Number.isInteger(item.questionNumber)
        ? item.questionNumber
        : null;
    const key = `${item.lessonId}:${qn === null ? 'ex' : qn}`;
    const prev = byKey.get(key);
    const prevTime = prev ? Date.parse(prev.missedAt || '') || 0 : -1;
    const curTime = Date.parse(item.missedAt || '') || 0;
    if (!prev || curTime >= prevTime) {
      byKey.set(key, {
        lessonId: item.lessonId,
        questionNumber: qn,
        missedAt: typeof item.missedAt === 'string' ? item.missedAt.slice(0, 64) : '',
      });
    }
  }

  return Array.from(byKey.values())
    .sort((a, b) => (Date.parse(b.missedAt || '') || 0) - (Date.parse(a.missedAt || '') || 0))
    .slice(0, MAX_MISTAKES);
}
