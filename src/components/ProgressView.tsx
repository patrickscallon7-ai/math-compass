import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Cloud,
  Download,
  GraduationCap,
  LogIn,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Target,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { CloudSyncStatus } from '../hooks/useCloudSync';
import { getCertificates } from '../math/certificates';
import { LESSONS, MATH_UNITS } from '../math/curriculum';
import { calculateStreakDays, countOrganizedSkills, type MathCompassExtras } from '../math/extras';
import { getGradeLevelOption, isCreatorAccount } from '../math/gradeLevels';
import type { MemorizedMap } from '../math/memorize';
import {
  buildFullBackup,
  getWeeklyProgress,
  parseFullBackup,
  WEEKLY_GOAL_OPTIONS,
  type MathCompassToolkit,
} from '../math/toolkit';
import type { MathCompassState } from '../math/types';
import { isLessonCompleted, LESSON_MASTERY_TARGET, nextRecommendedSkill } from '../math/utils';

interface ProgressViewProps {
  state: MathCompassState;
  extras?: MathCompassExtras;
  toolkit?: MathCompassToolkit;
  memorizedMap?: MemorizedMap;
  onResetProgress: () => void;
  onUpdateWeeklyGoal?: (goal: number) => void;
  onImportBackup?: (payload: {
    state: MathCompassState;
    extras?: MathCompassExtras;
    memorized?: MemorizedMap;
    toolkit?: MathCompassToolkit;
  }) => void;
  syncStatus?: CloudSyncStatus;
  gradeLevel?: string;
  age?: number | null;
  onOpenGradeModal?: () => void;
}

export function ProgressView({
  state,
  extras,
  toolkit,
  memorizedMap,
  onResetProgress,
  onUpdateWeeklyGoal,
  onImportBackup,
  syncStatus,
  gradeLevel,
  age,
  onOpenGradeModal,
}: ProgressViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user, authReady, signingIn, authError, signInWithGoogle, signOutUser } = useAuth();
  const weekly = toolkit ? getWeeklyProgress(toolkit) : null;
  const mistakeCount = state.mistakes?.length || 0;
  const gradeOption = getGradeLevelOption(gradeLevel);
  const isCreator = isCreatorAccount(user);
  const earnedCertificates = extras
    ? getCertificates(state, extras).filter((c) => c.unlocked).length
    : 0;
  const totalCertificates = extras ? getCertificates(state, extras).length : 15;
  const warmupStreak = extras ? calculateStreakDays(extras.warmup.completedDates) : 0;
  const savedSkillsCount = extras ? countOrganizedSkills(extras) : 0;

  const diagnosticResults = state.diagnostic?.results || [];
  const statValues = Object.values(state.stats);
  const totalTried = statValues.reduce((sum, s) => sum + s.try, 0);
  const totalRight = statValues.reduce((sum, s) => sum + s.right, 0);
  const recommendedId = nextRecommendedSkill(state, LESSONS.length);
  const unitsMastered = Object.entries(state.course).filter(
    ([key, v]) => key.startsWith('unit-') && v.best >= 16
  ).length;

  const handleExport = () => {
    const payload =
      extras && toolkit
        ? buildFullBackup(state, extras, memorizedMap || {}, toolkit)
        : state;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `math-compass-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onImportBackup) return;
    try {
      const text = await file.text();
      const parsed = parseFullBackup(text);
      if (!parsed.ok) {
        setImportFeedback({ ok: false, text: parsed.error });
        return;
      }
      onImportBackup({
        state: parsed.state,
        extras: parsed.extras,
        memorized: parsed.memorized,
        toolkit: parsed.toolkit,
      });
      setImportFeedback({ ok: true, text: 'Backup restored on this device.' });
    } catch {
      setImportFeedback({ ok: false, text: 'Could not read that file.' });
    }
  };

  return (
    <div className="space-y-6">
      <header className="border-b border-[var(--border-subtle)] pb-4">
        <p className="text-sm font-semibold text-[var(--secondary)]">Your learning map</p>
        <h1 className="font-display mt-1 text-balance text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
          What to practice next.
        </h1>
        <p className="mt-1.5 max-w-[58ch] text-sm text-[var(--text-muted)] sm:text-base">
          A missed question is a starting point, not a grade. Get {LESSON_MASTERY_TARGET} practice
          questions right—or score 8/10 on the test—to finish each lesson.
        </p>
      </header>

      {/* Connected 4-Column Architectural KPI Sheet */}
      <section
        aria-label="Progress summary"
        className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] md:grid-cols-2 md:divide-y-0 lg:grid-cols-4 lg:divide-x"
      >
        <div className="flex flex-col justify-between p-5">
          <div>
            <p className="font-mono text-xs font-semibold text-[var(--secondary)]">Checkup</p>
            <p className="font-mono mt-1 text-2xl font-bold text-[var(--text-primary)] tabular-nums">
              {diagnosticResults.length
                ? `${diagnosticResults.filter((x) => x.ok).length}/${diagnosticResults.length}`
                : '—'}
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {diagnosticResults.length
                ? 'Sampled skills answered right'
                : 'Take the checkup to find gaps'}
            </p>
          </div>
          <a
            href="#check"
            className="mt-4 inline-flex text-xs font-bold text-[var(--accent)] underline-offset-4 hover:underline"
          >
            {diagnosticResults.length ? 'Retake checkup →' : 'Take checkup →'}
          </a>
        </div>

        <div className="flex flex-col justify-between p-5 md:border-l md:border-[var(--border-hairline)] lg:border-l-0">
          <div>
            <p className="font-mono text-xs font-semibold text-[var(--secondary)]">Practice</p>
            <p className="font-mono mt-1 text-2xl font-bold text-[var(--text-primary)] tabular-nums">
              {totalTried ? `${totalRight}/${totalTried}` : '0'}
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {totalTried ? 'Questions checked right' : 'No practice answers checked yet'}
            </p>
          </div>
          <a
            href="#learn"
            className="mt-4 inline-flex text-xs font-bold text-[var(--accent)] underline-offset-4 hover:underline"
          >
            Browse lessons →
          </a>
        </div>

        <div className="flex flex-col justify-between p-5 md:border-t md:border-[var(--border-hairline)] lg:border-t-0">
          <div>
            <p className="font-mono text-xs font-semibold text-[var(--secondary)]">Recommended</p>
            <p className="font-display mt-1 text-lg font-bold leading-snug text-[var(--text-primary)]">
              {recommendedId !== null ? LESSONS[recommendedId].title : 'Open choice'}
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {recommendedId !== null
                ? 'Next skill flagged for review'
                : 'No gaps flagged yet'}
            </p>
          </div>
          <a
            href={recommendedId !== null ? `#lesson-${recommendedId}` : '#learn'}
            className="mt-4 inline-flex text-xs font-bold text-[var(--accent)] underline-offset-4 hover:underline"
          >
            {recommendedId !== null ? 'Open lesson →' : 'Open lesson map →'}
          </a>
        </div>

        <div className="flex flex-col justify-between p-5 md:border-l md:border-t md:border-[var(--border-hairline)] lg:border-l-0 lg:border-t-0">
          <div>
            <p className="font-mono text-xs font-semibold text-[var(--secondary)]">Unit mastery</p>
            <p className="font-mono mt-1 text-2xl font-bold text-[var(--text-primary)] tabular-nums">
              {unitsMastered}/{MATH_UNITS.length}
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Units scoring 16/20 or higher
            </p>
          </div>
          <a
            href="#units"
            className="mt-4 inline-flex text-xs font-bold text-[var(--accent)] underline-offset-4 hover:underline"
          >
            View unit tests →
          </a>
        </div>
      </section>

      {/* Weekly Study Goal & 7-day Activity Strip */}
      {weekly && (
        <section
          aria-label="Weekly study goal"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Target className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  Weekly study goal
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {weekly.goalReached
                    ? `Goal met! ${weekly.completed} questions practiced this week.`
                    : `${weekly.completed} of ${weekly.goal} questions practiced in the last 7 days · ${weekly.totalFocusMinutes} focus min total`}
                </p>
              </div>
            </div>

            {onUpdateWeeklyGoal && (
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Choose weekly question goal">
                {WEEKLY_GOAL_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => onUpdateWeeklyGoal(opt)}
                    className={`inline-flex h-8 min-w-[38px] items-center justify-center rounded-md border px-2 font-mono text-xs font-bold tabular-nums transition-colors ${
                      weekly.goal === opt
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text-on-accent)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          <progress
            value={weekly.pct}
            max={100}
            aria-label="Weekly practice goal progress"
            className="mt-4 h-2 w-full overflow-hidden rounded-full accent-[var(--secondary)] [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-[var(--bg-inset)] [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[var(--secondary)] [&::-moz-progress-bar]:bg-[var(--secondary)]"
          />

          <div className="mt-4 grid grid-cols-7 gap-2 text-center">
            {weekly.days.map((day) => (
              <div
                key={day.dateKey}
                className={`rounded-lg border px-1 py-2 ${
                  day.count > 0
                    ? 'border-[var(--secondary)]/50 bg-[var(--secondary)]/10'
                    : day.isToday
                      ? 'border-[var(--accent)]/50 bg-[var(--bg-inset)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-inset)]/60'
                }`}
              >
                <span className="block text-[11px] font-semibold text-[var(--text-muted)]">
                  {day.label}
                </span>
                <span
                  className={`font-mono mt-0.5 block text-sm font-bold tabular-nums ${
                    day.count > 0 ? 'text-[var(--secondary)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {day.count}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Lower Two-Column Split: Checkup Ledger + Device Storage */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_340px]">
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Checkup by skill
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {diagnosticResults.length > 0
              ? 'Only the 15 sampled skills appear below. Click any skill to review or practice it.'
              : 'Complete a checkup to record a snapshot of your starting skills here.'}
          </p>

          {diagnosticResults.length > 0 ? (
            <ul className="mt-4 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
              {diagnosticResults.map(({ id, ok, skipped }) => {
                const isMastered = isLessonCompleted(state, id);
                const statusLabel = isMastered
                  ? 'Lesson complete'
                  : ok
                    ? 'Correct on checkup'
                    : skipped
                      ? 'Skipped'
                      : 'Review';

                return (
                  <li key={id} className="flex items-center justify-between gap-4 py-3">
                    <a
                      href={`#lesson-${id}`}
                      className="text-sm font-bold text-[var(--text-primary)] underline-offset-4 hover:text-[var(--accent)] hover:underline"
                    >
                      {LESSONS[id].title}
                    </a>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
                        isMastered || ok ? 'text-[var(--secondary)]' : 'text-[var(--warn)]'
                      }`}
                    >
                      {isMastered || ok ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{statusLabel}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="mt-5">
              <a
                href="#check"
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
              >
                Start 15-question checkup
              </a>
            </div>
          )}
        </section>

        <div className="space-y-5">
          {mistakeCount > 0 && (
            <aside className="rounded-xl border border-[var(--warn)]/40 bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
              <p className="font-mono text-xs font-semibold text-[var(--warn)] tabular-nums">
                {mistakeCount} {mistakeCount === 1 ? 'question' : 'questions'} to review
              </p>
              <h2 className="font-display mt-1 text-lg font-bold text-[var(--text-primary)]">
                Fix my mistakes
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Re-try the exact questions you missed until they clear from your queue.
              </p>
              <a
                href="#mistakes"
                className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]"
              >
                Start mistake review ({mistakeCount})
              </a>
            </aside>
          )}

          <aside className="rounded-xl border border-[var(--accent)]/40 bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Certificates & study tools
              </h2>
            </div>
            <ul className="mt-3 space-y-1.5 text-xs text-[var(--text-muted)]">
              <li className="flex justify-between">
                <span>Daily warm-up streak</span>
                <span className="font-mono font-bold text-[var(--text-primary)] tabular-nums">
                  {warmupStreak} {warmupStreak === 1 ? 'day' : 'days'}
                </span>
              </li>
              <li className="flex justify-between">
                <span>Practice sprints finished</span>
                <span className="font-mono font-bold text-[var(--text-primary)] tabular-nums">
                  {extras?.sprints.length || 0}
                </span>
              </li>
              <li className="flex justify-between">
                <span>Bookmarked / noted skills</span>
                <span className="font-mono font-bold text-[var(--text-primary)] tabular-nums">
                  {savedSkillsCount}
                </span>
              </li>
            </ul>
            <a
              href="#certificates"
              className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]"
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>
                Certificates ({earnedCertificates}/{totalCertificates})
              </span>
            </a>
          </aside>

          <aside className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Account & cloud sync
            </h2>
            {!authReady ? (
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">Checking sign-in status…</p>
            ) : user ? (
              <div className="mt-3 space-y-3">
                <div className="flex items-center gap-3">
                  {user.photoURL && (
                    <img
                      src={user.photoURL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-9 w-9 rounded-full border border-[var(--border-hairline)] object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                      {user.displayName || 'Signed in'}
                    </p>
                    {user.email && (
                      <p className="truncate text-xs text-[var(--text-muted)]">{user.email}</p>
                    )}
                  </div>
                </div>
                {(gradeOption || age) && (
                  <p className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)]">
                    <span className="font-bold">
                      {gradeOption ? gradeOption.label : 'Grade not set'}
                    </span>
                    {age ? <span className="text-[var(--text-muted)]"> · Age {age}</span> : null}
                  </p>
                )}
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--secondary)]">
                  <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {syncStatus === 'syncing'
                      ? 'Syncing progress to your account…'
                      : syncStatus === 'error'
                        ? 'Cloud sync paused; saved locally'
                        : 'Synced across your devices'}
                  </span>
                </p>
                {onOpenGradeModal && (
                  <button
                    type="button"
                    onClick={onOpenGradeModal}
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
                  >
                    <GraduationCap className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>{gradeOption ? 'Update grade & age' : 'Pick your grade & age'}</span>
                  </button>
                )}
                {isCreator && (
                  <a
                    href="#creator"
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[var(--secondary)]/50 bg-[var(--bg-inset)] px-4 py-2 text-xs font-bold text-[var(--secondary)] transition-colors hover:border-[var(--secondary)]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Creator insights (Patrick only)</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--warn)] hover:text-[var(--warn)]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            ) : (
              <div className="mt-1.5">
                <p className="text-sm text-[var(--text-muted)]">
                  Sign in with Google to save your completed lessons, unit scores, and memorized
                  formulas across devices.
                </p>
                {authError && (
                  <p className="mt-2 text-xs font-semibold text-[var(--warn)]" role="status">
                    {authError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  disabled={signingIn}
                  className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>{signingIn ? 'Signing in…' : 'Sign in with Google'}</span>
                </button>
              </div>
            )}
          </aside>

          <aside className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Device storage
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Export a JSON backup or reset your scores to start fresh.
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] whitespace-nowrap"
              >
                <Download className="h-4 w-4 text-[var(--secondary)]" aria-hidden="true" />
                <span>Export full backup JSON</span>
              </button>

              {onImportBackup && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={(e) => void handleImportFile(e)}
                    className="hidden"
                    aria-label="Import backup JSON file"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] whitespace-nowrap"
                  >
                    <Upload className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Import backup JSON</span>
                  </button>
                </>
              )}

              {importFeedback && (
                <p
                  role="status"
                  className={`text-xs font-semibold ${
                    importFeedback.ok ? 'text-[var(--secondary)]' : 'text-[var(--warn)]'
                  }`}
                >
                  {importFeedback.text}
                </p>
              )}

              {!confirmingReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-transparent px-4 py-2 text-sm font-bold text-[var(--warn)] transition-colors hover:border-[var(--warn)] whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Reset progress</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmingReset(false);
                    }}
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-lg bg-[var(--warn)] px-3 py-2 text-xs font-bold text-[var(--text-on-accent)] whitespace-nowrap"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
