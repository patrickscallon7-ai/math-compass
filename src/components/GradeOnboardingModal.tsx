import { useEffect, useState } from 'react';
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

  useEffect(() => {
    if (!open) return;
    setSelectedGrade(initialGrade || '');
    setAgeInput(initialAge ? String(initialAge) : '');
    setErrorMsg(null);
  }, [initialAge, initialGrade, open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="grade-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[var(--bg-surface-2)] text-[var(--accent)]">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="grade-modal-title"
                className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]"
              >
                Pick your grade & level
              </h2>
              <p className="mt-0.5 text-sm text-[var(--text-muted)]">
                Choose where you are in school so Math Compass highlights the right units first.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close grade setup"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--secondary)]">
              Select grade level
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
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
                    className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--bg-surface-2)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <span className="flex w-full items-center justify-between gap-2 text-sm font-bold text-[var(--text-primary)]">
                      <span>{opt.label}</span>
                      {active && <Check className="h-4 w-4 shrink-0 text-[var(--accent)]" />}
                    </span>
                    <span className="mt-1 text-xs leading-snug text-[var(--text-muted)]">
                      {opt.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="learner-age-input" className="block text-sm font-bold text-[var(--text-primary)]">
              Your age <span className="font-normal text-[var(--text-muted)]">(optional)</span>
            </label>
            <input
              id="learner-age-input"
              type="number"
              min={5}
              max={120}
              inputMode="numeric"
              value={ageInput}
              onChange={(e) => {
                setAgeInput(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="e.g. 13"
              className="mt-1.5 min-h-[42px] w-36 rounded-lg border border-[var(--border-input)] bg-[var(--bg-inset)] px-3 font-mono text-sm text-[var(--text-primary)]"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs font-bold text-[var(--warn)]">
              {errorMsg}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-transparent px-4 py-2 text-xs font-bold text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              Skip for now
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save grade & continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
