import { useMemo, useState } from 'react';
import { BookOpen, Calculator, Check, Copy, Layers, Printer, Search } from 'lucide-react';
import { TRACKS } from '../math/curriculum';
import { POPULAR_FORMULAS } from '../math/formulas';
import type { MemorizedMap } from '../math/memorize';
import type { MathFormula } from '../math/types';
import { FormulaMemorizeDeck } from './FormulaMemorizeDeck';

function FormulaRow({ formula }: { formula: MathFormula }) {
  const [copied, setCopied] = useState(false);
  const [showCalc, setShowCalc] = useState(false);
  const [inputs, setInputs] = useState<Record<string, string>>(() =>
    formula.calculator
      ? Object.fromEntries(
          formula.calculator.fields.map((f) => [f.key, String(f.defaultValue)])
        )
      : {}
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${formula.name}: ${formula.expression}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  const calcResult = useMemo(() => {
    if (!formula.calculator || !showCalc) return null;
    const numericValues: Record<string, number> = {};
    for (const field of formula.calculator.fields) {
      const raw = (inputs[field.key] ?? '').trim();
      if (!raw) {
        return {
          result: `Enter a value for ${field.label}`,
          steps: [],
        };
      }
      const parsed = Number(raw);
      if (!Number.isFinite(parsed)) {
        return {
          result: `Invalid number for ${field.label}`,
          steps: [],
        };
      }
      numericValues[field.key] = parsed;
    }
    return formula.calculator.compute(numericValues);
  }, [formula.calculator, inputs, showCalc]);

  return (
    <article className="py-5 first:pt-3 last:pb-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold tracking-[-0.01em] text-[var(--text-primary)]">
            {formula.name}
          </h3>
          <p className="mt-0.5 text-sm text-[var(--text-muted)]">{formula.whenToUse}</p>
        </div>

        <div className="flex items-center gap-2 print:hidden">
          {formula.calculator && (
            <button
              type="button"
              onClick={() => setShowCalc((prev) => !prev)}
              aria-expanded={showCalc}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-bold whitespace-nowrap ${
                showCalc
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text-on-accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--text-primary)] hover:border-[var(--accent)]'
              }`}
            >
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showCalc ? 'Hide calculator' : 'Try values'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy ${formula.name}`}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--secondary)]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Equation Drafting Strip */}
      <div className="mt-3 overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-4 py-3 font-mono text-sm font-bold text-[var(--accent)] tabular-nums sm:text-base">
        {formula.expression}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
        <div>
          <span className="font-semibold text-[var(--text-muted)]">Variables: </span>
          <span className="text-[var(--text-primary)]">{formula.variables}</span>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-mono text-[var(--secondary)]">Ex: {formula.example}</span>
          <a
            href={`#lesson-${formula.lessonId}`}
            className="font-bold text-[var(--accent)] underline-offset-4 hover:underline whitespace-nowrap"
          >
            Practice skill →
          </a>
        </div>
      </div>

      {formula.calculator && showCalc && calcResult && (
        <div className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {formula.calculator.fields.map((field) => (
              <div key={field.key}>
                <label
                  htmlFor={`${formula.id}-${field.key}`}
                  className="block text-xs font-bold text-[var(--text-muted)]"
                >
                  {field.label}
                </label>
                <input
                  id={`${formula.id}-${field.key}`}
                  type="number"
                  step={field.step || 'any'}
                  value={inputs[field.key] ?? ''}
                  onChange={(e) =>
                    setInputs((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  className="mt-1 min-h-[38px] w-full rounded-lg border border-[var(--border-input)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-sm text-[var(--text-primary)] tabular-nums"
                />
              </div>
            ))}
          </div>

          <div className="mt-3 border-t border-[var(--border-hairline)] pt-3">
            <p className="font-mono text-sm font-bold text-[var(--accent)] tabular-nums">
              Result: {calcResult.result}
            </p>
            <ul className="mt-1 space-y-0.5 text-xs text-[var(--text-muted)]">
              {calcResult.steps.map((step, i) => (
                <li key={i} className="font-mono tabular-nums">
                  {step}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </article>
  );
}

export function FormulasView({
  initialTrackId,
  initialMode = 'sheet',
  memorizedMap,
  onChangeMemorized,
}: {
  initialTrackId?: number;
  initialMode?: 'sheet' | 'memorize';
  memorizedMap?: MemorizedMap;
  onChangeMemorized?: (nextMap: MemorizedMap) => void;
}) {
  const [selectedTrack, setSelectedTrack] = useState<number | 'all'>(
    initialTrackId !== undefined && TRACKS[initialTrackId] ? initialTrackId : 'all'
  );
  const [mode, setMode] = useState<'sheet' | 'memorize'>(initialMode);
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();

  const groupedTracks = useMemo(() => {
    return TRACKS.filter((track) => selectedTrack === 'all' || track.id === selectedTrack)
      .map((track) => {
        const items = POPULAR_FORMULAS.filter((f) => {
          if (f.trackId !== track.id) return false;
          if (!normalizedQuery) return true;
          return (
            f.name.toLowerCase().includes(normalizedQuery) ||
            f.expression.toLowerCase().includes(normalizedQuery) ||
            f.whenToUse.toLowerCase().includes(normalizedQuery) ||
            track.name.toLowerCase().includes(normalizedQuery)
          );
        });
        return { track, formulas: items };
      })
      .filter((group) => group.formulas.length > 0);
  }, [normalizedQuery, selectedTrack]);

  const filteredFormulas = useMemo(
    () => groupedTracks.flatMap((g) => g.formulas),
    [groupedTracks]
  );

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[270px_minmax(0,1fr)] print:block">
      {/* Left Binder Index Rail */}
      <aside className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] lg:sticky lg:top-6 print:hidden">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
          Reference binder
        </h2>

        <div className="relative mt-3">
          <label htmlFor="formula-search" className="sr-only">
            Search formulas
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            id="formula-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search equations..."
            className="min-h-[42px] w-full rounded-lg border border-[var(--border-input)] bg-[var(--bg-inset)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)]"
          />
        </div>

        {/* Mobile Category Select */}
        <div className="mt-3 lg:hidden">
          <label htmlFor="formula-track-select" className="sr-only">
            Category
          </label>
          <select
            id="formula-track-select"
            value={selectedTrack}
            onChange={(e) =>
              setSelectedTrack(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="min-h-[42px] w-full rounded-lg border border-[var(--border-input)] bg-[var(--bg-surface)] px-3 text-sm font-semibold text-[var(--text-primary)]"
          >
            <option value="all">All 10 categories ({POPULAR_FORMULAS.length})</option>
            {TRACKS.map((track) => {
              const count = POPULAR_FORMULAS.filter((f) => f.trackId === track.id).length;
              return (
                <option key={track.id} value={track.id}>
                  {track.id + 1}. {track.name} ({count})
                </option>
              );
            })}
          </select>
        </div>

        {/* Desktop Category Binder Links */}
        <nav aria-label="Formula categories" className="mt-4 hidden lg:block">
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
              <span>All 10 categories</span>
              <span className="font-mono text-[11px] tabular-nums">{POPULAR_FORMULAS.length}</span>
            </button>

            <ul className="mt-1 space-y-0.5">
              {TRACKS.map((track) => {
                const count = POPULAR_FORMULAS.filter((f) => f.trackId === track.id).length;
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
                      <span className="font-mono shrink-0 text-[11px] tabular-nums">{count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      </aside>

      {/* Right Formula Reference Sheets or Flashcards */}
      <div className="space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <p className="text-sm font-semibold text-[var(--secondary)]">
              {mode === 'memorize' ? 'Active recall flashcards' : 'Formula library'}
            </p>
            <h1 className="font-display mt-1 text-balance text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
              {selectedTrack === 'all'
                ? mode === 'memorize'
                  ? 'Memorize key formulas.'
                  : 'Most used math formulas.'
                : `${TRACKS[selectedTrack].name} formulas`}
            </h1>
            <p className="mt-1.5 max-w-[58ch] text-sm text-[var(--text-muted)] sm:text-base">
              {mode === 'memorize'
                ? 'Test yourself card by card, reveal variables for a hint, and mark equations you know.'
                : 'Essential equations for every area, paired with variable guides, examples, and live value calculators.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 print:hidden">
            <div
              role="group"
              aria-label="Formula view mode"
              className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 shadow-xs"
            >
              <button
                type="button"
                onClick={() => setMode('sheet')}
                aria-pressed={mode === 'sheet'}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 text-xs font-bold whitespace-nowrap ${
                  mode === 'sheet'
                    ? 'bg-[var(--accent)] text-[var(--text-on-accent)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reference sheet</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('memorize')}
                aria-pressed={mode === 'memorize'}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 text-xs font-bold whitespace-nowrap ${
                  mode === 'memorize'
                    ? 'bg-[var(--accent)] text-[var(--text-on-accent)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Memorize flashcards</span>
              </button>
            </div>

            {mode === 'sheet' && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5 text-[var(--secondary)]" aria-hidden="true" />
                <span>Print cheat sheet</span>
              </button>
            )}

            {selectedTrack !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedTrack('all')}
                className="inline-flex min-h-[42px] items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap"
              >
                Show all categories
              </button>
            )}
          </div>
        </header>

        {mode === 'memorize' ? (
          <FormulaMemorizeDeck
            formulas={filteredFormulas}
            memorizedMap={memorizedMap}
            onChangeMemorized={onChangeMemorized}
            onResetFilters={() => {
              setQuery('');
              setSelectedTrack('all');
            }}
          />
        ) : groupedTracks.length === 0 ? (
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center shadow-[var(--shadow-card)]">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              No matching formulas
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Clear your search or switch back to all 10 categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedTrack('all');
              }}
              className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              Show all formulas
            </button>
          </section>
        ) : (
          <div className="space-y-6">
            {groupedTracks.map(({ track, formulas }) => (
              <section
                key={track.id}
                aria-labelledby={`formula-track-${track.id}`}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <span className="font-mono text-xs font-semibold text-[var(--secondary)] tabular-nums">
                      Category {String(track.id + 1).padStart(2, '0')}
                    </span>
                    <h2
                      id={`formula-track-${track.id}`}
                      className="font-display mt-0.5 text-2xl font-bold tracking-[-0.015em] text-[var(--text-primary)]"
                    >
                      {track.name}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    {formulas.length} formulas
                  </span>
                </div>

                <div className="divide-y divide-[var(--border-hairline)]">
                  {formulas.map((formula) => (
                    <FormulaRow key={formula.id} formula={formula} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
