import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Grid3x3, RotateCcw, Sparkles } from 'lucide-react';
import type { MathCompassToolkit } from '../math/toolkit';

interface TimesTablesViewProps {
  toolkit: MathCompassToolkit;
  onRecordTableQuiz: (table: number, correct: number, total: number) => void;
  onRecordPractice: (count: number) => void;
}

interface QuizQuestion {
  a: number;
  b: number;
}

const TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const QUIZ_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

function buildQuizQuestions(selected: number | 'mixed'): QuizQuestion[] {
  const qs: QuizQuestion[] = [];
  for (let i = 0; i < 10; i += 1) {
    const a =
      selected === 'mixed'
        ? 2 + Math.floor(Math.random() * 11)
        : selected;
    const b = 1 + Math.floor(Math.random() * 12);
    qs.push({ a, b });
  }
  return qs;
}

export function TimesTablesView({
  toolkit,
  onRecordTableQuiz,
  onRecordPractice,
}: TimesTablesViewProps) {
  const [mode, setMode] = useState<'chart' | 'quiz'>('chart');
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number }>({ r: 6, c: 7 });
  const [quizTable, setQuizTable] = useState<number | 'mixed'>(6);
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => buildQuizQuestions(6));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; expected: number } | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const startQuiz = (target: number | 'mixed') => {
    setQuizTable(target);
    setQuestions(buildQuizQuestions(target));
    setIndex(0);
    setAnswer('');
    setFeedback(null);
    setCorrectCount(0);
    setFinished(false);
    setMode('quiz');
  };

  const current = questions[index];

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current || feedback) return;
    const numeric = Number(answer.trim());
    if (!answer.trim() || Number.isNaN(numeric)) return;
    const expected = current.a * current.b;
    const ok = numeric === expected;
    setFeedback({ ok, expected });
    if (ok) setCorrectCount((c) => c + 1);
    onRecordPractice(1);
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      if (typeof quizTable === 'number') {
        onRecordTableQuiz(quizTable, correctCount, questions.length);
      }
      return;
    }
    setIndex((i) => i + 1);
    setAnswer('');
    setFeedback(null);
  };

  const masteredCount = QUIZ_TABLES.filter((t) => {
    const rec = toolkit.tableMastery[t];
    return rec && rec.bestTotal > 0 && rec.bestCorrect / rec.bestTotal >= 0.8;
  }).length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <a
            href="#home"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--secondary)] hover:text-[var(--accent)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Start
          </a>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
            Times Table Trainer
          </h1>
          <p className="mt-1.5 max-w-[60ch] text-sm text-[var(--text-muted)] sm:text-base">
            Explore patterns on the 12×12 multiplication grid or run a calm 10-question quiz on any
            table. Score 8/10 or higher to mark a table mastered.
          </p>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-right shadow-[var(--shadow-card)]">
          <span className="block text-xs text-[var(--text-muted)]">Tables mastered</span>
          <span className="font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums">
            {masteredCount} / {QUIZ_TABLES.length}
          </span>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setMode('chart')}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-bold transition-colors ${
            mode === 'chart'
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text-on-accent)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]'
          }`}
        >
          <Grid3x3 className="h-4 w-4" aria-hidden="true" />
          Interactive 12×12 grid
        </button>
        <button
          type="button"
          onClick={() => setMode('quiz')}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-bold transition-colors ${
            mode === 'quiz'
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text-on-accent)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]'
          }`}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Practice quiz
        </button>
      </div>

      {mode === 'chart' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <section className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)] sm:p-5">
            <div className="min-w-[540px]">
              <table className="w-full border-collapse text-center font-mono text-xs sm:text-sm">
                <thead>
                  <tr>
                    <th className="h-9 w-9 rounded-tl-md bg-[var(--bg-inset)] font-bold text-[var(--secondary)]">
                      ×
                    </th>
                    {TABLES.map((c) => (
                      <th
                        key={c}
                        className={`h-9 font-bold tabular-nums ${
                          selectedCell.c === c
                            ? 'bg-[var(--accent)] text-[var(--text-on-accent)]'
                            : 'bg-[var(--bg-inset)] text-[var(--text-primary)]'
                        }`}
                      >
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {TABLES.map((r) => (
                    <tr key={r}>
                      <th
                        className={`h-9 font-bold tabular-nums ${
                          selectedCell.r === r
                            ? 'bg-[var(--accent)] text-[var(--text-on-accent)]'
                            : 'bg-[var(--bg-inset)] text-[var(--text-primary)]'
                        }`}
                      >
                        {r}
                      </th>
                      {TABLES.map((c) => {
                        const isTarget = selectedCell.r === r && selectedCell.c === c;
                        const isLine = selectedCell.r === r || selectedCell.c === c;
                        return (
                          <td key={c} className="border border-[var(--border-hairline)] p-0">
                            <button
                              type="button"
                              onClick={() => setSelectedCell({ r, c })}
                              aria-label={`${r} times ${c} equals ${r * c}`}
                              className={`h-9 w-full tabular-nums transition-colors ${
                                isTarget
                                  ? 'bg-[var(--accent)] font-bold text-[var(--text-on-accent)]'
                                  : isLine
                                    ? 'bg-[var(--accent)]/12 font-semibold text-[var(--text-primary)]'
                                    : 'text-[var(--text-muted)] hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]'
                              }`}
                            >
                              {r * c}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
              <p className="font-mono text-xs font-semibold text-[var(--secondary)]">Selected fact</p>
              <p className="font-mono mt-2 text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {selectedCell.r} × {selectedCell.c} ={' '}
                <span className="text-[var(--accent)]">{selectedCell.r * selectedCell.c}</span>
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                That’s {selectedCell.r} groups of {selectedCell.c} (or {selectedCell.c} groups of{' '}
                {selectedCell.r}).
              </p>
              <button
                type="button"
                onClick={() => startQuiz(Math.max(2, selectedCell.r))}
                className="mt-4 inline-flex min-h-[40px] w-full items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]"
              >
                Quiz the {Math.max(2, selectedCell.r)}s table
              </button>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Jump to a quiz
              </h2>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {QUIZ_TABLES.map((t) => {
                  const rec = toolkit.tableMastery[t];
                  const isMastered =
                    rec && rec.bestTotal > 0 && rec.bestCorrect / rec.bestTotal >= 0.8;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => startQuiz(t)}
                      className={`inline-flex h-10 items-center justify-center gap-1 rounded-lg border font-mono text-xs font-bold tabular-nums transition-colors ${
                        isMastered
                          ? 'border-[var(--secondary)] bg-[var(--secondary)]/10 text-[var(--secondary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <span>{t}s</span>
                      {isMastered && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => startQuiz('mixed')}
                  className="col-span-4 inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  Mixed tables (2–12)
                </button>
              </div>
            </div>
          </aside>
        </div>
      ) : (
        <section className="mx-auto max-w-[640px] space-y-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
            <span className="font-mono text-xs font-semibold text-[var(--secondary)]">
              {quizTable === 'mixed' ? 'Mixed tables (2–12)' : `${quizTable}s table`}
            </span>
            <span className="font-mono text-xs font-bold text-[var(--text-primary)] tabular-nums">
              {finished ? `Final: ${correctCount}/${questions.length}` : `${index + 1} / ${questions.length}`}
            </span>
          </div>

          {finished ? (
            <div className="space-y-4 py-4 text-center">
              <h2 className="font-display text-3xl font-bold text-[var(--text-primary)]">
                {correctCount >= 8 ? 'Table mastered!' : 'Nice warm-up!'}
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                You answered <strong className="text-[var(--text-primary)]">{correctCount}</strong>{' '}
                out of {questions.length} correctly.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => startQuiz(quizTable)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Try again
                </button>
                <button
                  type="button"
                  onClick={() => setMode('chart')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-5 py-2 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  Back to grid
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleCheck} className="space-y-5">
              <p className="font-mono py-4 text-center text-4xl font-bold text-[var(--text-primary)] tabular-nums sm:text-5xl">
                {current.a} × {current.b} = ?
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="number"
                  inputMode="numeric"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={Boolean(feedback)}
                  placeholder="Type your answer"
                  aria-label="Your answer"
                  className="min-h-[46px] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 font-mono text-lg font-bold text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
                {!feedback ? (
                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[var(--accent)] px-6 py-2 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]"
                  >
                    Check answer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[var(--accent)] px-6 py-2 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]"
                  >
                    {index + 1 >= questions.length ? 'See score' : 'Next fact →'}
                  </button>
                )}
              </div>

              {feedback && (
                <p
                  role="status"
                  className={`rounded-lg border px-4 py-3 text-sm font-semibold ${
                    feedback.ok
                      ? 'border-[var(--secondary)]/40 bg-[var(--secondary)]/10 text-[var(--secondary)]'
                      : 'border-[var(--warn)]/40 bg-[var(--warn)]/10 text-[var(--warn)]'
                  }`}
                >
                  {feedback.ok
                    ? `Correct! ${current.a} × ${current.b} = ${feedback.expected}.`
                    : `Not quite — ${current.a} × ${current.b} = ${feedback.expected}.`}
                </p>
              )}
            </form>
          )}
        </section>
      )}
    </div>
  );
}
