import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { getUnitLessons, MATH_UNITS, TRACKS } from '../math/curriculum';
import type { MathCompassState } from '../math/types';
import { isLessonCompleted, LESSON_MASTERY_TARGET, readSkillStats } from '../math/utils';

export function UnitsView({ state }: { state: MathCompassState }) {
  const masteredUnits = MATH_UNITS.filter((_, idx) => {
    const rec = state.course[`unit-${idx}`];
    return rec && rec.best >= 16;
  }).length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="text-sm font-semibold text-[var(--secondary)]">Course unit guides & tests</p>
          <h1 className="font-display mt-1 text-balance text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
            Units 1 through 10
          </h1>
          <p className="mt-1.5 max-w-[60ch] text-sm text-[var(--text-muted)] sm:text-base">
            Each unit covers everything for that course across five connected skills. Finish each
            lesson (5 right), then score 16/20 on the unit test to mark the unit mastered.
          </p>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-right shadow-[var(--shadow-card)]">
          <span className="block text-xs text-[var(--text-muted)]">Units mastered</span>
          <span className="font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums">
            {masteredUnits} / {MATH_UNITS.length}
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {MATH_UNITS.map((unitName, idx) => {
          const unitLessons = getUnitLessons(idx);
          const track = TRACKS[idx];
          const record = state.course[`unit-${idx}`];
          const inProgress = state.attempts[`unit-${idx}`];
          const mastered = record && record.best >= 16;
          const completedLessonsCount = unitLessons.filter((lesson) =>
            isLessonCompleted(state, lesson.id)
          ).length;

          return (
            <article
              key={idx}
              className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                  <div>
                    <span className="font-mono text-xs font-semibold text-[var(--secondary)] tabular-nums">
                      Unit {String(idx + 1).padStart(2, '0')} · {completedLessonsCount}/
                      {unitLessons.length} lessons done
                    </span>
                    <h2 className="font-display mt-0.5 text-xl font-bold tracking-[-0.015em] text-[var(--text-primary)]">
                      {unitName}
                    </h2>
                    {track && (
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                        {track.description}
                      </p>
                    )}
                  </div>

                  {record ? (
                    <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold tabular-nums text-[var(--text-primary)]">
                      {mastered && (
                        <CheckCircle2 className="h-4 w-4 text-[var(--secondary)]" aria-hidden="true" />
                      )}
                      {record.best}/20
                    </span>
                  ) : inProgress ? (
                    <span className="font-mono shrink-0 text-xs font-semibold text-[var(--accent)] tabular-nums">
                      {inProgress.answers.length}/20 saved
                    </span>
                  ) : (
                    <span className="font-mono shrink-0 text-xs text-[var(--text-muted)] tabular-nums">
                      20 Qs
                    </span>
                  )}
                </div>

                <ol className="mt-3 divide-y divide-[var(--border-hairline)]">
                  {unitLessons.map((lesson, offset) => {
                    const done = isLessonCompleted(state, lesson.id);
                    const st = readSkillStats(state.stats, lesson.id);
                    return (
                      <li key={lesson.id} className="flex items-center justify-between gap-2 py-2">
                        <a
                          href={`#lesson-${lesson.id}`}
                          className="text-sm font-medium text-[var(--text-primary)] underline-offset-4 hover:text-[var(--accent)] hover:underline"
                        >
                          <span className="font-mono mr-2 text-xs text-[var(--text-muted)] tabular-nums">
                            {offset + 1}.
                          </span>
                          {lesson.title}
                        </a>
                        {done ? (
                          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-bold text-[var(--secondary)]">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Done
                          </span>
                        ) : st.right > 0 ? (
                          <span className="font-mono shrink-0 text-[11px] text-[var(--text-muted)] tabular-nums">
                            {st.right}/{LESSON_MASTERY_TARGET}
                          </span>
                        ) : null}
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
                <div className="flex items-center gap-3 text-xs font-bold">
                  <a
                    href={`#formulas-${idx}`}
                    className="text-[var(--secondary)] underline-offset-4 hover:underline whitespace-nowrap"
                  >
                    Formulas
                  </a>
                  <a
                    href={`#memorize-${idx}`}
                    className="text-[var(--accent)] underline-offset-4 hover:underline whitespace-nowrap"
                  >
                    Memorize
                  </a>
                  {(mastered || completedLessonsCount === unitLessons.length) && (
                    <a
                      href="#certificates"
                      className="text-[var(--accent)] underline-offset-4 hover:underline whitespace-nowrap"
                    >
                      Certificate
                    </a>
                  )}
                </div>
                <a
                  href={`#unit-${idx}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--bg-surface-2)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--text-on-accent)] whitespace-nowrap"
                >
                  <span>{record ? 'Retake unit test' : 'Start unit test'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
