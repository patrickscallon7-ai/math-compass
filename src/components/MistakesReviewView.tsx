import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import { LESSONS, TRACKS } from '../math/curriculum';
import { bankQuestion } from '../math/questionBank';
import type { MathCompassState, MathProblem, MistakeEntry } from '../math/types';
import { checkQuestionAnswer, parseNumeric } from '../math/utils';
import { AnswerInputForm } from './AnswerInputForm';
import { BuiltInCalculator } from './BuiltInCalculator';
import { LessonDiagram } from './LessonDiagram';
import { ScratchpadCanvas } from './ScratchpadCanvas';
import { WorkedSolution } from './WorkedSolution';

interface MistakesReviewViewProps {
  state: MathCompassState;
  onResolveMistake: (lessonId: number, questionNumber: number | null) => void;
  onRecordPracticeAttempt: (lessonId: number, ok: boolean, questionNumber: number | null) => void;
}

function buildProblemForEntry(entry: MistakeEntry): MathProblem {
  if (entry.questionNumber !== null && entry.questionNumber >= 0) {
    return bankQuestion(entry.lessonId, entry.questionNumber);
  }
  const lesson = LESSONS[entry.lessonId] || LESSONS[0];
  return lesson.generateExample();
}

export function MistakesReviewView({
  state,
  onResolveMistake,
  onRecordPracticeAttempt,
}: MistakesReviewViewProps) {
  const mistakes = useMemo(() => state.mistakes || [], [state.mistakes]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const safeIndex = mistakes.length > 0 ? Math.min(selectedIndex, mistakes.length - 1) : 0;
  const activeEntry = mistakes[safeIndex] || null;

  const [problem, setProblem] = useState<MathProblem | null>(() =>
    activeEntry ? buildProblemForEntry(activeEntry) : null
  );
  const [answer, setAnswer] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<'idle' | 'correct' | 'wrong' | 'revealed'>('idle');

  const activeKey = activeEntry
    ? `${activeEntry.lessonId}:${activeEntry.questionNumber ?? 'ex'}:${safeIndex}`
    : 'empty';

  useEffect(() => {
    setProblem(activeEntry ? buildProblemForEntry(activeEntry) : null);
    setAnswer('');
    setErrorMsg(null);
    setOutcome('idle');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey]);

  const handleCheck = () => {
    if (!activeEntry || !problem) return;
    if (!answer.trim()) {
      setErrorMsg('Enter an answer, or choose Show steps.');
      return;
    }
    if (parseNumeric(answer) === null) {
      setErrorMsg('Enter a number or fraction like 3/4.');
      return;
    }
    setErrorMsg(null);
    const ok = checkQuestionAnswer(answer, problem.answer, {
      lessonId: activeEntry.lessonId,
      questionNumber: activeEntry.questionNumber ?? undefined,
    });
    onRecordPracticeAttempt(activeEntry.lessonId, ok, activeEntry.questionNumber);
    setOutcome(ok ? 'correct' : 'wrong');
  };

  const handleClearResolvedAndAdvance = () => {
    if (!activeEntry) return;
    onResolveMistake(activeEntry.lessonId, activeEntry.questionNumber);
    setOutcome('idle');
    setAnswer('');
  };

  if (mistakes.length === 0 || !activeEntry || !problem) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center shadow-[var(--shadow-card)]">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[var(--bg-inset)] text-[var(--secondary)]">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Your mistake queue is clear.
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Any missed question from lessons, practice sets, or checkups lands here so you can fix it
          later.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href="#learn"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]"
          >
            Browse lessons
          </a>
          <a
            href="#progress"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            Back to progress
          </a>
        </div>
      </div>
    );
  }

  const lesson = LESSONS[activeEntry.lessonId] || LESSONS[0];
  const track = TRACKS[lesson.trackId];

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)]">
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <p className="text-xs font-semibold text-[var(--warn)]">
              Fix my mistakes · {mistakes.length} remaining
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl">
              {lesson.title}
            </h1>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">{track.name}</p>
          </div>

          <a
            href={`#lesson-${lesson.id}`}
            className="text-xs font-bold text-[var(--accent)] underline-offset-4 hover:underline"
          >
            Open full lesson →
          </a>
        </div>

        <div className="pt-5">
          <p className="text-xl font-bold leading-snug text-[var(--text-primary)] sm:text-2xl">
            {problem.prompt}
          </p>

          <LessonDiagram lessonId={lesson.id} prompt={problem.prompt} />

          <AnswerInputForm
            inputId="mistake-review-answer"
            value={answer}
            onChange={(val) => {
              setAnswer(val);
              if (errorMsg) setErrorMsg(null);
            }}
            onSubmit={handleCheck}
            submitLabel="Check answer"
            errorMessage={errorMsg}
            disabled={outcome === 'correct'}
            autoFocus
            secondaryActions={
              <>
                <button
                  type="button"
                  onClick={() => setOutcome('revealed')}
                  disabled={outcome === 'correct' || outcome === 'revealed'}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent)] disabled:opacity-50"
                >
                  Show steps
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOutcome('idle');
                    setAnswer('');
                    setErrorMsg(null);
                    setSelectedIndex((prev) => (prev + 1) % mistakes.length);
                  }}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-transparent px-4 py-2.5 text-sm font-bold text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                >
                  Next in queue
                </button>
              </>
            }
          />

          <div role="status" aria-live="polite" className="mt-4">
            {outcome === 'correct' && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--secondary)]/50 bg-[var(--bg-inset)] px-4 py-3 text-sm font-bold text-[var(--secondary)]">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>Fixed! Ready to clear this mistake.</span>
                </span>
                <button
                  type="button"
                  onClick={handleClearResolvedAndAdvance}
                  className="rounded-md bg-[var(--secondary)] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
                >
                  Clear & continue →
                </button>
              </div>
            )}

            {outcome === 'wrong' && (
              <div className="flex items-center justify-between gap-2.5 rounded-lg border border-[var(--warn)]/50 bg-[var(--bg-inset)] px-4 py-3 text-sm font-bold text-[var(--warn)]">
                <span className="inline-flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>Still tricky. Review the worked steps and try again.</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setOutcome('idle');
                    setAnswer('');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {outcome !== 'idle' && <WorkedSolution problem={problem} />}
          </div>
        </div>
      </section>

      <aside className="space-y-5">
        <BuiltInCalculator
          defaultOpen={false}
          onUseResult={(val) => {
            if (outcome !== 'correct') {
              setAnswer(val);
              if (errorMsg) setErrorMsg(null);
            }
          }}
        />

        <ScratchpadCanvas defaultOpen={false} resetKey={activeKey} />

        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Queued questions ({mistakes.length})
          </h2>
          <ul className="mt-3 divide-y divide-[var(--border-hairline)]">
            {mistakes.map((item, idx) => {
              const l = LESSONS[item.lessonId];
              const active = idx === safeIndex;
              return (
                <li key={`${item.lessonId}-${item.questionNumber ?? 'ex'}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className={`flex w-full items-center justify-between gap-2 py-2.5 text-left text-xs ${
                      active
                        ? 'font-bold text-[var(--accent)]'
                        : 'font-medium text-[var(--text-primary)] hover:text-[var(--accent)]'
                    }`}
                  >
                    <span className="truncate">{l?.title || `Lesson ${item.lessonId + 1}`}</span>
                    <span className="font-mono shrink-0 text-[11px] text-[var(--text-muted)]">
                      {active ? 'Active' : 'Open'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </aside>
    </div>
  );
}
