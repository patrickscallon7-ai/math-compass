import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronRight } from 'lucide-react';
import { getUnitLessons, LESSONS, MATH_UNITS } from '../math/curriculum';
import { bankQuestion, makeUnitQuestions, packQuestions } from '../math/questionBank';
import type { ActiveAttempt, CourseRecord, MathCompassState, StudyModeType } from '../math/types';
import { checkQuestionAnswer, parseNumeric } from '../math/utils';
import { AnswerInputForm } from './AnswerInputForm';
import { BuiltInCalculator } from './BuiltInCalculator';
import { LessonDiagram } from './LessonDiagram';
import { ScratchpadCanvas } from './ScratchpadCanvas';
import { WorkedSolution } from './WorkedSolution';

interface StudyModeViewProps {
  mode: StudyModeType;
  id: number;
  state: MathCompassState;
  onUpdateAttempt: (key: string, attempt: ActiveAttempt) => void;
  onCompleteStudy: (key: string, record: CourseRecord) => void;
  onMarkSkill: (lessonId: number, ok: boolean, questionNumber?: number | null) => void;
}

export function StudyModeView({
  mode,
  id,
  state,
  onUpdateAttempt,
  onCompleteStudy,
  onMarkSkill,
}: StudyModeViewProps) {
  const isUnit = mode === 'unit';
  const isPractice = mode === 'practice';
  const total = isUnit ? 20 : isPractice ? 20 : 10;
  const key = `${mode}-${id}`;
  const unitId = isUnit ? id : LESSONS[id].trackId;

  const title = isUnit ? `Unit ${id + 1}: ${MATH_UNITS[id]}` : LESSONS[id].title;
  const label = isUnit
    ? 'Unit mastery test'
    : isPractice
      ? 'End-of-lesson practice'
      : 'Lesson test';
  const description = isUnit
    ? '20 questions, four from each of the five lessons. Score 16/20 to mark the unit mastered.'
    : isPractice
      ? '20 questions with feedback and worked steps after each one.'
      : '10 questions without hints. Review missed questions at the end.';

  const attempt = state.attempts[key];
  const lastRecord = state.course[key];

  const [answer, setAnswer] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completedSnapshot, setCompletedSnapshot] = useState<{
    score: number;
    attempt: ActiveAttempt;
  } | null>(null);

  useEffect(() => {
    setAnswer('');
    setErrorMsg(null);
    setCompletedSnapshot(null);
  }, [key]);

  const checked = Boolean(attempt && isPractice && attempt.pending === true);
  const index = attempt ? attempt.answers.length - (checked ? 1 : 0) : 0;
  const shouldFinalizeOverflow = Boolean(attempt && !completedSnapshot && index >= total);

  useEffect(() => {
    if (!attempt || !shouldFinalizeOverflow) return;
    const score = attempt.answers.filter((a) => a.ok).length;
    onCompleteStudy(key, {
      score,
      best: Math.max(lastRecord?.best || 0, score),
      questions: attempt.questions,
    });
    setCompletedSnapshot({ score, attempt });
  }, [attempt, shouldFinalizeOverflow, key, lastRecord?.best, onCompleteStudy]);

  const startAttempt = () => {
    const otherKey = `${isPractice ? 'test' : 'practice'}-${id}`;
    const exclude = isUnit
      ? []
      : (
          state.attempts[otherKey]?.questions ||
          state.course[otherKey]?.questions ||
          []
        ).map((q) => q.n);

    const questions = isUnit ? makeUnitQuestions(id) : packQuestions(id, total, exclude);

    setCompletedSnapshot(null);
    setAnswer('');
    setErrorMsg(null);
    onUpdateAttempt(key, { questions, answers: [] });
  };

  const renderSidebarActions = () => {
    const otherModeKey = `${isPractice ? 'test' : 'practice'}-${id}`;
    const otherRecord = state.course[otherModeKey];
    const otherProgress = state.attempts[otherModeKey]?.answers.length;

    const testLabel = otherRecord
      ? `Lesson test · ${otherRecord.best}/10 best`
      : otherProgress
        ? `Lesson test · ${otherProgress}/10`
        : 'Take lesson test (10)';

    return (
      <aside className="space-y-5">
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Session overview
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">{description}</p>

          {lastRecord && (
            <div className="mt-4 border-t border-[var(--border-hairline)] pt-3 font-mono text-xs font-semibold text-[var(--text-primary)] tabular-nums">
              Best: {lastRecord.best}/{total} · Last: {lastRecord.score}/{total}
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2 border-t border-[var(--border-hairline)] pt-4">
            <a
              href={isUnit ? '#units' : `#lesson-${id}`}
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap"
            >
              {isUnit ? 'All mastery tests' : 'Back to lesson'}
            </a>
            {!isUnit && isPractice ? (
              <a
                href={`#test-${id}`}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
              >
                {testLabel}
              </a>
            ) : !isUnit ? (
              <a
                href={`#unit-${unitId}`}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-transparent px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap"
              >
                See unit {unitId + 1}
              </a>
            ) : (
              <a
                href="#learn"
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-transparent px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap"
              >
                Lesson map
              </a>
            )}
          </div>
        </section>

        {isPractice && (
          <>
            <BuiltInCalculator
              defaultOpen={false}
              onUseResult={(val) => {
                if (!checked) {
                  setAnswer(val);
                  if (errorMsg) setErrorMsg(null);
                }
              }}
            />
            <ScratchpadCanvas defaultOpen={false} resetKey={`${key}-${index}`} />
          </>
        )}

        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
          <p className="text-xs leading-relaxed text-[var(--text-muted)]">
            Your current question and answers are saved automatically to your browser, so you can
            leave and resume anytime.
          </p>
        </section>
      </aside>
    );
  };

  if (completedSnapshot) {
    const { score, attempt: finishedAttempt } = completedSnapshot;
    const misses = finishedAttempt.answers.filter((a) => !a.ok).length;
    const heading = isPractice
      ? 'Practice complete'
      : isUnit && score >= 16
        ? 'Unit mastered'
        : 'Test complete';

    return (
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_330px]">
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="border-b border-[var(--border-hairline)] pb-4">
            <p className="text-xs font-semibold text-[var(--secondary)]">{label}</p>
            <h1 className="font-display mt-1 text-balance text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
              {title}
            </h1>
          </div>

          <div className="pt-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {heading}
            </h2>
            <div className="mt-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-4 py-3 font-mono text-base font-bold text-[var(--accent)] tabular-nums">
              Score: {score} / {total}
            </div>

            <p className="mt-3 text-sm text-[var(--text-muted)]">
              {misses
                ? `Review the ${misses} question${misses === 1 ? '' : 's'} you missed or skipped.`
                : 'You got every question right.'}
            </p>

            {isUnit && score < 16 && (
              <p className="mt-2 text-sm font-semibold text-[var(--warn)]">
                Aim for 16/20. Revisit the lessons in this unit, then try another test.
              </p>
            )}

            {misses > 0 && (
              <div className="mt-4 space-y-3">
                {finishedAttempt.answers.map((ans, idx) => {
                  if (ans.ok) return null;
                  const ref = finishedAttempt.questions[idx];
                  const prob = bankQuestion(ref.id, ref.n);
                  return (
                    <details
                      key={idx}
                      className="group rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold text-[var(--text-primary)] [&::-webkit-details-marker]:hidden">
                        <span>
                          Question {idx + 1} · {LESSONS[ref.id].title}
                        </span>
                        <ChevronRight
                          className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-150 group-open:rotate-90"
                          aria-hidden="true"
                        />
                      </summary>
                      <div className="mt-3 border-t border-[var(--border-hairline)] pt-3">
                        <p className="text-base font-semibold text-[var(--text-primary)]">
                          {prob.prompt}
                        </p>
                        <p className="mt-1.5 text-sm font-semibold text-[var(--warn)]">
                          {ans.value === null ? 'Skipped.' : `Your answer: ${ans.value}`}
                        </p>
                        <WorkedSolution problem={prob} />
                        <a
                          href={`#lesson-${ref.id}`}
                          className="inline-flex min-h-[36px] items-center text-sm font-bold text-[var(--accent)] underline underline-offset-4"
                        >
                          Review this lesson
                        </a>
                      </div>
                    </details>
                  );
                })}
              </div>
            )}

            <div className="mt-6">
              <button
                type="button"
                onClick={startAttempt}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-bold text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
              >
                Try another set
              </button>
            </div>
          </div>
        </section>

        {renderSidebarActions()}
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_330px]">
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="border-b border-[var(--border-hairline)] pb-4">
            <p className="text-xs font-semibold text-[var(--secondary)]">{label}</p>
            <h1 className="font-display mt-1 text-balance text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
              {title}
            </h1>
          </div>

          <div className="pt-6">
            {isUnit ? (
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  Skills covered in this test
                </h2>
                <ul className="mt-3 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                  {getUnitLessons(id).map((lesson) => {
                    const lessonIdx = lesson.id;
                    const testRec = state.course[`test-${lessonIdx}`];
                    return (
                      <li
                        key={lessonIdx}
                        className="flex items-center justify-between gap-3 py-2.5"
                      >
                        <a
                          href={`#lesson-${lessonIdx}`}
                          className="text-sm font-bold text-[var(--text-primary)] underline-offset-4 hover:text-[var(--accent)] hover:underline"
                        >
                          {lesson.title}
                        </a>
                        {testRec && (
                          <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                            {testRec.best}/10 test
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {isPractice ? 'Practice at your own pace' : 'Ready to test yourself?'}
              </h2>
            )}

            <p className="mt-3 text-sm text-[var(--text-muted)]">
              {isPractice
                ? 'Check your work after each question. You can also skip a question to see worked steps.'
                : 'You can skip a question if you are stuck. Answers stay hidden until you finish, with no timer.'}
            </p>

            <div className="mt-6">
              <button
                type="button"
                onClick={startAttempt}
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
              >
                {lastRecord
                  ? 'Start a new attempt'
                  : isPractice
                    ? 'Start practice'
                    : 'Start test'}
              </button>
            </div>
          </div>
        </section>

        {renderSidebarActions()}
      </div>
    );
  }

  if (!attempt || shouldFinalizeOverflow) {
    return null;
  }

  const ref = attempt.questions[index];
  const prob = bankQuestion(ref.id, ref.n);
  const currentAnswer = attempt.answers[index];

  const handleRecord = (val: string | null) => {
    const ok =
      val !== null &&
      checkQuestionAnswer(val, prob.answer, {
        lessonId: ref.id,
        questionNumber: ref.n,
      });

    const nextAnswers = [...attempt.answers, { value: val, ok }];

    if (isPractice) {
      if (val !== null) onMarkSkill(id, ok, ref.n);
      onUpdateAttempt(key, {
        questions: attempt.questions,
        answers: nextAnswers,
        pending: true,
      });
      setAnswer('');
      setErrorMsg(null);
      return;
    }

    if (val !== null && !ok) {
      onMarkSkill(ref.id, false, ref.n);
    }

    if (nextAnswers.length >= total) {
      const score = nextAnswers.filter((a) => a.ok).length;
      const finished: ActiveAttempt = {
        questions: attempt.questions,
        answers: nextAnswers,
      };
      onCompleteStudy(key, {
        score,
        best: Math.max(lastRecord?.best || 0, score),
        questions: attempt.questions,
      });
      setCompletedSnapshot({ score, attempt: finished });
      setAnswer('');
      setErrorMsg(null);
      return;
    }

    onUpdateAttempt(key, {
      questions: attempt.questions,
      answers: nextAnswers,
    });
    setAnswer('');
    setErrorMsg(null);
  };

  const handleAdvancePractice = () => {
    if (index === total - 1) {
      const score = attempt.answers.filter((a) => a.ok).length;
      const finished: ActiveAttempt = {
        questions: attempt.questions,
        answers: attempt.answers,
      };
      onCompleteStudy(key, {
        score,
        best: Math.max(lastRecord?.best || 0, score),
        questions: attempt.questions,
      });
      setCompletedSnapshot({ score, attempt: finished });
      return;
    }

    onUpdateAttempt(key, {
      questions: attempt.questions,
      answers: attempt.answers,
      pending: false,
    });
    setAnswer('');
    setErrorMsg(null);
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_330px]">
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
        <div className="border-b border-[var(--border-hairline)] pb-4">
          <p className="text-xs font-semibold text-[var(--secondary)]">{label}</p>
          <h1 className="font-display mt-1 text-balance text-2xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl">
            {title}
          </h1>
        </div>

        <div className="pt-5">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-xs font-bold text-[var(--secondary)] tabular-nums">
              Question {index + 1} of {total}
            </p>
            {isUnit && (
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                {LESSONS[ref.id].title}
              </span>
            )}
          </div>

          <div
            aria-hidden="true"
            className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--progress-track)]"
          >
            <div
              className="h-full bg-[var(--accent)] transition-[width] duration-200"
              style={{ width: `${(100 * index) / total}%` }}
            />
          </div>

          <h2 className="mt-6 text-xl font-bold leading-snug text-[var(--text-primary)] sm:text-2xl">
            {prob.prompt}
          </h2>

          <LessonDiagram lessonId={ref.id} prompt={prob.prompt} />

          {checked && currentAnswer ? (
            <div className="mt-4">
              <div
                role="status"
                className={`flex items-center gap-2.5 rounded-lg border bg-[var(--bg-inset)] px-4 py-3 text-sm font-bold ${
                  currentAnswer.ok
                    ? 'border-[var(--secondary)]/50 text-[var(--secondary)]'
                    : 'border-[var(--warn)]/50 text-[var(--warn)]'
                }`}
              >
                {currentAnswer.ok ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {currentAnswer.ok
                    ? 'Correct.'
                    : currentAnswer.value === null
                      ? 'Skipped.'
                      : `Not quite. Your answer: ${currentAnswer.value}`}
                </span>
              </div>

              <WorkedSolution problem={prob} />

              <button
                type="button"
                onClick={handleAdvancePractice}
                className="mt-2 inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
              >
                {index === total - 1 ? 'See practice results' : 'Next question'}
              </button>
            </div>
          ) : (
            <AnswerInputForm
              inputId={`study-answer-${key}-${index}`}
              value={answer}
              onChange={(val) => {
                setAnswer(val);
                if (errorMsg) setErrorMsg(null);
              }}
              onSubmit={() => {
                if (!answer.trim() || parseNumeric(answer) === null) {
                  setErrorMsg('Enter a number or a fraction, or choose Skip.');
                  return;
                }
                handleRecord(answer.trim());
              }}
              submitLabel={
                isPractice
                  ? 'Check answer'
                  : index === total - 1
                    ? 'Finish test'
                    : 'Next question'
              }
              errorMessage={errorMsg}
              autoFocus
              secondaryActions={
                <button
                  type="button"
                  onClick={() => handleRecord(null)}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] whitespace-nowrap"
                >
                  {isPractice ? 'Skip and show steps' : 'Skip question'}
                </button>
              }
            />
          )}
        </div>
      </section>

      {renderSidebarActions()}
    </div>
  );
}
