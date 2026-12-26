import { LESSONS, MATH_UNITS, TRACKS } from './curriculum';
import { POPULAR_FORMULAS } from './formulas';

export type SearchItemKind = 'lesson' | 'formula' | 'unit' | 'tool';

export interface SearchItem {
  id: string;
  kind: SearchItemKind;
  title: string;
  subtitle: string;
  href: string;
  keywords: string;
}

const TOOL_ITEMS: SearchItem[] = [
  {
    id: 'tool-check',
    kind: 'tool',
    title: 'Math Checkup (15 questions)',
    subtitle: 'Find which math skills need a refresher.',
    href: '#check',
    keywords: 'diagnostic test placement quiz gaps start',
  },
  {
    id: 'tool-warmup',
    kind: 'tool',
    title: 'Daily Warm-Up',
    subtitle: '5 calm mixed questions a day with streak tracking.',
    href: '#warmup',
    keywords: 'daily habit streak practice morning warmup',
  },
  {
    id: 'tool-sprint',
    kind: 'tool',
    title: 'Practice Sprint',
    subtitle: '10-question accuracy run with a gentle stopwatch.',
    href: '#sprint',
    keywords: 'speed timed drill quiz sprint',
  },
  {
    id: 'tool-tables',
    kind: 'tool',
    title: 'Times Table Trainer',
    subtitle: 'Interactive 12×12 multiplication grid and quiz mode.',
    href: '#tables',
    keywords: 'multiplication times tables chart quiz facts 12x12',
  },
  {
    id: 'tool-visuals',
    kind: 'tool',
    title: 'Visual Math Lab',
    subtitle: 'Compare fractions visually and explore number line jumps.',
    href: '#visuals',
    keywords: 'fractions bars number line negative integers visual compare',
  },
  {
    id: 'tool-converter',
    kind: 'tool',
    title: 'Unit Converter',
    subtitle: 'Convert length, weight, volume, temperature, time, and data.',
    href: '#converter',
    keywords: 'convert inches cm meters pounds kg celsius fahrenheit cups liters',
  },
  {
    id: 'tool-worksheets',
    kind: 'tool',
    title: 'Printable Worksheet Generator',
    subtitle: 'Build custom practice sheets with an answer key to print.',
    href: '#worksheets',
    keywords: 'print pdf worksheet homework paper answer key generator',
  },
  {
    id: 'tool-focus',
    kind: 'tool',
    title: 'Calm Focus Timer',
    subtitle: 'Peaceful 5–25 minute study timer with optional soft chime.',
    href: '#focus',
    keywords: 'pomodoro study timer clock break focus calm',
  },
  {
    id: 'tool-certificates',
    kind: 'tool',
    title: 'Certificates of Completion',
    subtitle: 'Preview, print, and download PNG diplomas signed by Patrick.',
    href: '#certificates',
    keywords: 'diploma award certificate print png download',
  },
  {
    id: 'tool-memorize',
    kind: 'tool',
    title: 'Formula Flashcards',
    subtitle: 'Active-recall flashcards for every popular formula.',
    href: '#memorize',
    keywords: 'flashcards memorize deck study recall formulas',
  },
  {
    id: 'tool-mistakes',
    kind: 'tool',
    title: 'Fix My Mistakes',
    subtitle: 'Retry missed questions until they clear.',
    href: '#mistakes',
    keywords: 'errors missed retry review mistakes queue',
  },
  {
    id: 'tool-progress',
    kind: 'tool',
    title: 'Progress, Goals & Backup',
    subtitle: 'Track weekly study goal, activity dots, and JSON backup.',
    href: '#progress',
    keywords: 'stats goal backup export import progress sync',
  },
];

let cachedIndex: SearchItem[] | null = null;

export function getSearchIndex(): SearchItem[] {
  if (cachedIndex) return cachedIndex;

  const lessonItems: SearchItem[] = LESSONS.map((lesson) => {
    const track = TRACKS[lesson.trackId];
    return {
      id: `lesson-${lesson.id}`,
      kind: 'lesson',
      title: lesson.title,
      subtitle: track ? `${track.name} · Lesson` : 'Lesson',
      href: `#lesson-${lesson.id}`,
      keywords: `${lesson.title} ${lesson.idea} ${track?.name || ''}`.toLowerCase(),
    };
  });

  const formulaItems: SearchItem[] = POPULAR_FORMULAS.map((formula) => {
    const track = TRACKS[formula.trackId];
    return {
      id: `formula-${formula.id}`,
      kind: 'formula',
      title: formula.name,
      subtitle: `${formula.expression}${track ? ` · ${track.name}` : ''}`,
      href: `#formulas-${formula.trackId}`,
      keywords: `${formula.name} ${formula.expression} ${formula.whenToUse} ${track?.name || ''}`.toLowerCase(),
    };
  });

  const unitItems: SearchItem[] = MATH_UNITS.map((unitName, idx) => ({
    id: `unit-${idx}`,
    kind: 'unit',
    title: `Unit ${idx + 1}: ${unitName}`,
    subtitle: '20-question mastery test & 5 lessons',
    href: `#unit-${idx}`,
    keywords: `unit ${idx + 1} ${unitName} test mastery`.toLowerCase(),
  }));

  cachedIndex = [...TOOL_ITEMS, ...lessonItems, ...formulaItems, ...unitItems];
  return cachedIndex;
}

export function searchApp(rawQuery: string, limit = 16): SearchItem[] {
  const index = getSearchIndex();
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return TOOL_ITEMS.slice(0, 8);
  }

  const tokens = query.split(/\s+/).filter(Boolean);
  const scored: Array<{ item: SearchItem; score: number }> = [];

  for (const item of index) {
    const titleLower = item.title.toLowerCase();
    const haystack = `${titleLower} ${item.subtitle.toLowerCase()} ${item.keywords}`;
    if (!tokens.every((t) => haystack.includes(t))) continue;

    let score = 0;
    if (titleLower === query) score += 100;
    else if (titleLower.startsWith(query)) score += 60;
    else if (titleLower.includes(query)) score += 35;
    if (item.kind === 'tool') score += 8;
    if (item.kind === 'lesson') score += 6;
    if (item.kind === 'formula') score += 4;
    scored.push({ item, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    .slice(0, limit)
    .map((s) => s.item);
}
