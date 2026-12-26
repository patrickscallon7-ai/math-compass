import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Compass, Layers, Search, Sigma, X } from 'lucide-react';
import { searchApp, type SearchItemKind } from '../math/search';

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
}

function KindBadge({ kind }: { kind: SearchItemKind }) {
  if (kind === 'lesson') {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--secondary)]">
        <BookOpen className="h-3 w-3" aria-hidden="true" />
        Lesson
      </span>
    );
  }
  if (kind === 'formula') {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--accent)]">
        <Sigma className="h-3 w-3" aria-hidden="true" />
        Formula
      </span>
    );
  }
  if (kind === 'unit') {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--text-muted)]">
        <Layers className="h-3 w-3" aria-hidden="true" />
        Unit
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--accent)]">
      <Compass className="h-3 w-3" aria-hidden="true" />
      Tool
    </span>
  );
}

export function QuickSearchModal({ open, onClose }: QuickSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchApp(query, 14), [query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const navigateTo = (href: string) => {
    window.location.hash = href;
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search Math Compass"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#142033]/55 px-4 pt-[10vh] backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[620px] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-[var(--secondary)]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((prev) =>
                  results.length ? (prev - 1 + results.length) % results.length : 0
                );
              } else if (e.key === 'Enter' && results[activeIndex]) {
                e.preventDefault();
                navigateTo(results[activeIndex].href);
              }
            }}
            placeholder="Search lessons, formulas, units, or tools…"
            aria-label="Search lessons, formulas, units, or tools"
            className="w-full bg-transparent text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none sm:text-base"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-[var(--text-muted)]">
              No matches for “{query}”. Try words like “fractions”, “slope”, “quadratic”, or
              “converter”.
            </p>
          ) : (
            <ul role="listbox" aria-label="Search results" className="space-y-0.5">
              {results.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => navigateTo(item.href)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'bg-[var(--bg-inset)] text-[var(--text-primary)]'
                          : 'hover:bg-[var(--bg-inset)]/60'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-[var(--text-muted)]">{item.subtitle}</p>
                      </div>
                      <div className="shrink-0">
                        <KindBadge kind={item.kind} />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-hairline)] bg-[var(--bg-inset)] px-4 py-2 text-[11px] text-[var(--text-muted)]">
          <span>{query.trim() ? `${results.length} matches` : 'Popular study tools'}</span>
          <span className="font-mono">↑↓ move · Enter open · Esc close</span>
        </div>
      </div>
    </div>
  );
}
