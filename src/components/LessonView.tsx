import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  GraduationCap,
  Printer,
  StickyNote,
} from 'lucide-react';
import {
  COURSE_ORDERED_LESSONS,
  getUnitLessons,
  LESSONS,
  TRACKS,
} from '../math/curriculum';
import { POPULAR_FORMULAS } from '../math/formulas';
import { getLessonGuide } from '../math/lessonGuides';
import { bankQuestion, packQuestions } from '../math/questionBank';
import type { MathCompassState, MathProblem } from '../math/types';
import {
  checkQuestionAnswer,
  isLessonCompleted,
  LESSON_MASTERY_TARGET,
  parseNumeric,
  readSkillStats,
} from '../math/utils';
import { AnswerInputForm } from './AnswerInputForm';
import { BuiltInCalculator } from './BuiltInCalculator';
import { LessonDiagram } from './LessonDiagram';
import { LessonGuidePanel } from './LessonGuidePanel';
import { ScratchpadCanvas } from './ScratchpadCanvas';
import { WorkedSolution } from './WorkedSolution';

interface LessonViewProps {
  lessonId: number;
  state: MathCompassState;
  isBookmarked?: boolean;
  savedNote?: string;
  onToggleBookmark?: () => void;
  onSaveNote?: (note: string) => void;
  onOpenCoach?: () => void;
  onMarkSkill: (lessonId: number, ok: boolean) => void;
}

export function LessonView({
  lessonId,
  state,
  isBookmarked = false,
  savedNote = '',
  onToggleBookmark,
  onSaveNote,
  onOpenCoach,
  onMarkSkill,
}: LessonViewProps) {
  const lesson = LESSONS[lessonId];
  const lessonGuide = useMemo(() => getLessonGuide(lessonId), [lessonId]);
  const track = TRACKS[lesson.trackId];
  const unitId = lesson.trackId;
  const unitLessons = useMemo(() => getUnitLessons(unitId), [unitId]);
  const unitPos = Math.max(
    0,
    unitLessons.findIndex((item) => item.id === lessonId)
  );
  const coursePos = useMemo(
    () => COURSE_ORDERED_LESSONS.findIndex((item) => item.id === lessonId),
    [lessonId]
  );
  const prevCourseLesson = coursePos > 0 ? COURSE_ORDERED_LESSONS[coursePos - 1] : null;
  const nextCourseLesson =
    coursePos >= 0 && coursePos + 1 < COURSE_ORDERED_LESSONS.length
      ? COURSE_ORDERED_LESSONS[coursePos + 1]
      : null;

  const trackFormulas = useMemo(
    () => POPULAR_FORMULAS.filter((f) => f.trackId === track.id),
    [track.id]
  );

  const stats = readSkillStats(state.stats, lessonId);
  const lessonCompleted = isLessonCompleted(state, lessonId);
  const progressCount = lessonCompleted
    ? LESSON_MASTERY_TARGET
    : Math.min(stats.right, LESSON_MASTERY_TARGET);

  const [exampleProblem, setExampleProblem] = useState<MathProblem>(() =>
    lesson.generateExample()
  );
  const [practiceProblem, setPracticeProblem] = useState<MathProblem>(() =>
    lesson.generateExample()
  );
  const [answer, setAnswer] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<'idle' | 'correct' | 'wrong' | 'revealed'>('idle');
  const [autoFocusInput, setAutoFocusInput] = useState(false);
  const [hideFormulas, setHideFormulas] = useState(false);
  const [revealedFormulaIds, setRevealedFormulaIds] = useState<Record<string, boolean>>({});
  const [extraPractice, setExtraPractice] = useState(false);
  const [noteDraft, setNoteDraft] = useState(savedNote);
  const [noteSavedFlash, setNoteSavedFlash] = useState(false);

  useEffect(() => {
    setNoteDraft(savedNote);
    setNoteSavedFlash(false);
  }, [savedNote, lessonId]);

  useEffect(() => {
    setExampleProblem(lesson.generateExample());
    setPracticeProblem(lesson.generateExample());
    setAnswer('');
    setErrorMsg(null);
    setOutcome('idle');
    setAutoFocusInput(false);
    setRevealedFormulaIds({});
    setExtraPractice(false);
  }, [lesson]);

  const practiceCourseLabel = useMemo(() => {
    const record = state.course[`practice-${lessonId}`];
    const progress = state.attempts[`practice-${lessonId}`]?.answers.length;
    if (record) return `Practice · ${record.best}/20 best`;
    if (progress) return `Practice · ${progress}/20`;
    return 'Practice set (20)';
  }, [lessonId, state.attempts, state.course]);

  const testCourseLabel = useMemo(() => {
    const record = state.course[`test-${lessonId}`];
    const progress = state.attempts[`test-${lessonId}`]?.answers.length;
    if (record) return `Lesson test · ${record.best}/10 best`;
    if (progress) return `Lesson test · ${progress}/10`;
    return 'Lesson test (10)';
  }, [lessonId, state.attempts, state.course]);

  const handleCheck = () => {
    if (!answer.trim()) {
      setErrorMsg('Enter an answer, or choose Show steps.');
      return;
    }
    if (parseNumeric(answer) === null) {
      setErrorMsg('Enter a number or a fraction like 3/4.');
      return;
    }
    setErrorMsg(null);
    const ok = checkQuestionAnswer(answer, practiceProblem.answer, { lessonId });
    onMarkSkill(lessonId, ok);
    setOutcome(ok ? 'correct' : 'wrong');
  };

  const handleShowSteps = () => {
    if (outcome !== 'idle') return;
    setErrorMsg(null);
    setOutcome('revealed');
  };

  const handleNewQuestion = () => {
    setPracticeProblem(lesson.generateExample());
    setAnswer('');
    setErrorMsg(null);
    setOutcome('idle');
    setAutoFocusInput(true);
  };

  const showingCompletionView = lessonCompleted && !extraPractice;

  const worksheetProblems = useMemo(
    () => packQuestions(lessonId, 10).map((ref) => bankQuestion(ref.id, ref.n)),
    [lessonId]
  );

  const handlePrintWorksheet = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Interactive Screen Layout (Hidden on print when printing worksheet) */}
      <div className="space-y-6 print:hidden">
      {/* Breadcrumb & Skill Context Strip */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3 text-xs font-semibold text-[var(--text-muted)]"
      >
        <div className="flex flex-wrap items-center gap-2">
          <a href="#learn" className="text-[var(--accent)] hover:underline">
            Lessons
          </a>
          <span aria-hidden="true">/</span>
          <a href={`#learn-${track.id}`} className="hover:text-[var(--accent)]">
            {track.name}
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-mono text-[var(--text-primary)] tabular-nums">
            Unit {unitId + 1} · Skill {unitPos + 1} of {unitLessons.length}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {prevCourseLesson && (
            <a
              href={`#lesson-${prevCourseLesson.id}`}
              className="inline-flex items-center gap-1 hover:text-[var(--accent)] whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Previous</span>
            </a>
          )}
          {nextCourseLesson && (
            <a
              href={`#lesson-${nextCourseLesson.id}`}
              className="inline-flex items-center gap-1 hover:text-[var(--accent)] whitespace-nowrap"
            >
              <span>Next</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </nav>

      {/* Two-Zone Study Workbench */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)]">
        {/* Left: Primary Practice Canvas */}
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="border-b border-[var(--border-hairline)] pb-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[var(--secondary)]">{track.name}</p>
                <h1 className="font-display mt-1 text-balance text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
                  {lesson.title}
                </h1>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onOpenCoach && (
                  <button
                    type="button"
                    onClick={onOpenCoach}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--secondary)] bg-teal-50 px-3 py-1.5 text-xs font-bold text-[var(--secondary)] transition-colors hover:bg-teal-100 whitespace-nowrap shrink-0"
                  >
                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ask coach</span>
                  </button>
                )}
                {onToggleBookmark && (
                  <button
                    type="button"
                    onClick={onToggleBookmark}
                    aria-pressed={isBookmarked}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      isBookmarked
                        ? 'border-[var(--accent)] bg-[var(--compass-bg-start)] text-[var(--accent)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isBookmarked ? 'Saved' : 'Save skill'}</span>
                  </button>
                )}
              </div>
            </div>
            <p className="mt-3 text-base leading-relaxed text-[var(--text-muted)]">{lesson.idea}</p>

            {/* Finite Lesson Goal Progress */}
            <div className="mt-5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[var(--text-primary)]">
                  {lessonCompleted
                    ? 'Lesson complete'
                    : `Get ${LESSON_MASTERY_TARGET} right to finish this lesson`}
                </span>
                <span
                  data-testid="lesson-progress-count"
                  className="font-mono font-bold text-[var(--secondary)] tabular-nums"
                >
                  {progressCount} / {LESSON_MASTERY_TARGET} right
                </span>
              </div>
              <div
                aria-hidden="true"
                className="mt-2 grid grid-cols-5 gap-1.5"
              >
                {Array.from({ length: LESSON_MASTERY_TARGET }, (_, idx) => (
                  <div
                    key={idx}
                    className={`h-2 rounded-sm transition-colors ${
                      idx < progressCount ? 'bg-[var(--secondary)]' : 'bg-[var(--progress-track)]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {lessonGuide && (
              <LessonGuidePanel
                key={lessonId}
                lessonTitle={lesson.title}
                guide={lessonGuide}
                defaultOpen={!lessonCompleted}
              />
            )}
          </div>

          {showingCompletionView ? (
            <div className="pt-6" data-testid="lesson-complete-panel">
              <div className="flex items-start gap-3 rounded-xl border border-[var(--secondary)]/50 bg-[var(--bg-inset)] p-5">
                <CheckCircle2
                  className="mt-0.5 h-6 w-6 shrink-0 text-[var(--secondary)]"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                    You finished {lesson.title}.
                  </h2>
                  <p className="mt-1 text-sm text-[var(--text-muted)]">
                    {stats.try > 0
                      ? `You answered ${stats.right} of ${stats.try} practice questions right and met the ${LESSON_MASTERY_TARGET}-question lesson goal.`
                      : `You mastered this skill on the lesson test.`}
                  </p>
                </div>
              </div>

              {outcome === 'correct' && (
                <details className="group mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-bold text-[var(--text-primary)] [&::-webkit-details-marker]:hidden">
                    <span>Review worked steps from your finishing question</span>
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-150 group-open:rotate-90"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="mt-3 border-t border-[var(--border-hairline)] pt-3">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {practiceProblem.prompt}
                    </p>
                    <WorkedSolution problem={practiceProblem} />
                  </div>
                </details>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {unitPos === unitLessons.length - 1 ? (
                  <a
                    href={`#unit-${unitId}`}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
                  >
                    <span>Take Unit {unitId + 1} mastery test</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : nextCourseLesson ? (
                  <a
                    href={`#lesson-${nextCourseLesson.id}`}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
                  >
                    <span>Next: {nextCourseLesson.title}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : null}

                <a
                  href={`#test-${lessonId}`}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] whitespace-nowrap"
                >
                  {testCourseLabel}
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setExtraPractice(true);
                    handleNewQuestion();
                  }}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-transparent px-4 py-2.5 text-sm font-bold text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)] whitespace-nowrap"
                >
                  Keep practicing
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-6">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
                  {extraPractice ? 'Extra practice' : 'Try one'}
                </h2>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {extraPractice
                    ? `${stats.right} total right`
                    : `${Math.max(0, LESSON_MASTERY_TARGET - stats.right)} more to finish`}
                </span>
              </div>

              <p className="mt-3 text-xl font-bold leading-snug text-[var(--text-primary)] sm:text-2xl">
                {practiceProblem.prompt}
              </p>

              <LessonDiagram lessonId={lessonId} prompt={practiceProblem.prompt} />

              <AnswerInputForm
                inputId={`lesson-answer-${lessonId}`}
                value={answer}
                onChange={(val) => {
                  setAnswer(val);
                  if (errorMsg) setErrorMsg(null);
                }}
                onSubmit={handleCheck}
                submitLabel="Check answer"
                errorMessage={errorMsg}
                disabled={outcome !== 'idle'}
                autoFocus={autoFocusInput}
                secondaryActions={
                  <>
                    <button
                      type="button"
                      onClick={handleShowSteps}
                      disabled={outcome !== 'idle'}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
                    >
                      Show steps
                    </button>
                    <button
                      type="button"
                      onClick={handleNewQuestion}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] whitespace-nowrap"
                    >
                      New question
                    </button>
                  </>
                }
              />

              <div role="status" aria-live="polite" className="mt-4">
                {outcome === 'correct' && (
                  <div className="flex items-center justify-between gap-2.5 rounded-lg border border-[var(--secondary)]/50 bg-[var(--bg-inset)] px-4 py-3 text-sm font-bold text-[var(--secondary)]">
                    <span className="inline-flex items-center gap-2.5">
                      <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>Correct. Nice work.</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleNewQuestion}
                      className="text-xs font-bold text-[var(--accent)] underline underline-offset-4 hover:opacity-80"
                    >
                      Next problem →
                    </button>
                  </div>
                )}
                {outcome === 'wrong' && (
                  <div className="flex items-center gap-2.5 rounded-lg border border-[var(--warn)]/50 bg-[var(--bg-inset)] px-4 py-3 text-sm font-bold text-[var(--warn)]">
                    <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>Not quite. Compare your answer with the worked steps.</span>
                  </div>
                )}
                {outcome !== 'idle' && <WorkedSolution problem={practiceProblem} />}
              </div>
            </div>
          )}
        </section>

        {/* Right: Built-in Calculator, Worked Example & Mastery Deck */}
        <aside className="space-y-5">
          {/* Built-in Calculator on Every Lesson */}
          <BuiltInCalculator
            onUseResult={(val) => {
              if (!showingCompletionView && outcome === 'idle') {
                setAnswer(val);
                if (errorMsg) setErrorMsg(null);
              }
            }}
          />

          {/* Interactive Hand-Work Scratchpad */}
          <ScratchpadCanvas resetKey={`${lessonId}-${practiceProblem.prompt}`} />

          {/* Personal Study Note */}
          {onSaveNote && (
            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`lesson-note-${lessonId}`}
                  className="font-display inline-flex items-center gap-1.5 text-base font-bold text-[var(--text-primary)]"
                >
                  <StickyNote className="h-4 w-4 text-[var(--secondary)]" aria-hidden="true" />
                  <span>Study note</span>
                </label>
                {noteSavedFlash && (
                  <span className="font-mono text-[11px] font-bold text-[var(--secondary)]">
                    Saved
                  </span>
                )}
              </div>
              <textarea
                id={`lesson-note-${lessonId}`}
                rows={3}
                maxLength={400}
                value={noteDraft}
                onChange={(e) => {
                  setNoteDraft(e.target.value);
                  setNoteSavedFlash(false);
                }}
                placeholder="Write a quick reminder or trick for this skill..."
                className="mt-2.5 w-full rounded-lg border border-[var(--border-input)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)]"
              />
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] text-[var(--text-muted)]">
                  Saved on this device
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onSaveNote(noteDraft);
                    setNoteSavedFlash(true);
                  }}
                  className="inline-flex min-h-[34px] items-center rounded-lg bg-[var(--bg-surface-2)] px-3 py-1 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--accent)] hover:text-[var(--text-on-accent)]"
                >
                  Save note
                </button>
              </div>
            </section>
          )}

          {/* Worked Example Sheet */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold text-[var(--accent)] hover:text-[var(--accent-hover)] [&::-webkit-details-marker]:hidden">
                <span className="font-display text-base font-bold text-[var(--text-primary)]">
                  Worked example
                </span>
                <ChevronRight
                  className="h-4 w-4 shrink-0 transition-transform duration-150 group-open:rotate-90"
                  aria-hidden="true"
                />
              </summary>
              <div className="mt-3 border-t border-[var(--border-hairline)] pt-3">
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {exampleProblem.prompt}
                </p>
                <WorkedSolution problem={exampleProblem} />
              </div>
            </details>
          </section>

          {/* Finish This Lesson Actions */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
            <p className="font-mono text-xs font-semibold text-[var(--secondary)] tabular-nums">
              Unit {unitId + 1} · Lesson {unitPos + 1} of {unitLessons.length}
            </p>
            <h2 className="font-display mt-1 text-lg font-bold text-[var(--text-primary)]">
              Practice & test sets
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
              Work through 20 practice questions with hints, then check yourself on a 10-question
              test.
            </p>

            <div className="mt-4 flex flex-col gap-2">
              <a
                href={`#practice-${lessonId}`}
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
              >
                {practiceCourseLabel}
              </a>
              <a
                href={`#test-${lessonId}`}
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] whitespace-nowrap"
              >
                {testCourseLabel}
              </a>
              <button
                type="button"
                onClick={handlePrintWorksheet}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] whitespace-nowrap"
              >
                <Printer className="h-4 w-4 text-[var(--secondary)]" aria-hidden="true" />
                <span>Print 10-question worksheet</span>
              </button>
              <a
                href={`#unit-${unitId}`}
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-transparent px-4 py-2 text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] whitespace-nowrap"
              >
                {unitPos === unitLessons.length - 1
                  ? `Take Unit ${unitId + 1} mastery test`
                  : `See Unit ${unitId + 1}`}
              </a>
            </div>
          </section>

          {/* Area Key Formulas Reference + Inline Memorize Toggle */}
          {trackFormulas.length > 0 && (
            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Key formulas
                </h2>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setHideFormulas((prev) => !prev);
                      setRevealedFormulaIds({});
                    }}
                    aria-pressed={hideFormulas}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] hover:underline whitespace-nowrap"
                  >
                    {hideFormulas ? (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Show all</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Quiz me</span>
                      </>
                    )}
                  </button>
                  <a
                    href={`#memorize-${track.id}`}
                    className="text-xs font-bold text-[var(--secondary)] underline-offset-4 hover:underline whitespace-nowrap"
                  >
                    Memorize →
                  </a>
                </div>
              </div>
              <ul className="mt-2 divide-y divide-[var(--border-hairline)]">
                {trackFormulas.map((f) => {
                  const isHidden = hideFormulas && !revealedFormulaIds[f.id];
                  return (
                    <li key={f.id} className="py-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--text-primary)]">{f.name}</span>
                        {hideFormulas && (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedFormulaIds((prev) => ({ ...prev, [f.id]: !prev[f.id] }))
                            }
                            className="font-mono text-[11px] font-bold text-[var(--accent)] hover:underline"
                          >
                            {isHidden ? 'Peek' : 'Hide'}
                          </button>
                        )}
                      </div>
                      {isHidden ? (
                        <p className="mt-1 rounded bg-[var(--bg-inset)] px-2.5 py-1.5 text-[11px] italic text-[var(--text-muted)]">
                          Try recalling the formula before clicking Peek.
                        </p>
                      ) : (
                        <span className="font-mono mt-0.5 block font-bold text-[var(--accent)] tabular-nums">
                          {f.expression}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </aside>
      </div>
      </div>

      {/* Printable 10-Question Paper Worksheet + Answer Key */}
      <section aria-label="Printable worksheet" className="hidden print:block">
        <div className="border-b border-slate-300 pb-3">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-600">
            Math Compass · {track.name} · Unit {unitId + 1}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold text-slate-900">
            {lesson.title} — Practice Worksheet
          </h1>
          <p className="mt-1 text-xs text-slate-600">{lesson.idea}</p>
          {lessonGuide && (
            <div className="mt-3 rounded border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              <p className="font-bold text-slate-900">Quick lesson steps</p>
              <ol className="mt-1 list-decimal space-y-0.5 pl-4">
                {lessonGuide.steps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <ol className="mt-5 space-y-5">
          {worksheetProblems.map((p, idx) => (
            <li key={idx} className="border-b border-slate-200 pb-4">
              <p className="text-sm font-bold text-slate-900">
                {idx + 1}. {p.prompt}
              </p>
              <div className="mt-5 h-5 border-b border-dashed border-slate-300" />
            </li>
          ))}
        </ol>

        <div className="mt-8 border-t-2 border-slate-400 pt-4">
          <h2 className="font-display text-sm font-bold text-slate-900">Answer key</h2>
          <ol className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-xs text-slate-700">
            {worksheetProblems.map((p, idx) => (
              <li key={idx}>
                {idx + 1}. {p.answer}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
