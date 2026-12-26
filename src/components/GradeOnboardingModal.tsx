import { useEffect, useRef, useState } from 'react';
import { Check, GraduationCap, X } from 'lucide-react';
import { GRADE_LEVELS, type GradeLevelId } from '../math/gradeLevels';
import { sanitizeAge } from '../math/syncMerge';

interface GradeOnboardingModalProps {
  open: boolean;
  initialGrade: string;
  initialAge: number | null;
  onSave: (gradeLevel: string, age: number | null) => Promise<void>;
  onClose: () => void;
}

export function GradeOnboardingModal({
  open,
  initialGrade,
  initialAge,
  onSave,
  onClose,
}: GradeOnboardingModalProps) {
  const [selectedGrade, setSelectedGrade] = useState<string>(initialGrade || '');
  const [ageInput, setAgeInput] = useState<string>(initialAge ? String(initialAge) : '');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const ageInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setSelectedGrade(initialGrade || '');
    setAgeInput(initialAge ? String(initialAge) : '');
    setErrorMsg(null);
  }, [initialAge, initialGrade, open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, open, saving]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    ageInputRef.current?.blur();

    if (!selectedGrade) {
      setErrorMsg('Please choose your grade or school level.');
      return;
    }

    let parsedAge: number | null = null;
    if (ageInput.trim()) {
      const n = Number(ageInput.trim());
      const clean = sanitizeAge(n);
      if (clean === null) {
        setErrorMsg('Enter an age between 5 and 120, or leave it blank.');
        return;
      }
      parsedAge = clean;
    }

    setSaving(true);
    setErrorMsg(null);
    try {
      await onSave(selectedGrade, parsedAge);
      onClose();
    } catch {
      setErrorMsg('Could not save your grade right now. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-xs sm:items-center sm:p-4 print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="grade-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:rounded-xl"
      >
        {/* Fixed Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--border-hairline)] px-5 pb-3.5 pt-5 sm:px-6 sm:pt-6">
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--bg-surface-2)] text-[var(--accent)] sm:h-10 sm:w-10">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="grade-modal-title"
                className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl"
              >
                Pick your grade &amp; level
              </h2>
              <p className="mt-0.5 text-xs leading-snug text-[var(--text-muted)] sm:text-sm">
                Choose where you are in school so Math Compass highlights the right units first.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close grade setup"
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Middle Content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 sm:py-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--secondary)]">
            Select grade level
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {GRADE_LEVELS.map((opt) => {
              const active = selectedGrade === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSelectedGrade(opt.id as GradeLevelId);
                    setErrorMsg(null);
                  }}
                  aria-pressed={active}
                  className={`flex min-h-[68px] flex-col items-start justify-center rounded-lg border p-2.5 text-left transition-colors sm:p-3 ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--bg-surface-2)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)]'
                  }`}
                >
                  <span className="flex w-full items-center justify-between gap-1.5 text-xs font-bold text-[var(--text-primary)] sm:text-sm">
                    <span className="leading-tight">{opt.label}</span>
                    {active && <Check className="h-4 w-4 shrink-0 text-[var(--accent)]" />}
                  </span>
                  <span className="mt-1 line-clamp-2 text-[11px] leading-snug text-[var(--text-muted)] sm:text-xs">
                    {opt.description}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4">
            <label
              htmlFor="learner-age-input"
              className="block text-sm font-bold text-[var(--text-primary)]"
            >
              Your age <span className="font-normal text-[var(--text-muted)]">(optional)</span>
            </label>
            <input
              ref={ageInputRef}
              id="learner-age-input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              enterKeyHint="done"
              autoComplete="off"
              value={ageInput}
              onChange={(e) => {
                const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 3);
                setAgeInput(digitsOnly);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="e.g. 13"
              className="mt-1.5 min-h-[44px] w-36 rounded-lg border border-[var(--border-input)] bg-[var(--bg-inset)] px-3 font-mono text-base text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 sm:text-sm"
            />
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900"
            >
              {errorMsg}
            </p>
          )}
        </div>

        {/* Always-Visible Pinned Footer */}
        <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:gap-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-transparent px-4 py-2 text-xs font-bold text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
          >
            Skip for now
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)] disabled:opacity-60 sm:flex-none"
          >
            {saving ? 'Saving…' : 'Save grade & continue'}
          </button>
        </div>
      </form>
    </div>
  );
}
