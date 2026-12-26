import { useEffect, useRef } from 'react';

interface AnswerInputFormProps {
  inputId: string;
  value: string;
  onChange: (next: string) => void;
  onSubmit: () => void;
  submitLabel: string;
  secondaryActions?: React.ReactNode;
  errorMessage?: string | null;
  disabled?: boolean;
  autoFocus?: boolean;
  helperText?: string;
}

export function AnswerInputForm({
  inputId,
  value,
  onChange,
  onSubmit,
  submitLabel,
  secondaryActions,
  errorMessage,
  disabled = false,
  autoFocus = false,
  helperText = 'Enter a number or a fraction like 3/4.',
}: AnswerInputFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus && !disabled) {
      inputRef.current?.focus();
    }
  }, [autoFocus, disabled, inputId]);

  const insertChar = (ch: string) => {
    if (disabled) return;
    const el = inputRef.current;
    if (!el) {
      onChange(value + ch);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + ch + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + ch.length, start + ch.length);
    });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!disabled) onSubmit();
      }}
      className="mt-4"
    >
      <label htmlFor={inputId} className="block text-sm font-bold text-[var(--text-primary)]">
        Your answer
      </label>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          id={inputId}
          name="answer"
          type="text"
          inputMode="text"
          autoComplete="off"
          maxLength={48}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={`${inputId}-help`}
          className="min-h-[46px] w-full max-w-[22rem] rounded-lg border border-[var(--border-input)] bg-[var(--bg-inset)] px-3.5 py-2.5 font-mono text-base text-[var(--text-primary)] tabular-nums placeholder:text-[var(--text-placeholder)] disabled:cursor-not-allowed disabled:opacity-60"
          placeholder="e.g. 12 or 3/4"
        />

        {!disabled && (
          <div className="flex items-center gap-1.5" role="group" aria-label="Math symbol helpers">
            <button
              type="button"
              onClick={() => insertChar('-')}
              aria-label="Insert minus sign"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] font-mono text-base font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => insertChar('/')}
              aria-label="Insert fraction slash"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] font-mono text-base font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
            >
              /
            </button>
            <button
              type="button"
              onClick={() => insertChar('.')}
              aria-label="Insert decimal point"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] font-mono text-base font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
            >
              .
            </button>
          </div>
        )}
      </div>

      <p id={`${inputId}-help`} className="mt-2 text-xs text-[var(--text-muted)]">
        {helperText}
      </p>

      {errorMessage && (
        <p
          role="status"
          className="mt-3 rounded-lg border border-[var(--warn)]/50 bg-[var(--bg-inset)] px-3.5 py-2.5 text-sm font-semibold text-[var(--warn)]"
        >
          {errorMessage}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="submit"
          disabled={disabled}
          className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          {submitLabel}
        </button>
        {secondaryActions}
      </div>
    </form>
  );
}
