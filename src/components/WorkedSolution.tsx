import type { MathProblem } from '../math/types';

export function WorkedSolution({ problem }: { problem: MathProblem }) {
  return (
    <div className="my-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-4">
      <h3 className="text-sm font-bold text-[var(--text-primary)]">
        Worked solution ·{' '}
        <span className="font-mono text-[var(--accent)] tabular-nums">{problem.answer}</span>
      </h3>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-[var(--text-muted)]">
        {problem.steps.map((step, idx) => (
          <li key={idx} className="leading-relaxed">
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
