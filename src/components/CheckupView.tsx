import { useState } from 'react';
import { DIAGNOSTIC_ORDER, LESSONS } from '../math/curriculum';
import type { DiagnosticResult, MathCompassState, MathProblem } from '../math/types';
import { checkQuestionAnswer, parseNumeric } from '../math/utils';
import { AnswerInputForm } from './AnswerInputForm';

interface CheckupViewProps {
  state: MathCompassState;
  onSaveDiagnostic: (results: DiagnosticResult[]) => void;
}

interface ActiveSession {
  index: number;
  results: DiagnosticResult[];
  problem: MathProblem;
}

export function CheckupView({ state, onSaveDiagnostic }: CheckupViewProps) {
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [answer, setAnswer] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const total = DIAGNOSTIC_ORDER.length;

  const startSession = () => {
    const firstId = DIAGNOSTIC_ORDER[0];
    setSession({
      index: 0,
      results: [],
      problem: LESSONS[firstId].generateExample(),
    });
    setAnswer('');
    setErrorMsg(null);
  };

  const finishSession = (finalResults: DiagnosticResult[]) => {
    onSaveDiagnostic(finalResults);
    setSession(null);
    setAnswer('');
    setErrorMsg(null);
    window.location.hash = 'progress';
  };

  const recordAnswer = (rawValue: string | null) => {
    if (!session) return;
    const lessonId = DIAGNOSTIC_ORDER[session.index];
    const ok =
      rawValue !== null &&
      checkQuestionAnswer(rawValue, session.problem.answer, { lessonId });

    const nextResults: DiagnosticResult[] = [
      ...session.results,
      { id: lessonId, ok, skipped: rawValue === null },
    ];

    const nextIndex = session.index + 1;
    if (nextIndex >= total) {
      finishSession(nextResults);
      return;
    }

    const nextLessonId = DIAGNOSTIC_ORDER[nextIndex];
    setSession({
      index: nextIndex,
      results: nextResults,
      problem: LESSONS[nextLessonId].generateExample(),
    });
    setAnswer('');
    setErrorMsg(null);
  };

  const handleSubmit = () => {
    if (!answer.trim() || parseNumeric(answer) === null) {
      setErrorMsg('Enter a number or fraction, or choose Skip this question.');
      return;
    }
    recordAnswer(answer.trim());
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_330px]">
      {/* Primary Checkup Sheet */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
        <div className="border-b border-[var(--border-hairline)] pb-4">
          <p className="text-xs font-semibold text-[var(--secondary)]">Find a starting point</p>
          <h1 className="font-display mt-1 text-balance text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
            Math checkup
          </h1>
        </div>

        {!session ? (
          <div className="pt-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Ready when you are
            </h2>
            <p className="mt-2 max-w-[54ch] text-base leading-relaxed text-[var(--text-muted)]">
              Sample 15 skills moving from arithmetic toward algebra, geometry, probability, and
              calculus. Skip anything unfamiliar with no penalty.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={startSession}
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
              >
                Start checkup
              </button>
              {state.diagnostic && (
                <a
                  href="#progress"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] whitespace-nowrap"
                >
                  See your last results
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="pt-6">
            <div className="flex items-center justify-between gap-3">
              <p className="font-mono text-xs font-bold text-[var(--secondary)] tabular-nums">
                Question {session.index + 1} of {total}
              </p>
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                {LESSONS[DIAGNOSTIC_ORDER[session.index]].title}
              </span>
            </div>

            <div
              aria-hidden="true"
              className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--progress-track)]"
            >
              <div
                className="h-full bg-[var(--accent)] transition-[width] duration-200"
                style={{ width: `${(100 * session.index) / total}%` }}
              />
            </div>

            <h2 className="mt-6 text-xl font-bold leading-snug text-[var(--text-primary)] sm:text-2xl">
              {session.problem.prompt}
            </h2>

            <AnswerInputForm
              inputId="checkup-answer"
              value={answer}
              onChange={(val) => {
                setAnswer(val);
                if (errorMsg) setErrorMsg(null);
              }}
              onSubmit={handleSubmit}
              submitLabel={session.index === total - 1 ? 'Finish checkup' : 'Next question'}
              errorMessage={errorMsg}
              autoFocus
              secondaryActions={
                <>
                  <button
                    type="button"
                    onClick={() => recordAnswer(null)}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] whitespace-nowrap"
                  >
                    Skip this question
                  </button>
                  <button
                    type="button"
                    onClick={() => finishSession(session.results)}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-transparent px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] whitespace-nowrap"
                  >
                    Finish and see results
                  </button>
                </>
              }
            />
          </div>
        )}
      </section>

      {/* Right Checkup Guide & Roadmap */}
      <aside className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
          How the checkup works
        </h2>
        <ul className="mt-3 divide-y divide-[var(--border-hairline)] text-sm text-[var(--text-muted)]">
          <li className="py-2.5">
            <strong className="text-[var(--text-primary)]">15 sampled skills:</strong> spans
            number sense through geometry and calculus.
          </li>
          <li className="py-2.5">
            <strong className="text-[var(--text-primary)]">No timer, no grade:</strong> skip
            anything unfamiliar to focus on what you want to learn next.
          </li>
          <li className="py-2.5">
            <strong className="text-[var(--text-primary)]">Private storage:</strong> results save
            straight to your browser and build your practice recommendation.
          </li>
        </ul>
      </aside>
    </div>
  );
}
