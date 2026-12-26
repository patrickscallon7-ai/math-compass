import { useState } from 'react';
import { ArrowLeft, ArrowRightLeft } from 'lucide-react';
import {
  convertUnitValue,
  UNIT_CATEGORIES,
  type UnitCategoryId,
} from '../math/converter';

export function UnitConverterView() {
  const [categoryId, setCategoryId] = useState<UnitCategoryId>('length');
  const [fromId, setFromId] = useState('ft');
  const [toId, setToId] = useState('cm');
  const [rawInput, setRawInput] = useState('5');

  const category = UNIT_CATEGORIES.find((c) => c.id === categoryId) || UNIT_CATEGORIES[0];
  const numericValue = Number(rawInput.trim());
  const hasValidInput = rawInput.trim() !== '' && Number.isFinite(numericValue);
  const result = hasValidInput ? convertUnitValue(categoryId, fromId, toId, numericValue) : null;

  const fromUnit = category.units.find((u) => u.id === fromId) || category.units[0];
  const toUnit = category.units.find((u) => u.id === toId) || category.units[1] || category.units[0];

  const handleCategoryChange = (nextId: UnitCategoryId) => {
    const nextCat = UNIT_CATEGORIES.find((c) => c.id === nextId);
    if (!nextCat) return;
    setCategoryId(nextId);
    setFromId(nextCat.units[0].id);
    setToId((nextCat.units[2] || nextCat.units[1] || nextCat.units[0]).id);
  };

  const handleSwap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  return (
    <div className="space-y-6">
      <header className="border-b border-[var(--border-subtle)] pb-4">
        <a
          href="#home"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--secondary)] hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Start
        </a>
        <h1 className="font-display mt-2 text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
          Unit Converter
        </h1>
        <p className="mt-1.5 max-w-[60ch] text-sm text-[var(--text-muted)] sm:text-base">
          Convert everyday length, weight, volume, temperature, time, and data units — and see the
          exact step-by-step math behind every conversion.
        </p>
      </header>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Unit categories">
        {UNIT_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={categoryId === cat.id}
            onClick={() => handleCategoryChange(cat.id)}
            className={`inline-flex min-h-[40px] items-center rounded-lg border px-4 py-2 text-sm font-bold transition-colors ${
              categoryId === cat.id
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text-on-accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <section className="mx-auto max-w-[780px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
        <p className="text-xs font-semibold text-[var(--secondary)]">{category.description}</p>

        <div className="mt-5 grid grid-cols-1 items-end gap-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <div className="space-y-2">
            <label htmlFor="conv-amount" className="block text-xs font-bold text-[var(--text-primary)]">
              From
            </label>
            <input
              id="conv-amount"
              type="number"
              step="any"
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              className="min-h-[46px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 font-mono text-lg font-bold text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
            <select
              aria-label="Convert from unit"
              value={fromId}
              onChange={(e) => setFromId(e.target.value)}
              className="min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {category.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.symbol})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap units"
            className="mx-auto grid h-11 w-11 place-items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <ArrowRightLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="space-y-2">
            <span className="block text-xs font-bold text-[var(--text-primary)]">To</span>
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-[46px] items-center rounded-lg border border-[var(--accent)]/40 bg-[var(--bg-inset)] px-4 font-mono text-lg font-bold text-[var(--accent)] tabular-nums"
            >
              {result ? `${result.formatted} ${toUnit.symbol}` : '—'}
            </div>
            <select
              aria-label="Convert to unit"
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              className="min-h-[42px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {category.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        {result && (
          <div className="mt-6 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-xs font-bold text-[var(--secondary)]">How it works</p>
              <p className="font-mono text-xs text-[var(--text-muted)]">{result.formulaNote}</p>
            </div>
            <ol className="mt-2 space-y-1.5 text-sm text-[var(--text-primary)]">
              {result.steps.map((step, i) => (
                <li key={i} className="font-mono text-xs leading-relaxed sm:text-sm">
                  {i + 1}. {step}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-[var(--text-muted)]">
              Showing {rawInput} {fromUnit.symbol} converted to {toUnit.symbol}.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
