import { useRef, useState } from 'react';
import { Calculator, ChevronDown, ChevronUp, CornerDownLeft, Delete } from 'lucide-react';
import { evaluateMathExpression, type AngleMode } from '../math/calculator';

interface BuiltInCalculatorProps {
  onUseResult?: (formatted: string) => void;
  defaultOpen?: boolean;
}

interface HistoryEntry {
  expr: string;
  result: string;
}

export function BuiltInCalculator({
  onUseResult,
  defaultOpen = true,
}: BuiltInCalculatorProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [expr, setExpr] = useState('');
  const exprRef = useRef('');
  const [angleMode, setAngleMode] = useState<AngleMode>('deg');
  const [lastResult, setLastResult] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const setExpression = (next: string) => {
    exprRef.current = next;
    setExpr(next);
  };

  const append = (token: string) => {
    setErrorMsg(null);
    setExpression(exprRef.current + token);
  };

  const handleBackspace = () => {
    setErrorMsg(null);
    setExpression(exprRef.current.slice(0, -1));
  };

  const handleClear = () => {
    setExpression('');
    setLastResult(null);
    setErrorMsg(null);
  };

  const handleEvaluate = () => {
    const current = exprRef.current.trim();
    if (!current) return;
    const outcome = evaluateMathExpression(current, angleMode);
    if (!outcome.ok) {
      setErrorMsg(outcome.error);
      return;
    }
    setErrorMsg(null);
    setLastResult(outcome.formatted);
    setHistory((prev) => [{ expr: current, result: outcome.formatted }, ...prev].slice(0, 3));
  };

  const scientificKeys: Array<{ label: string; token: string; aria: string }> = [
    { label: '√', token: 'sqrt(', aria: 'Square root' },
    { label: 'x²', token: '^2', aria: 'Square' },
    { label: '^', token: '^', aria: 'Power' },
    { label: 'π', token: 'π', aria: 'Pi' },
    { label: 'sin', token: 'sin(', aria: 'Sine' },
    { label: 'cos', token: 'cos(', aria: 'Cosine' },
    { label: 'tan', token: 'tan(', aria: 'Tangent' },
    { label: 'log', token: 'log(', aria: 'Base 10 logarithm' },
  ];

  const mainKeys: Array<{
    label: string;
    token: string;
    aria: string;
    emphasis?: boolean;
  }> = [
    { label: '7', token: '7', aria: '7' },
    { label: '8', token: '8', aria: '8' },
    { label: '9', token: '9', aria: '9' },
    { label: '÷', token: '÷', aria: 'Divide', emphasis: true },
    { label: '4', token: '4', aria: '4' },
    { label: '5', token: '5', aria: '5' },
    { label: '6', token: '6', aria: '6' },
    { label: '×', token: '×', aria: 'Multiply', emphasis: true },
    { label: '1', token: '1', aria: '1' },
    { label: '2', token: '2', aria: '2' },
    { label: '3', token: '3', aria: '3' },
    { label: '−', token: '-', aria: 'Minus', emphasis: true },
    { label: '0', token: '0', aria: '0' },
    { label: '.', token: '.', aria: 'Decimal point' },
    { label: '(', token: '(', aria: 'Open parenthesis' },
    { label: ')', token: ')', aria: 'Close parenthesis' },
  ];

  return (
    <section
      aria-label="Built-in calculator"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]"
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="flex flex-1 items-center justify-between gap-2 text-left"
        >
          <span className="inline-flex items-center gap-2">
            <Calculator className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span className="font-display text-base font-bold text-[var(--text-primary)]">
              Built-in calculator
            </span>
          </span>
          {open ? (
            <ChevronUp className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
          )}
        </button>

        {open && (
          <button
            type="button"
            onClick={() => setAngleMode((prev) => (prev === 'deg' ? 'rad' : 'deg'))}
            aria-label={`Angle mode ${angleMode.toUpperCase()}, click to switch`}
            className="ml-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2 py-1 font-mono text-[11px] font-bold text-[var(--secondary)] hover:border-[var(--accent)]"
          >
            {angleMode.toUpperCase()}
          </button>
        )}
      </div>

      {open && (
        <div className="mt-3 border-t border-[var(--border-hairline)] pt-3">
          {/* Display & Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleEvaluate();
            }}
          >
            <label htmlFor="lesson-calc-input" className="sr-only">
              Calculator expression
            </label>
            <div className="rounded-lg border border-[var(--border-input)] bg-[var(--bg-inset)] px-3 py-2">
              <input
                id="lesson-calc-input"
                type="text"
                value={expr}
                onChange={(e) => {
                  setExpression(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Type 3*(4+5) or use keys"
                autoComplete="off"
                className="w-full bg-transparent font-mono text-sm font-semibold text-[var(--text-primary)] tabular-nums placeholder:text-[var(--text-placeholder)] focus:outline-none"
              />
              <div className="mt-1 flex min-h-[24px] items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-1">
                {errorMsg ? (
                  <span className="text-xs font-semibold text-[var(--warn)]" role="status">
                    {errorMsg}
                  </span>
                ) : lastResult !== null ? (
                  <span
                    className="font-mono text-base font-bold text-[var(--accent)] tabular-nums"
                    data-testid="calc-result"
                  >
                    = {lastResult}
                  </span>
                ) : (
                  <span className="font-mono text-xs text-[var(--text-muted)]">Ready</span>
                )}

                {lastResult !== null && onUseResult && !errorMsg && (
                  <button
                    type="button"
                    onClick={() => onUseResult(lastResult)}
                    className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-surface-2)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--text-on-accent)] whitespace-nowrap"
                  >
                    <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
                    <span>Use in answer</span>
                  </button>
                )}
              </div>
            </div>
          </form>

          {/* Scientific Row */}
          <div className="mt-2.5 grid grid-cols-4 gap-1.5">
            {scientificKeys.map((k) => (
              <button
                key={k.label}
                type="button"
                aria-label={k.aria}
                onClick={() => append(k.token)}
                className="min-h-[34px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-inset)] font-mono text-xs font-bold text-[var(--secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {k.label}
              </button>
            ))}
          </div>

          {/* Numeric & Operator Keypad */}
          <div className="mt-1.5 grid grid-cols-4 gap-1.5">
            {mainKeys.map((k) => (
              <button
                key={k.label}
                type="button"
                aria-label={k.aria}
                onClick={() => append(k.token)}
                className={`min-h-[38px] rounded-md border font-mono text-sm font-bold transition-colors ${
                  k.emphasis
                    ? 'border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--accent)] hover:border-[var(--accent)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-inset)]'
                }`}
              >
                {k.label}
              </button>
            ))}

            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear calculator"
              className="min-h-[38px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] font-sans text-xs font-bold text-[var(--warn)] hover:border-[var(--warn)]"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Backspace"
              className="flex min-h-[38px] items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              <Delete className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Plus"
              onClick={() => append('+')}
              className="min-h-[38px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] font-mono text-sm font-bold text-[var(--accent)] hover:border-[var(--accent)]"
            >
              +
            </button>
            <button
              type="button"
              onClick={handleEvaluate}
              aria-label="Equals"
              className="min-h-[38px] rounded-md bg-[var(--accent)] font-mono text-base font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]"
            >
              =
            </button>
          </div>

          {history.length > 0 && (
            <ul
              aria-label="Recent calculations"
              className="mt-2.5 space-y-1 border-t border-[var(--border-hairline)] pt-2"
            >
              {history.map((item, idx) => (
                <li key={idx} className="flex items-center justify-between gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setExpression(item.expr);
                      setLastResult(item.result);
                      setErrorMsg(null);
                    }}
                    className="truncate font-mono text-[var(--text-muted)] hover:text-[var(--accent)]"
                  >
                    {item.expr}
                  </button>
                  <span className="font-mono shrink-0 font-bold text-[var(--text-primary)] tabular-nums">
                    = {item.result}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
