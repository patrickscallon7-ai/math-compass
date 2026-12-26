import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  Lightbulb,
  ListChecks,
} from 'lucide-react';
import type { LessonGuide } from '../math/lessonGuides';

interface LessonGuidePanelProps {
  lessonTitle: string;
  guide: LessonGuide;
  defaultOpen?: boolean;
}

export function LessonGuidePanel({
  lessonTitle,
  guide,
  defaultOpen = true,
}: LessonGuidePanelProps) {
  const [expanded, setExpanded] = useState(defaultOpen);

  return (
    <section
      aria-label={`Full lesson guide for ${lessonTitle}`}
      className="mt-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)]/70 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Full lesson: start to finish
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-bold text-[var(--secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap"
        >
          <span>{expanded ? 'Hide guide' : 'Read full guide'}</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 space-y-5 border-t border-[var(--border-hairline)] pt-4 text-sm leading-relaxed">
          {/* 1. Big Picture */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-[0.06em] text-[var(--secondary)]">
              1 · The big picture
            </h3>
            <p className="mt-1.5 text-[var(--text-primary)]">{guide.overview}</p>
          </div>

          {/* 2. Key Vocabulary */}
          {guide.vocabulary.length > 0 && (
            <div>
              <h3 className="font-mono text-xs font-bold uppercase tracking-[0.06em] text-[var(--secondary)]">
                2 · Key terms to know
              </h3>
              <dl className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {guide.vocabulary.map((item) => (
                  <div
                    key={item.term}
                    className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 last:odd:sm:col-span-2"
                  >
                    <dt className="text-xs font-bold text-[var(--accent)]">{item.term}</dt>
                    <dd className="mt-0.5 text-xs text-[var(--text-muted)]">{item.definition}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* 3. Step-by-Step Method */}
          <div>
            <h3 className="font-mono inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-[var(--secondary)]">
              <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
              <span>3 · How to solve it (step by step)</span>
            </h3>
            <ol className="mt-2 space-y-2">
              {guide.steps.map((step, idx) => (
                <li
                  key={idx}
                  className="grid grid-cols-[24px_minmax(0,1fr)] items-start gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] sm:text-sm"
                >
                  <span className="font-mono mt-0.5 font-bold text-[var(--accent)] tabular-nums">
                    {idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* 4. Complete Worked Walkthrough */}
          <div className="rounded-lg border border-[var(--accent)]/35 bg-[var(--bg-surface)] p-4">
            <h3 className="font-mono inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-[var(--accent)]">
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              <span>4 · Full worked walkthrough</span>
            </h3>
            <p className="mt-2 text-sm font-bold text-[var(--text-primary)]">
              {guide.walkthrough.problem}
            </p>
            <ol className="mt-2.5 space-y-1.5 text-xs text-[var(--text-muted)] sm:text-sm">
              {guide.walkthrough.steps.map((s, idx) => (
                <li key={idx} className="grid grid-cols-[20px_minmax(0,1fr)] gap-1.5">
                  <span className="font-mono font-bold text-[var(--secondary)] tabular-nums">
                    {idx + 1}.
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
            <p className="mt-3 border-t border-[var(--border-hairline)] pt-2.5 font-mono text-xs font-bold text-[var(--secondary)] sm:text-sm">
              Answer: {guide.walkthrough.answer}
            </p>
          </div>

          {/* 5. Common Mistakes + Real-World Connection */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[var(--warn)]/35 bg-[var(--bg-surface)] p-3.5">
              <h3 className="font-mono inline-flex items-center gap-1.5 text-xs font-bold text-[var(--warn)]">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Watch out for</span>
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-muted)]">
                {guide.commonMistakes.map((mistake, idx) => (
                  <li key={idx}>• {mistake}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-[var(--secondary)]/35 bg-[var(--bg-surface)] p-3.5">
              <h3 className="font-mono inline-flex items-center gap-1.5 text-xs font-bold text-[var(--secondary)]">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Where you’ll use it</span>
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                {guide.realWorld}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
