import { useMemo, useState } from 'react';
import { Award, CheckCircle2, Flame, RefreshCw, XCircle } from 'lucide-react';
import { getCertificates, type CertificateItem } from '../math/certificates';
import { LESSONS, TRACKS } from '../math/curriculum';
import {
  calculateStreakDays,
  getLocalDateKey,
  type MathCompassExtras,
} from '../math/extras';
import type { MathCompassState, MathProblem } from '../math/types';
import { checkQuestionAnswer, parseNumeric } from '../math/utils';
import { AnswerInputForm } from './AnswerInputForm';
import { CertificateModal } from './CertificateModal';
import { LessonDiagram } from './LessonDiagram';
import { WorkedSolution } from './WorkedSolution';

interface WarmupQuestion {
  lessonId: number;
  problem: MathProblem;
}

interface DailyWarmupViewProps {
  state: MathCompassState;
  extras: MathCompassExtras;
  onMarkSkill: (lessonId: number, ok: boolean) => void;
  onCompleteWarmup: (score: number) => void;
  onUpdateLearnerName: (name: string) => void;
}

function buildWarmupSet(state: MathCompassState): WarmupQuestion[] {
  // Prioritize a calm mix spanning foundational to recent/active areas
  const flaggedIds = (state.diagnostic?.results || [])
    .filter((r) => !r.ok)
    .map((r) => r.id);

  const fallbackPool = [0, 3, 6, 10, 13, 15, 18, 21, 26, 30, 35, 39];
  const candidateIds: number[] = [];

  for (const id of flaggedIds) {
    if (LESSONS[id] && !candidateIds.includes(id)) candidateIds.push(id);
    if (candidateIds.length >= 2) break;
  }

  const shuffled = [...fallbackPool].sort(() => Math.random() - 0.5);
  for (const id of shuffled) {
    if (LESSONS[id] && !candidateIds.includes(id)) candidateIds.push(id);
    if (candidateIds.length >= 5) break;
  }

  return candidateIds.slice(0, 5).map((lessonId) => ({
    lessonId,
    problem: LESSONS[lessonId].generateExample(),
  }));
}

export function DailyWarmupView({
  state,
  extras,
  onMarkSkill,
  onCompleteWarmup,
  onUpdateLearnerName,
}: DailyWarmupViewProps) {
  const [questions, setQuestions] = useState<WarmupQuestion[]>(() => buildWarmupSet(state));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [results, setResults] = useState<Array<{ lessonId: number; ok: boolean }>>([]);
  const [outcome, setOutcome] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [finished, setFinished] = useState(false);
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);

  const streak = calculateStreakDays(extras.warmup.completedDates);
  const doneToday = extras.warmup.completedDates.includes(getLocalDateKey());
  const current = questions[index];
  const score = results.filter((r) => r.ok).length;

  const warmupCert = useMemo(
    () => getCertificates(state, extras).find((c) => c.id === 'warmup') || null,
    [state, extras]
  );

  const handleSubmit = () => {
    if (outcome !== 'idle' || !current) return;
    if (!answer.trim()) {
      setErrorMsg('Enter an answer to check this warm-up question.');
      return;
    }
    if (parseNumeric(answer) === null) {
      setErrorMsg('Enter a number or fraction like 3/4.');
      return;
    }
    setErrorMsg(null);
    const ok = checkQuestionAnswer(answer, current.problem.answer, {
      lessonId: current.lessonId,
    });
    onMarkSkill(current.lessonId, ok);
    setResults((prev) => [...prev, { lessonId: current.lessonId, ok }]);
    setOutcome(ok ? 'correct' : 'wrong');
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      onCompleteWarmup(score);
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setAnswer('');
    setErrorMsg(null);
    setOutcome('idle');
  };

  const handleRestart = () => {
    setQuestions(buildWarmupSet(state));
    setIndex(0);
    setAnswer('');
    setErrorMsg(null);
    setResults([]);
    setOutcome('idle');
    setFinished(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="text-sm font-semibold text-[var(--secondary)]">5-minute daily habit</p>
          <h1 className="font-display mt-1 text-balance text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
            Daily Warm-Up
          </h1>
          <p className="mt-1.5 max-w-[58ch] text-sm text-[var(--text-muted)] sm:text-base">
            Five calm mixed questions to keep your math sharp—no countdown timers. Finish one
            warm-up to unlock your Daily Warm-Up Certificate of Completion.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-right shadow-[var(--shadow-card)]">
            <span className="flex items-center justify-end gap-1 text-xs font-semibold text-[var(--text-muted)]">
              <Flame className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Streak</span>
            </span>
            <span className="font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums">
              {streak} {streak === 1 ? 'day' : 'days'}
            </span>
          </div>
          {warmupCert?.unlocked && (
            <button
              type="button"
              onClick={() => setActiveCert(warmupCert)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--accent)]/50 bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--accent)] hover:bg-[var(--bg-inset)] whitespace-nowrap"
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>View certificate</span>
            </button>
          )}
        </div>
      </header>

      {finished ? (
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-[var(--secondary)]" aria-hidden="true" />
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--secondary)]">
                Warm-up complete
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                You scored {score} out of {questions.length}.
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                {doneToday
                  ? `Checked in for today! Current streak: ${streak} ${streak === 1 ? 'day' : 'days'}.`
                  : 'Great work building a steady math routine.'}
              </p>
            </div>
          </div>

          <ul className="mt-6 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {results.map((item, idx) => (
              <li key={`${item.lessonId}-${idx}`} className="flex items-center justify-between gap-3 py-3 text-sm">
                <a
                  href={`#lesson-${item.lessonId}`}
                  className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] hover:underline"
                >
                  {idx + 1}. {LESSONS[item.lessonId].title}
                </a>
                <span
                  className={`inline-flex items-center gap-1 font-mono text-xs font-bold ${
                    item.ok ? 'text-[var(--secondary)]' : 'text-[var(--warn)]'
                  }`}
                >
                  {item.ok ? (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{item.ok ? 'Right' : 'Review'}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {warmupCert && (
              <button
                type="button"
                onClick={() => setActiveCert(warmupCert)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
              >
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Claim Certificate of Completion</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Do another warm-up</span>
            </button>
            <a
              href="#certificates"
              className="inline-flex min-h-[46px] items-center text-sm font-bold text-[var(--secondary)] underline-offset-4 hover:underline"
            >
              See all certificates →
            </a>
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
            <div>
              <p className="font-mono text-xs font-semibold text-[var(--secondary)]">
                Question {index + 1} of {questions.length} ·{' '}
                {TRACKS[LESSONS[current.lessonId].trackId]?.name}
              </p>
              <h2 className="font-display mt-0.5 text-lg font-bold text-[var(--text-primary)]">
                {LESSONS[current.lessonId].title}
              </h2>
            </div>
            <span className="font-mono text-xs font-bold text-[var(--text-muted)] tabular-nums">
              {score} right so far
            </span>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-1.5" aria-hidden="true">
            {questions.map((_, i) => (
              <div
                key={i}
                className={`h-2 rounded-sm ${
                  i < results.length
                    ? results[i].ok
                      ? 'bg-[var(--secondary)]'
                      : 'bg-[var(--warn)]'
                    : i === index
                      ? 'bg-[var(--accent)]'
                      : 'bg-[var(--progress-track)]'
                }`}
              />
            ))}
          </div>

          <p className="mt-6 text-xl font-bold leading-snug text-[var(--text-primary)] sm:text-2xl">
            {current.problem.prompt}
          </p>

          <LessonDiagram lessonId={current.lessonId} prompt={current.problem.prompt} />

          <AnswerInputForm
            inputId="warmup-answer"
            value={answer}
            onChange={(val) => {
              setAnswer(val);
              if (errorMsg) setErrorMsg(null);
            }}
            onSubmit={handleSubmit}
            submitLabel="Check answer"
            errorMessage={errorMsg}
            disabled={outcome !== 'idle'}
            autoFocus
          />

          {outcome !== 'idle' && (
            <div className="mt-5 space-y-4">
              <div
                role="status"
                className={`rounded-lg border px-4 py-3 text-sm font-bold ${
                  outcome === 'correct'
                    ? 'border-[var(--secondary)]/50 bg-[var(--bg-inset)] text-[var(--secondary)]'
                    : 'border-[var(--warn)]/50 bg-[var(--bg-inset)] text-[var(--warn)]'
                }`}
              >
                {outcome === 'correct'
                  ? 'Correct! Nice warm-up.'
                  : 'Not quite — check the worked steps below.'}
              </div>
              <WorkedSolution problem={current.problem} />
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]"
              >
                {index + 1 >= questions.length ? 'Finish warm-up & unlock certificate' : 'Next question →'}
              </button>
            </div>
          )}
        </section>
      )}

      <CertificateModal
        certificate={activeCert}
        recipientName={extras.learnerName}
        onChangeRecipientName={onUpdateLearnerName}
        onClose={() => setActiveCert(null)}
      />
    </div>
  );
}
