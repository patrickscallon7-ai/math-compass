import { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, RefreshCw, XCircle, Zap } from 'lucide-react';
import { getCertificates, type CertificateItem } from '../math/certificates';
import { LESSONS, TRACKS } from '../math/curriculum';
import { formatDuration, type MathCompassExtras, type SprintRecord } from '../math/extras';
import type { MathCompassState, MathProblem } from '../math/types';
import { checkQuestionAnswer, parseNumeric } from '../math/utils';
import { AnswerInputForm } from './AnswerInputForm';
import { CertificateModal } from './CertificateModal';
import { WorkedSolution } from './WorkedSolution';

interface SprintQuestion {
  lessonId: number;
  problem: MathProblem;
}

interface PracticeSprintViewProps {
  state: MathCompassState;
  extras: MathCompassExtras;
  onMarkSkill: (lessonId: number, ok: boolean) => void;
  onCompleteSprint: (record: SprintRecord) => void;
  onUpdateLearnerName: (name: string) => void;
}

function makeSprintQuestions(trackId: number | 'all'): SprintQuestion[] {
  const pool =
    trackId === 'all' ? LESSONS : LESSONS.filter((lesson) => lesson.trackId === trackId);
  const picked: SprintQuestion[] = [];
  for (let i = 0; i < 10; i++) {
    const lesson = pool[Math.floor(Math.random() * pool.length)];
    picked.push({
      lessonId: lesson.id,
      problem: lesson.generateExample(),
    });
  }
  return picked;
}

export function PracticeSprintView({
  state,
  extras,
  onMarkSkill,
  onCompleteSprint,
  onUpdateLearnerName,
}: PracticeSprintViewProps) {
  const [phase, setPhase] = useState<'setup' | 'active' | 'done'>('setup');
  const [selectedTrack, setSelectedTrack] = useState<number | 'all'>('all');
  const [questions, setQuestions] = useState<SprintQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [results, setResults] = useState<Array<{ lessonId: number; ok: boolean }>>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);

  useEffect(() => {
    if (phase !== 'active') return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const sprintCert = useMemo(
    () => getCertificates(state, extras).find((c) => c.id === 'sprint') || null,
    [state, extras]
  );

  const score = results.filter((r) => r.ok).length;
  const current = questions[index];

  const startSprint = () => {
    setQuestions(makeSprintQuestions(selectedTrack));
    setIndex(0);
    setAnswer('');
    setErrorMsg(null);
    setOutcome('idle');
    setResults([]);
    setElapsedSeconds(0);
    setPhase('active');
  };

  const handleSubmit = () => {
    if (outcome !== 'idle' || !current) return;
    if (!answer.trim()) {
      setErrorMsg('Enter an answer to continue.');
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
      onCompleteSprint({
        completedAt: new Date().toISOString(),
        trackId: selectedTrack,
        correct: score,
        total: questions.length,
        seconds: elapsedSeconds,
      });
      setPhase('done');
      return;
    }
    setIndex((i) => i + 1);
    setAnswer('');
    setErrorMsg(null);
    setOutcome('idle');
  };

  const trackLabel =
    selectedTrack === 'all' ? 'All 10 math areas' : TRACKS[selectedTrack]?.name || 'Math';

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="text-sm font-semibold text-[var(--secondary)]">10-question accuracy drill</p>
          <h1 className="font-display mt-1 text-balance text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
            Practice Sprint
          </h1>
          <p className="mt-1.5 max-w-[58ch] text-sm text-[var(--text-muted)] sm:text-base">
            Pick one math area or mix all 10 for a gentle, self-paced 10-question run. Finish to
            earn your Practice Sprint Certificate of Completion.
          </p>
        </div>

        {sprintCert?.unlocked && (
          <button
            type="button"
            onClick={() => setActiveCert(sprintCert)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--accent)]/50 bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--accent)] hover:bg-[var(--bg-inset)] whitespace-nowrap"
          >
            <Award className="h-4 w-4" aria-hidden="true" />
            <span>View certificate</span>
          </button>
        )}
      </header>

      {phase === 'setup' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_320px]">
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Choose your sprint focus
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              A gentle stopwatch tracks how long it takes—there is no stressful cutoff.
            </p>

            <div className="mt-4">
              <label htmlFor="sprint-track-select" className="block text-xs font-bold text-[var(--text-primary)]">
                Math area
              </label>
              <select
                id="sprint-track-select"
                value={selectedTrack}
                onChange={(e) =>
                  setSelectedTrack(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--border-input)] bg-[var(--bg-inset)] px-3 text-sm font-semibold text-[var(--text-primary)]"
              >
                <option value="all">All 10 math areas (mixed)</option>
                {TRACKS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id + 1}. {t.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={startSprint}
              className="mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-6 py-2.5 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]"
            >
              <Zap className="h-4 w-4" aria-hidden="true" />
              <span>Start 10-question sprint</span>
            </button>
          </section>

          <aside className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Recent sprints
            </h2>
            {extras.sprints.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--text-muted)]">
                Finish your first sprint to record your accuracy and time here.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--border-hairline)]">
                {extras.sprints.slice(0, 5).map((s, idx) => (
                  <li key={`${s.completedAt}-${idx}`} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                    <span className="truncate font-semibold text-[var(--text-primary)]">
                      {s.trackId === 'all' ? 'All areas' : TRACKS[s.trackId]?.name || 'Math'}
                    </span>
                    <span className="font-mono shrink-0 text-[var(--secondary)] tabular-nums">
                      {s.correct}/{s.total} · {formatDuration(s.seconds)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      )}

      {phase === 'active' && current && (
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
            <div>
              <p className="font-mono text-xs font-semibold text-[var(--secondary)]">
                {trackLabel} · Question {index + 1} of {questions.length}
              </p>
              <h2 className="font-display mt-0.5 text-lg font-bold text-[var(--text-primary)]">
                {LESSONS[current.lessonId].title}
              </h2>
            </div>

            <div className="flex items-center gap-4 font-mono text-xs font-bold tabular-nums">
              <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {formatDuration(elapsedSeconds)}
              </span>
              <span className="text-[var(--secondary)]">
                {results.length > 0
                  ? `${Math.round((score / results.length) * 100)}% accuracy`
                  : '100% accuracy'}
              </span>
            </div>
          </div>

          <p className="mt-6 text-xl font-bold leading-snug text-[var(--text-primary)] sm:text-2xl">
            {current.problem.prompt}
          </p>

          <AnswerInputForm
            inputId="sprint-answer"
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
                  ? 'Right! Keep rolling.'
                  : 'Not quite — check the quick steps below.'}
              </div>
              <WorkedSolution problem={current.problem} />
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]"
              >
                {index + 1 >= questions.length
                  ? 'Finish sprint & unlock certificate'
                  : 'Next question →'}
              </button>
            </div>
          )}
        </section>
      )}

      {phase === 'done' && (
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-[var(--secondary)]" aria-hidden="true" />
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--secondary)]">
                Sprint finished · {trackLabel}
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                {score} / {questions.length} right in {formatDuration(elapsedSeconds)}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Accuracy: {Math.round((score / questions.length) * 100)}%. Missed questions are
                automatically saved in Fix My Mistakes.
              </p>
            </div>
          </div>

          <ul className="mt-6 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {results.map((item, idx) => (
              <li key={`${item.lessonId}-${idx}`} className="flex items-center justify-between gap-3 py-2.5 text-sm">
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
            {sprintCert && (
              <button
                type="button"
                onClick={() => setActiveCert(sprintCert)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
              >
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Claim Certificate of Completion</span>
              </button>
            )}
            <button
              type="button"
              onClick={startSprint}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Run another sprint</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex min-h-[46px] items-center text-sm font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Change math area
            </button>
          </div>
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
