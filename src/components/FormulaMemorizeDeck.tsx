import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  HelpCircle,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import { TRACKS } from '../math/curriculum';
import {
  computeDeckProgress,
  filterDeckFormulas,
  loadMemorizedMap,
  saveMemorizedMap,
  shuffleFormulas,
  type DeckFilter,
  type MemorizedMap,
} from '../math/memorize';
import type { MathFormula } from '../math/types';

interface FormulaMemorizeDeckProps {
  formulas: MathFormula[];
  onResetFilters?: () => void;
  memorizedMap?: MemorizedMap;
  onChangeMemorized?: (nextMap: MemorizedMap) => void;
}

export function FormulaMemorizeDeck({
  formulas,
  onResetFilters,
  memorizedMap: controlledMap,
  onChangeMemorized,
}: FormulaMemorizeDeckProps) {
  const [localMap, setLocalMap] = useState<MemorizedMap>(() => loadMemorizedMap());
  const memorizedMap = controlledMap ?? localMap;
  const [filter, setFilter] = useState<DeckFilter>('all');
  const [orderedFormulas, setOrderedFormulas] = useState<MathFormula[]>(formulas);
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // Sync incoming formula list (when category or search query changes)
  useEffect(() => {
    setOrderedFormulas(formulas);
    setCardIndex(0);
    setRevealed(false);
    setShowHint(false);
  }, [formulas]);

  const progress = useMemo(
    () => computeDeckProgress(formulas, memorizedMap),
    [formulas, memorizedMap]
  );

  const deck = useMemo(
    () => filterDeckFormulas(orderedFormulas, memorizedMap, filter),
    [orderedFormulas, memorizedMap, filter]
  );

  const safeIndex = deck.length > 0 ? Math.min(cardIndex, deck.length - 1) : 0;
  const activeCard = deck[safeIndex];

  const updateMemorized = (nextMap: MemorizedMap) => {
    if (onChangeMemorized) {
      onChangeMemorized(nextMap);
    } else {
      setLocalMap(nextMap);
      saveMemorizedMap(nextMap);
    }
  };

  const handleMarkKnown = () => {
    if (!activeCard) return;
    const nextMap = { ...memorizedMap, [activeCard.id]: true };
    updateMemorized(nextMap);
    setRevealed(false);
    setShowHint(false);
    if (filter === 'review') {
      // Next review card slides into the same index unless we were at the end
      const nextDeckLen = deck.length - 1;
      setCardIndex((prev) => (nextDeckLen <= 0 ? 0 : prev >= nextDeckLen ? 0 : prev));
    } else {
      setCardIndex((prev) => (deck.length > 0 ? (prev + 1) % deck.length : 0));
    }
  };

  const handleStillLearning = () => {
    if (!activeCard) return;
    if (memorizedMap[activeCard.id]) {
      const nextMap = { ...memorizedMap };
      delete nextMap[activeCard.id];
      updateMemorized(nextMap);
    }
    setRevealed(false);
    setShowHint(false);
    setCardIndex((prev) => (deck.length > 0 ? (prev + 1) % deck.length : 0));
  };

  const handlePrev = () => {
    if (deck.length <= 1) return;
    setRevealed(false);
    setShowHint(false);
    setCardIndex((prev) => (prev - 1 + deck.length) % deck.length);
  };

  const handleNext = () => {
    if (deck.length <= 1) return;
    setRevealed(false);
    setShowHint(false);
    setCardIndex((prev) => (prev + 1) % deck.length);
  };

  const handleShuffle = () => {
    setOrderedFormulas((prev) => shuffleFormulas(prev));
    setCardIndex(0);
    setRevealed(false);
    setShowHint(false);
  };

  const handleResetProgress = () => {
    const nextMap = { ...memorizedMap };
    for (const f of formulas) {
      delete nextMap[f.id];
    }
    updateMemorized(nextMap);
    setFilter('all');
    setCardIndex(0);
    setRevealed(false);
    setShowHint(false);
  };

  if (formulas.length === 0) {
    return (
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center shadow-[var(--shadow-card)]">
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
          No formulas in this selection
        </h2>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          Clear your search or choose another category from the binder.
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            Show all formulas
          </button>
        )}
      </section>
    );
  }

  const pctKnown =
    progress.totalCount > 0 ? Math.round((100 * progress.knownCount) / progress.totalCount) : 0;

  return (
    <div className="space-y-5">
      {/* Mastery Meter & Deck Toolbar */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-baseline gap-5">
            <div>
              <span className="text-xs font-semibold text-[var(--text-muted)]">Known</span>
              <p
                className="font-mono text-xl font-bold text-[var(--secondary)] tabular-nums"
                data-testid="memorize-known-count"
              >
                {progress.knownCount} / {progress.totalCount}
              </p>
            </div>
            <div>
              <span className="text-xs font-semibold text-[var(--text-muted)]">Remaining</span>
              <p
                className="font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums"
                data-testid="memorize-remaining-count"
              >
                {progress.remainingCount}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Flashcard deck filter"
              className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-0.5"
            >
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setCardIndex(0);
                  setRevealed(false);
                  setShowHint(false);
                }}
                aria-pressed={filter === 'all'}
                className={`min-h-[36px] rounded-md px-3 text-xs font-bold whitespace-nowrap ${
                  filter === 'all'
                    ? 'bg-[var(--bg-surface)] text-[var(--accent)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                All cards ({formulas.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilter('review');
                  setCardIndex(0);
                  setRevealed(false);
                  setShowHint(false);
                }}
                aria-pressed={filter === 'review'}
                className={`min-h-[36px] rounded-md px-3 text-xs font-bold whitespace-nowrap ${
                  filter === 'review'
                    ? 'bg-[var(--bg-surface)] text-[var(--accent)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Needs review ({progress.remainingCount})
              </button>
            </div>

            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap"
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Shuffle</span>
            </button>

            <button
              type="button"
              onClick={handleResetProgress}
              disabled={progress.knownCount === 0}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--warn)] hover:text-[var(--warn)] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--progress-track)]"
        >
          <div
            className="h-full bg-[var(--secondary)] transition-[width] duration-200"
            style={{ width: `${pctKnown}%` }}
          />
        </div>
      </section>

      {/* Active Flashcard or Review-Complete Summary */}
      {!activeCard ? (
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center shadow-[var(--shadow-card)]">
          <p className="font-mono text-xs font-bold text-[var(--secondary)]">100% KNOWN</p>
          <h2 className="font-display mt-1 text-2xl font-bold text-[var(--text-primary)]">
            Every formula in this deck is marked known.
          </h2>
          <p className="mx-auto mt-2 max-w-[46ch] text-sm text-[var(--text-muted)]">
            Switch back to all cards for a fresh shuffle or reset this set whenever you want to
            drill them again.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setCardIndex(0);
                setRevealed(false);
              }}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]"
            >
              Review all cards
            </button>
            <button
              type="button"
              onClick={handleResetProgress}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              Reset deck mastery
            </button>
          </div>
        </section>
      ) : (
        <section
          aria-label="Formula flashcard"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8"
        >
          {/* Card Meta Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[var(--secondary)]">
                {TRACKS[activeCard.trackId].name}
              </span>
              <span aria-hidden="true" className="text-[var(--text-muted)]">
                ·
              </span>
              <span className="font-mono font-bold text-[var(--text-muted)] tabular-nums">
                Card {safeIndex + 1} of {deck.length}
              </span>
            </div>

            <span
              className={`font-mono text-xs font-bold ${
                memorizedMap[activeCard.id]
                  ? 'text-[var(--secondary)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {memorizedMap[activeCard.id] ? '✓ Known' : 'Needs review'}
            </span>
          </div>

          {/* Prompt Side */}
          <div className="pt-6">
            <p className="font-mono text-xs font-semibold text-[var(--text-muted)]">
              RECALL EQUATION FOR
            </p>
            <h2 className="font-display mt-1 text-balance text-2xl font-bold tracking-[-0.015em] text-[var(--text-primary)] sm:text-3xl">
              {activeCard.name}
            </h2>
            <p className="mt-2.5 max-w-[58ch] text-base leading-relaxed text-[var(--text-muted)]">
              {activeCard.whenToUse}
            </p>

            {/* Optional Variable Clue before Reveal */}
            {!revealed && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--secondary)] hover:underline"
                >
                  <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{showHint ? 'Hide variable clue' : 'Show variable clue'}</span>
                </button>
                {showHint && (
                  <p className="mt-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
                    <span className="font-semibold text-[var(--text-muted)]">Variables: </span>
                    {activeCard.variables}
                  </p>
                )}
              </div>
            )}

            {/* Answer / Equation Zone */}
            {!revealed ? (
              <div className="mt-6 rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-inset)] p-6 text-center">
                <p className="text-sm text-[var(--text-muted)]">
                  Picture or write the formula first, then check your recall.
                </p>
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>Reveal formula</span>
                </button>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                <div
                  data-testid="flashcard-expression"
                  className="overflow-x-auto rounded-lg border border-[var(--accent)]/40 bg-[var(--bg-inset)] px-5 py-4 font-mono text-lg font-bold text-[var(--accent)] tabular-nums sm:text-xl"
                >
                  {activeCard.expression}
                </div>

                <div className="grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] pt-4 text-xs sm:grid-cols-2">
                  <div>
                    <span className="font-semibold text-[var(--text-muted)]">Variables: </span>
                    <span className="text-[var(--text-primary)]">{activeCard.variables}</span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-mono text-[var(--secondary)]">
                      Ex: {activeCard.example}
                    </span>
                    <a
                      href={`#lesson-${activeCard.lessonId}`}
                      className="font-bold text-[var(--accent)] underline-offset-4 hover:underline whitespace-nowrap"
                    >
                      Practice skill →
                    </a>
                  </div>
                </div>

                {/* Mastery Judgment Controls */}
                <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border-hairline)] pt-4">
                  <button
                    type="button"
                    onClick={handleStillLearning}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--warn)] whitespace-nowrap"
                  >
                    Still learning
                  </button>
                  <button
                    type="button"
                    onClick={handleMarkKnown}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--secondary)] px-4 py-2 text-sm font-bold text-[var(--text-on-accent)] hover:opacity-95 whitespace-nowrap"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Got it</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Card Deck Stepper */}
          <div className="mt-6 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              onClick={handlePrev}
              disabled={deck.length <= 1}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={deck.length <= 1}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Next card</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
