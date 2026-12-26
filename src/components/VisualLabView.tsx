import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { gcd } from '../math/utils';

export function VisualLabView() {
  // Fraction bar comparator state
  const [numA, setNumA] = useState(2);
  const [denA, setDenA] = useState(4);
  const [numB, setNumB] = useState(3);
  const [denB, setDenB] = useState(6);

  // Number line explorer state
  const [startPos, setStartPos] = useState(-3);
  const [jump, setJump] = useState(7);

  const valA = numA / denA;
  const valB = numB / denB;
  const gA = gcd(numA, denA);
  const gB = gcd(numB, denB);
  const symbol =
    Math.abs(valA - valB) < 1e-9 ? '=' : valA > valB ? '>' : '<';

  const endPos = startPos + jump;
  const lineMin = -12;
  const lineMax = 12;
  const toPercent = (n: number) => ((n - lineMin) / (lineMax - lineMin)) * 100;
  const ticks = Array.from({ length: 25 }, (_, i) => lineMin + i);

  return (
    <div className="space-y-8">
      <header className="border-b border-[var(--border-subtle)] pb-4">
        <a
          href="#home"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--secondary)] hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Start
        </a>
        <h1 className="font-display mt-2 text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
          Visual Math Lab
        </h1>
        <p className="mt-1.5 max-w-[60ch] text-sm text-[var(--text-muted)] sm:text-base">
          See how math actually works with interactive fraction bars and a positive/negative number
          line. Slide any value to watch equivalence and jumps update live.
        </p>
      </header>

      {/* Lab 1: Fraction Bar Comparator */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <p className="font-mono text-xs font-semibold text-[var(--secondary)]">Lab 01</p>
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              Fraction bar comparator
            </h2>
          </div>
          <p className="font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {numA}/{denA}{' '}
            <span className="text-[var(--accent)]">{symbol}</span>{' '}
            {numB}/{denB}
          </p>
        </div>

        <div className="mt-6 space-y-6">
          {/* Fraction A */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                First fraction:{' '}
                <span className="font-mono text-[var(--accent)]">
                  {numA}/{denA}
                </span>
                <span className="ml-2 font-mono text-xs font-normal text-[var(--text-muted)]">
                  ({Math.round(valA * 1000) / 10}% · {valA.toFixed(3)} · simplified {numA / gA}/
                  {denA / gA})
                </span>
              </p>
              <div className="flex items-center gap-4 text-xs">
                <label className="flex items-center gap-2 font-semibold text-[var(--text-muted)]">
                  Top
                  <input
                    type="range"
                    min={0}
                    max={denA}
                    value={numA}
                    onChange={(e) => setNumA(Number(e.target.value))}
                    className="w-24 accent-[var(--accent)]"
                  />
                </label>
                <label className="flex items-center gap-2 font-semibold text-[var(--text-muted)]">
                  Bottom
                  <input
                    type="range"
                    min={1}
                    max={12}
                    value={denA}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setDenA(next);
                      setNumA((prev) => Math.min(prev, next));
                    }}
                    className="w-24 accent-[var(--accent)]"
                  />
                </label>
              </div>
            </div>

            <div
              role="img"
              aria-label={`Fraction bar showing ${numA} out of ${denA} shaded`}
              className="flex h-12 w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)]"
            >
              {Array.from({ length: denA }, (_, i) => (
                <div
                  key={i}
                  className={`flex-1 border-r border-[var(--bg-surface)] last:border-r-0 transition-colors ${
                    i < numA ? 'bg-[var(--accent)]' : 'bg-transparent'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Fraction B */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                Second fraction:{' '}
                <span className="font-mono text-[var(--secondary)]">
                  {numB}/{denB}
                </span>
                <span className="ml-2 font-mono text-xs font-normal text-[var(--text-muted)]">
                  ({Math.round(valB * 1000) / 10}% · {valB.toFixed(3)} · simplified {numB / gB}/
                  {denB / gB})
                </span>
              </p>
              <div className="flex items-center gap-4 text-xs">
                <label className="flex items-center gap-2 font-semibold text-[var(--text-muted)]">
                  Top
                  <input
                    type="range"
                    min={0}
                    max={denB}
                    value={numB}
                    onChange={(e) => setNumB(Number(e.target.value))}
                    className="w-24 accent-[var(--secondary)]"
                  />
                </label>
                <label className="flex items-center gap-2 font-semibold text-[var(--text-muted)]">
                  Bottom
                  <input
                    type="range"
                    min={1}
                    max={12}
                    value={denB}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setDenB(next);
                      setNumB((prev) => Math.min(prev, next));
                    }}
                    className="w-24 accent-[var(--secondary)]"
                  />
                </label>
              </div>
            </div>

            <div
              role="img"
              aria-label={`Fraction bar showing ${numB} out of ${denB} shaded`}
              className="flex h-12 w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)]"
            >
              {Array.from({ length: denB }, (_, i) => (
                <div
                  key={i}
                  className={`flex-1 border-r border-[var(--bg-surface)] last:border-r-0 transition-colors ${
                    i < numB ? 'bg-[var(--secondary)]' : 'bg-transparent'
                  }`}
                />
              ))}
            </div>
          </div>

          <p className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-4 py-3 text-sm text-[var(--text-primary)]">
            {symbol === '='
              ? `${numA}/${denA} and ${numB}/${denB} are equivalent fractions — they fill the exact same length of the whole bar!`
              : symbol === '>'
                ? `${numA}/${denA} is larger than ${numB}/${denB} by ${Math.abs(valA - valB).toFixed(3)} of a whole.`
                : `${numA}/${denA} is smaller than ${numB}/${denB} by ${Math.abs(valA - valB).toFixed(3)} of a whole.`}
          </p>
        </div>
      </section>

      {/* Lab 2: Number Line Jump Explorer */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <p className="font-mono text-xs font-semibold text-[var(--secondary)]">Lab 02</p>
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              Number line jump explorer
            </h2>
          </div>
          <p className="font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {startPos} {jump >= 0 ? `+ ${jump}` : `− ${Math.abs(jump)}`} ={' '}
            <span className="text-[var(--accent)]">{endPos}</span>
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-4">
            <span className="flex justify-between text-xs font-bold text-[var(--text-primary)]">
              <span>Start number</span>
              <span className="font-mono tabular-nums text-[var(--secondary)]">{startPos}</span>
            </span>
            <input
              type="range"
              min={-8}
              max={8}
              value={startPos}
              onChange={(e) => setStartPos(Number(e.target.value))}
              className="w-full accent-[var(--secondary)]"
            />
          </label>

          <label className="space-y-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-4">
            <span className="flex justify-between text-xs font-bold text-[var(--text-primary)]">
              <span>Move (right + / left −)</span>
              <span className="font-mono tabular-nums text-[var(--accent)]">
                {jump >= 0 ? `+${jump}` : jump}
              </span>
            </span>
            <input
              type="range"
              min={-10}
              max={10}
              value={jump}
              onChange={(e) => setJump(Number(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
          </label>
        </div>

        <div className="mt-8 overflow-x-auto pb-2">
          <div className="min-w-[540px] px-4">
            <svg
              viewBox="0 0 800 130"
              className="h-32 w-full"
              role="img"
              aria-label={`Number line jumping from ${startPos} by ${jump} to land at ${endPos}`}
            >
              {/* Main line */}
              <line x1="20" y1="90" x2="780" y2="90" stroke="var(--text-muted)" strokeWidth="2" />
              {/* Ticks */}
              {ticks.map((t) => {
                const x = 20 + (toPercent(t) / 100) * 760;
                const isZero = t === 0;
                return (
                  <g key={t}>
                    <line
                      x1={x}
                      y1={isZero ? 76 : 82}
                      x2={x}
                      y2={isZero ? 104 : 98}
                      stroke={isZero ? 'var(--text-primary)' : 'var(--border-subtle)'}
                      strokeWidth={isZero ? 2.5 : 1.5}
                    />
                    {t % 2 === 0 && (
                      <text
                        x={x}
                        y="120"
                        textAnchor="middle"
                        fill={isZero ? 'var(--text-primary)' : 'var(--text-muted)'}
                        fontSize="11"
                        fontFamily="monospace"
                        fontWeight={isZero ? 'bold' : 'normal'}
                      >
                        {t}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Jump arc */}
              {(() => {
                const clampedEnd = Math.max(lineMin, Math.min(lineMax, endPos));
                const x1 = 20 + (toPercent(startPos) / 100) * 760;
                const x2 = 20 + (toPercent(clampedEnd) / 100) * 760;
                const midX = (x1 + x2) / 2;
                const arcHeight = Math.max(24, Math.min(64, Math.abs(jump) * 6));
                return (
                  <g>
                    {jump !== 0 && (
                      <path
                        d={`M ${x1} 84 Q ${midX} ${84 - arcHeight} ${x2} 84`}
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="3"
                        strokeDasharray="6 4"
                      />
                    )}
                    {jump !== 0 && (
                      <text
                        x={midX}
                        y={Math.max(18, 76 - arcHeight / 1.5)}
                        textAnchor="middle"
                        fill="var(--accent)"
                        fontSize="13"
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        {jump > 0 ? `+${jump}` : jump}
                      </text>
                    )}
                    <circle cx={x1} cy={90} r="7" fill="var(--secondary)" />
                    <circle cx={x2} cy={90} r="8" fill="var(--accent)" stroke="var(--bg-surface)" strokeWidth="2" />
                  </g>
                );
              })()}
            </svg>
          </div>
        </div>
      </section>
    </div>
  );
}
