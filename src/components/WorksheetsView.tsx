import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Printer, RefreshCw } from 'lucide-react';
import { LESSONS, TRACKS } from '../math/curriculum';
import { bankQuestion } from '../math/questionBank';

interface WorksheetItem {
  num: number;
  skillTitle: string;
  prompt: string;
  answer: string;
}

const COUNTS = [5, 10, 15, 20];

function generateWorksheetItems(trackId: number | 'all', count: number): WorksheetItem[] {
  const pool =
    trackId === 'all' ? LESSONS : LESSONS.filter((lesson) => lesson.trackId === trackId);
  if (pool.length === 0) return [];

  const items: WorksheetItem[] = [];
  for (let i = 0; i < count; i += 1) {
    const lesson = pool[Math.floor(Math.random() * pool.length)];
    const n = Math.floor(Math.random() * 60);
    const problem = bankQuestion(lesson.id, n);
    items.push({
      num: i + 1,
      skillTitle: lesson.title,
      prompt: problem.prompt,
      answer: problem.answer,
    });
  }
  return items;
}

export function WorksheetsView() {
  const [trackId, setTrackId] = useState<number | 'all'>('all');
  const [count, setCount] = useState<number>(10);
  const [showKey, setShowKey] = useState(false);
  const [items, setItems] = useState<WorksheetItem[]>(() =>
    generateWorksheetItems('all', 10)
  );

  const selectedTrackName =
    trackId === 'all'
      ? 'Mixed Review (All 10 Areas)'
      : TRACKS.find((t) => t.id === trackId)?.name || 'Math Practice';

  const handleRegenerate = (nextTrack = trackId, nextCount = count) => {
    setItems(generateWorksheetItems(nextTrack, nextCount));
  };

  return (
    <div className="space-y-6">
      <header className="border-b border-[var(--border-subtle)] pb-4 print:hidden">
        <a
          href="#home"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--secondary)] hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Start
        </a>
        <h1 className="font-display mt-2 text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
          Printable Worksheet Generator
        </h1>
        <p className="mt-1.5 max-w-[60ch] text-sm text-[var(--text-muted)] sm:text-base">
          Create a clean paper practice sheet for any math topic, toggle the answer key on or off,
          and print straight from your browser.
        </p>
      </header>

      <section className="flex flex-wrap items-end gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] print:hidden">
        <label className="min-w-[220px] flex-1 space-y-1">
          <span className="block text-xs font-bold text-[var(--text-primary)]">Math area</span>
          <select
            value={String(trackId)}
            onChange={(e) => {
              const next = e.target.value === 'all' ? 'all' : Number(e.target.value);
              setTrackId(next);
              handleRegenerate(next, count);
            }}
            className="min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="all">Mixed Review (All 10 Areas)</option>
            {TRACKS.map((t) => (
              <option key={t.id} value={String(t.id)}>
                {t.name}
              </option>
            ))}
          </select>
        </label>

        <div className="space-y-1">
          <span className="block text-xs font-bold text-[var(--text-primary)]">Questions</span>
          <div className="flex gap-1.5">
            {COUNTS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCount(c);
                  handleRegenerate(trackId, c);
                }}
                className={`inline-flex h-[42px] min-w-[44px] items-center justify-center rounded-lg border px-3 font-mono text-sm font-bold tabular-nums transition-colors ${
                  count === c
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text-on-accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleRegenerate()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            New sheet
          </button>
          <button
            type="button"
            onClick={() => setShowKey((prev) => !prev)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-2 text-sm font-bold text-[var(--secondary)] hover:border-[var(--secondary)]"
          >
            {showKey ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
            {showKey ? 'Hide key' : 'Show answer key'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print worksheet
          </button>
        </div>
      </section>

      {/* Printable Sheet */}
      <article className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-10 print:border-0 print:p-0 print:shadow-none">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--text-primary)] pb-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--secondary)]">
              Math Compass Practice Sheet
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold text-[var(--text-primary)]">
              {selectedTrackName}
            </h2>
          </div>
          <div className="flex gap-6 text-xs text-[var(--text-muted)]">
            <span className="border-b border-[var(--text-muted)] pb-0.5 pr-24">Name:</span>
            <span className="border-b border-[var(--text-muted)] pb-0.5 pr-16">Date:</span>
          </div>
        </div>

        <ol className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {items.map((item) => (
            <li
              key={item.num}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)]/50 p-4 break-inside-avoid"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[var(--accent)] tabular-nums">
                  Problem {item.num}
                </span>
                <span className="text-[11px] font-medium text-[var(--text-muted)]">
                  {item.skillTitle}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-[var(--text-primary)]">
                {item.prompt}
              </p>
              <div className="mt-8 border-b border-dashed border-[var(--border-subtle)] pb-1 font-mono text-xs text-[var(--text-muted)]">
                Answer:
              </div>
            </li>
          ))}
        </ol>

        {showKey && (
          <section className="mt-10 border-t-2 border-dashed border-[var(--border-subtle)] pt-6 break-before-page">
            <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Answer key
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 font-mono text-sm sm:grid-cols-4">
              {items.map((item) => (
                <li key={item.num} className="text-[var(--text-primary)] tabular-nums">
                  <span className="font-bold text-[var(--secondary)]">{item.num}.</span>{' '}
                  {item.answer}
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </div>
  );
}
