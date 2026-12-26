import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Check, GraduationCap, Search, StickyNote } from 'lucide-react';
import { LESSONS, TRACKS } from '../math/curriculum';
import type { MathCompassExtras } from '../math/extras';
import { getGradeLevelOption, GRADE_LEVELS } from '../math/gradeLevels';
import type { MathCompassState } from '../math/types';
import { isLessonCompleted, LESSON_MASTERY_TARGET, readSkillStats } from '../math/utils';

type LessonFilter = 'all' | 'review' | 'saved' | 'mastered';

export function LessonsView({
  state,
  extras,
  initialTrackId,
  initialGradeId,
}: {
  state: MathCompassState;
  extras?: MathCompassExtras;
  initialTrackId?: number;
  initialGradeId?: string;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<LessonFilter>('all');
  const [selectedGrade, setSelectedGrade] = useState<string>(() =>
    initialTrackId === undefined && getGradeLevelOption(initialGradeId) ? initialGradeId! : 'all'
  );
  const [selectedTrack, setSelectedTrack] = useState<number | 'all'>(
    initialTrackId !== undefined && TRACKS[initialTrackId] ? initialTrackId : 'all'
  );

  const normalizedQuery = query.trim().toLowerCase();
  const activeGradeOption = getGradeLevelOption(selectedGrade);

  const trackProgress = useMemo(() => {
    return TRACKS.map((track) => {
      const items = LESSONS.filter((l) => l.trackId === track.id);
      const masteredCount = items.filter((l) => isLessonCompleted(state, l.id)).length;
      return { track, total: items.length, masteredCount };
    });
  }, [state]);

  const filteredTracks = useMemo(() => {
    return TRACKS.filter((track) => {
      if (selectedTrack !== 'all') return track.id === selectedTrack;
      if (activeGradeOption) return activeGradeOption.trackIds.includes(track.id);
      return true;
    })
      .map((track) => {
        const trackLessons = LESSONS.filter((lesson) => {
          if (lesson.trackId !== track.id) return false;

          const stats = readSkillStats(state.stats, lesson.id);
          const test = state.course[`test-${lesson.id}`];
          const isMastered = isLessonCompleted(state, lesson.id);
          const needsReview = stats.latest === false || (test && test.best < 8);

          const isSaved = Boolean(
            extras?.bookmarks.includes(lesson.id) || (extras?.notes[lesson.id] || '').trim()
          );

          if (filter === 'mastered' && !isMastered) return false;
          if (filter === 'review' && !needsReview) return false;
          if (filter === 'saved' && !isSaved) return false;

          if (!normalizedQuery) return true;
          return (
            lesson.title.toLowerCase().includes(normalizedQuery) ||
            track.name.toLowerCase().includes(normalizedQuery) ||
            lesson.idea.toLowerCase().includes(normalizedQuery)
          );
        });

        return { track, lessons: trackLessons };
      })
      .filter((group) => group.lessons.length > 0);
  }, [activeGradeOption, extras, filter, normalizedQuery, selectedTrack, state]);

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      {/* Left Sticky Master Directory */}
      <aside className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] lg:sticky lg:top-6">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
          Filter & directory
        </h2>

        <div className="relative mt-3">
          <label htmlFor="lesson-search" className="sr-only">
            Search skills or topics
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            id="lesson-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${LESSONS.length} skills...`}
            className="min-h-[42px] w-full rounded-lg border border-[var(--border-input)] bg-[var(--bg-inset)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)]"
          />
        </div>

        <div
          role="group"
          aria-label="Filter lessons by progress"
          className="mt-3 grid grid-cols-4 gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-1"
        >
          {(
            [
              ['all', 'All'],
              ['review', 'Review'],
              ['saved', 'Saved'],
              ['mastered', 'Done'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
              className={`min-h-[34px] rounded-md px-1.5 py-1 text-[11px] font-bold whitespace-nowrap ${
                filter === key
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* School grade level jump-in */}
        <div className="mt-3">
          <label
            htmlFor="grade-jump-select"
            className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]"
          >
            <GraduationCap className="h-3.5 w-3.5 text-[var(--secondary)]" aria-hidden="true" />
            <span>School grade level</span>
          </label>
          <select
            id="grade-jump-select"
            value={selectedGrade}
            onChange={(e) => {
              setSelectedGrade(e.target.value);
              setSelectedTrack('all');
            }}
            className="mt-1.5 min-h-[40px] w-full rounded-lg border border-[var(--border-input)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value="all">All grades (Units 1–10)</option>
            {GRADE_LEVELS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        </div>

        {/* Mobile area selector */}
        <div className="mt-3 lg:hidden">
          <label htmlFor="mobile-area-select" className="sr-only">
            Select math area
          </label>
          <select
            id="mobile-area-select"
            value={selectedTrack}
            onChange={(e) =>
              setSelectedTrack(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="min-h-[42px] w-full rounded-lg border border-[var(--border-input)] bg-[var(--bg-surface)] px-3 text-sm font-semibold text-[var(--text-primary)]"
          >
            <option value="all">All 10 math areas (50 skills)</option>
            {trackProgress.map(({ track, masteredCount, total }) => (
              <option key={track.id} value={track.id}>
                {track.id + 1}. {track.name} ({masteredCount}/{total})
              </option>
            ))}
          </select>
        </div>

        {/* Desktop clickable area directory */}
        <nav aria-label="Math areas" className="mt-4 hidden lg:block">
          <div className="border-t border-[var(--border-hairline)] pt-3">
            <button
              type="button"
              onClick={() => setSelectedTrack('all')}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-bold ${
                selectedTrack === 'all'
                  ? 'bg-[var(--bg-surface-2)] text-[var(--accent)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-inset)]'
              }`}
            >
              <span>All 10 areas</span>
              <span className="font-mono text-[11px] tabular-nums">{LESSONS.length}</span>
            </button>

            <ul className="mt-1 space-y-0.5">
              {trackProgress.map(({ track, masteredCount, total }) => {
                const active = selectedTrack === track.id;
                return (
                  <li key={track.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedTrack(track.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs ${
                        active
                          ? 'bg-[var(--bg-surface-2)] font-bold text-[var(--accent)]'
                          : 'font-medium text-[var(--text-muted)] hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="truncate">
                        <span className="font-mono mr-1.5 text-[11px] tabular-nums">
                          {String(track.id + 1).padStart(2, '0')}
                        </span>
                        {track.name}
                      </span>
                      <span className="font-mono shrink-0 text-[11px] tabular-nums">
                        {masteredCount}/{total}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className="mt-4 border-t border-[var(--border-hairline)] pt-4">
          <a
            href="#units"
            className="flex min-h-[42px] w-full items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
          >
            Unit mastery tests
          </a>
        </div>
      </aside>

      {/* Right Skill Ledger */}
      <div className="space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <p className="text-sm font-semibold text-[var(--secondary)]">Curriculum map</p>
          <h1 className="font-display mt-1 text-balance text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
              {selectedTrack !== 'all'
                ? TRACKS[selectedTrack].name
                : activeGradeOption
                  ? activeGradeOption.label
                  : 'Start anywhere across 50 skills.'}
            </h1>
            <p className="mt-1.5 max-w-[56ch] text-sm text-[var(--text-muted)] sm:text-base">
              {selectedTrack !== 'all'
                ? TRACKS[selectedTrack].description
                : activeGradeOption
                  ? activeGradeOption.description
                  : 'Choose any skill below for worked steps, interactive practice, and a 10-question test.'}
            </p>
          </div>
          {(selectedTrack !== 'all' || selectedGrade !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSelectedTrack('all');
                setSelectedGrade('all');
              }}
              className="inline-flex min-h-[38px] items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap"
            >
              Show all 10 areas
            </button>
          )}
        </header>

        {filteredTracks.length === 0 ? (
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center shadow-[var(--shadow-card)]">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              No matching lessons
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Try clearing your search or resetting the area, grade, and progress filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilter('all');
                setSelectedTrack('all');
                setSelectedGrade('all');
              }}
              className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              Reset filters
            </button>
          </section>
        ) : (
          <div className="space-y-5">
            {filteredTracks.map(({ track, lessons }) => (
              <section
                key={track.id}
                aria-labelledby={`track-heading-${track.id}`}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                  <div>
                    <span className="font-mono text-xs font-semibold text-[var(--secondary)] tabular-nums">
                      Area {String(track.id + 1).padStart(2, '0')} · {lessons.length}{' '}
                      {lessons.length === 1 ? 'skill' : 'skills'}
                    </span>
                    <h2
                      id={`track-heading-${track.id}`}
                      className="font-display mt-0.5 text-2xl font-bold tracking-[-0.015em] text-[var(--text-primary)]"
                    >
                      {track.name}
                    </h2>
                    <p className="mt-0.5 text-sm text-[var(--text-muted)]">{track.description}</p>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-bold">
                    <a
                      href={`#formulas-${track.id}`}
                      className="text-[var(--secondary)] underline-offset-4 hover:underline whitespace-nowrap"
                    >
                      Formulas →
                    </a>
                  </div>
                </div>

                <ul className="divide-y divide-[var(--border-hairline)]">
                  {lessons.map((lesson) => {
                    const st = readSkillStats(state.stats, lesson.id);
                    const test = state.course[`test-${lesson.id}`];

                    return (
                      <li key={lesson.id}>
                        <a
                          href={`#lesson-${lesson.id}`}
                          className="group grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3 py-3.5 transition-colors hover:bg-[var(--bg-inset)] sm:px-2"
                        >
                          <span className="font-mono text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                            {String(lesson.id + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] sm:text-base">
                              <span>{lesson.title}</span>
                              {extras?.bookmarks.includes(lesson.id) && (
                                <Bookmark
                                  className="h-3.5 w-3.5 shrink-0 fill-[var(--accent)] text-[var(--accent)]"
                                  aria-label="Bookmarked"
                                />
                              )}
                              {Boolean((extras?.notes[lesson.id] || '').trim()) && (
                                <StickyNote
                                  className="h-3.5 w-3.5 shrink-0 text-[var(--secondary)]"
                                  aria-label="Has study note"
                                />
                              )}
                            </span>
                            <span className="mt-0.5 hidden truncate text-xs text-[var(--text-muted)] sm:block">
                              {lesson.idea}
                            </span>
                          </div>
                          <span className="flex shrink-0 items-center gap-2 font-mono text-xs tabular-nums">
                            {test ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                                {test.best >= 8 && (
                                  <Check className="h-3.5 w-3.5 text-[var(--secondary)]" aria-hidden="true" />
                                )}
                                {test.best}/10
                              </span>
                            ) : isLessonCompleted(state, lesson.id) ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-[var(--secondary)]">
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                Done ({LESSON_MASTERY_TARGET}/{LESSON_MASTERY_TARGET})
                              </span>
                            ) : st.try > 0 ? (
                              <span className="text-[var(--text-muted)]">
                                {Math.min(st.right, LESSON_MASTERY_TARGET)}/{LESSON_MASTERY_TARGET} right
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-sans font-bold text-[var(--accent)]">
                                Open
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                            )}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
