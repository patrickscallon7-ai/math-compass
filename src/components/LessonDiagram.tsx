import { LESSONS } from '../math/curriculum';

interface LessonDiagramProps {
  lessonId: number;
  prompt?: string;
}

function extractNumbers(text?: string): number[] {
  if (!text) return [];
  const matches = text.match(/-?\d+(?:\.\d+)?/g);
  if (!matches) return [];
  return matches.map(Number).filter((n) => Number.isFinite(n));
}

export function hasLessonDiagram(lessonId: number): boolean {
  const lesson = LESSONS[lessonId];
  if (!lesson) return false;
  return (
    lessonId === 10 ||
    lesson.trackId === 3 ||
    lesson.trackId === 4 ||
    lesson.trackId === 5 ||
    lesson.trackId === 6 ||
    lesson.trackId === 8
  );
}

export function LessonDiagram({ lessonId, prompt }: LessonDiagramProps) {
  const lesson = LESSONS[lessonId];
  if (!lesson || !hasLessonDiagram(lessonId)) return null;

  const nums = extractNumbers(prompt);

  // Ratio bar diagram (Lesson 10: Ratios and unit rates)
  if (lessonId === 10) {
    const a = nums[0] ?? 3;
    const b = nums[1] ?? 5;
    return (
      <figure className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3.5">
        <figcaption className="font-mono text-[11px] font-semibold text-[var(--secondary)]">
          Visual ratio model
        </figcaption>
        <svg viewBox="0 0 340 102" className="mt-2 h-auto w-full max-w-[340px]" role="img" aria-label="Ratio bar diagram">
          <rect x="20" y="14" width="140" height="24" rx="4" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.5" />
          <text x="90" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e3a8a" fontFamily="monospace">
            Part A: {a}
          </text>
          <rect x="170" y="14" width="150" height="24" rx="4" fill="#ccfbf1" stroke="#0f766e" strokeWidth="1.5" />
          <text x="245" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill="#134e4a" fontFamily="monospace">
            Part B: {b}
          </text>
          <path d="M20 54 H320" stroke="#64748b" strokeDasharray="3 4" />
          <text x="170" y="72" textAnchor="middle" fontSize="11" fill="#475569" fontFamily="monospace">
            Equivalent ratios multiply or divide
          </text>
          <text x="170" y="88" textAnchor="middle" fontSize="11" fill="#475569" fontFamily="monospace">
            both parts by the same factor (× k)
          </text>
        </svg>
      </figure>
    );
  }

  // Geometry diagrams (Track 4: lessons 16, 17, 18, 39, 40)
  if (lesson.trackId === 4) {
    // Lesson 16: Area of triangles
    if (lessonId === 16) {
      const base = nums[0] ?? 'b';
      const height = nums[1] ?? 'h';
      return (
        <figure className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3.5">
          <figcaption className="font-mono text-[11px] font-semibold text-[var(--secondary)]">
            Triangle base & perpendicular height
          </figcaption>
          <svg viewBox="0 0 340 135" className="mt-2 h-auto w-full max-w-[340px]" role="img" aria-label="Triangle showing base and perpendicular height">
            <polygon points="45,108 215,108 120,24" fill="#e0e7ff" fillOpacity="0.45" stroke="#1d4ed8" strokeWidth="2" />
            <line x1="120" y1="24" x2="120" y2="108" stroke="#0f766e" strokeDasharray="4 3" strokeWidth="1.8" />
            <rect x="120" y="96" width="11" height="12" fill="none" stroke="#0f766e" strokeWidth="1.5" />
            <text x="130" y="125" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a" fontFamily="monospace">
              base = {base}
            </text>
            <text x="136" y="72" fontSize="11" fontWeight="700" fill="#0f766e" fontFamily="monospace">
              h = {height}
            </text>
            <text x="228" y="70" fontSize="11" fontWeight="700" fill="#1d4ed8" fontFamily="monospace">
              Area = ½ × b × h
            </text>
          </svg>
        </figure>
      );
    }

    // Lesson 18: The Pythagorean theorem
    if (lessonId === 18) {
      const a = nums[0] ?? 'a';
      const b = nums[1] ?? 'b';
      return (
        <figure className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3.5">
          <figcaption className="font-mono text-[11px] font-semibold text-[var(--secondary)]">
            Right triangle · Pythagorean theorem
          </figcaption>
          <svg viewBox="0 0 340 140" className="mt-2 h-auto w-full max-w-[340px]" role="img" aria-label="Right triangle labeled a, b, and hypotenuse c">
            <polygon points="75,112 225,112 75,26" fill="#e0e7ff" fillOpacity="0.45" stroke="#1d4ed8" strokeWidth="2" />
            <rect x="75" y="98" width="14" height="14" fill="none" stroke="#0f766e" strokeWidth="1.75" />
            <text x="64" y="72" textAnchor="end" fontSize="12" fontWeight="700" fill="#0f172a" fontFamily="monospace">
              a = {a}
            </text>
            <text x="150" y="130" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a" fontFamily="monospace">
              b = {b}
            </text>
            <text x="176" y="48" fontSize="12" fontWeight="700" fill="#0f766e" fontFamily="monospace">
              c (hypotenuse)
            </text>
            <text x="176" y="66" fontSize="11" fontWeight="600" fill="#1d4ed8" fontFamily="monospace">
              a² + b² = c²
            </text>
          </svg>
        </figure>
      );
    }

    // Lesson 39: Circles: circumference and area
    if (lessonId === 39) {
      const r = nums[0] ?? 'r';
      return (
        <figure className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3.5">
          <figcaption className="font-mono text-[11px] font-semibold text-[var(--secondary)]">
            Circle radius, circumference & area
          </figcaption>
          <svg viewBox="0 0 340 135" className="mt-2 h-auto w-full max-w-[340px]" role="img" aria-label="Circle diagram with radius r">
            <circle cx="105" cy="68" r="50" fill="#e0e7ff" fillOpacity="0.4" stroke="#1d4ed8" strokeWidth="2" />
            <line x1="105" y1="68" x2="155" y2="68" stroke="#0f766e" strokeWidth="2.2" />
            <circle cx="105" cy="68" r="3.5" fill="#0f172a" />
            <text x="130" y="60" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f766e" fontFamily="monospace">
              r = {r}
            </text>
            <text x="178" y="58" fontSize="11" fontWeight="700" fill="#1d4ed8" fontFamily="monospace">
              C = 2πr
            </text>
            <text x="178" y="78" fontSize="11" fontWeight="700" fill="#0f766e" fontFamily="monospace">
              A = πr²
            </text>
          </svg>
        </figure>
      );
    }

    // Lesson 40: Volume of prisms and cylinders
    if (lessonId === 40) {
      const l = nums[0] ?? 'l';
      const w = nums[1] ?? 'w';
      const h = nums[2] ?? 'h';
      return (
        <figure className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3.5">
          <figcaption className="font-mono text-[11px] font-semibold text-[var(--secondary)]">
            3D Rectangular prism
          </figcaption>
          <svg viewBox="0 0 340 135" className="mt-2 h-auto w-full max-w-[340px]" role="img" aria-label="3D rectangular prism with length, width, height">
            <polygon points="65,50 175,50 175,110 65,110" fill="#dbeafe" fillOpacity="0.55" stroke="#1d4ed8" strokeWidth="1.8" />
            <polygon points="65,50 102,24 212,24 175,50" fill="#ccfbf1" fillOpacity="0.55" stroke="#1d4ed8" strokeWidth="1.8" />
            <polygon points="175,50 212,24 212,84 175,110" fill="#e2e8f0" fillOpacity="0.6" stroke="#1d4ed8" strokeWidth="1.8" />
            <text x="120" y="126" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a" fontFamily="monospace">
              l = {l}
            </text>
            <text x="200" y="106" fontSize="11" fontWeight="700" fill="#0f172a" fontFamily="monospace">
              w = {w}
            </text>
            <text x="54" y="84" textAnchor="end" fontSize="11" fontWeight="700" fill="#0f172a" fontFamily="monospace">
              h = {h}
            </text>
            <text x="235" y="64" fontSize="11" fontWeight="700" fill="#1d4ed8" fontFamily="monospace">
              V = l × w × h
            </text>
          </svg>
        </figure>
      );
    }

    // Lesson 17: Angles in a triangle
    return (
      <figure className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3.5">
        <figcaption className="font-mono text-[11px] font-semibold text-[var(--secondary)]">
          Triangle angle sum = 180°
        </figcaption>
        <svg viewBox="0 0 360 128" className="mt-2 h-auto w-full max-w-[360px]" role="img" aria-label="Triangle with three labeled angles A, B, and C">
          <polygon points="30,104 185,104 95,22" fill="#e0e7ff" fillOpacity="0.45" stroke="#1d4ed8" strokeWidth="2" />
          <text x="52" y="96" fontSize="11" fontWeight="700" fill="#0f766e" fontFamily="monospace">∠A</text>
          <text x="150" y="96" fontSize="11" fontWeight="700" fill="#0f766e" fontFamily="monospace">∠B</text>
          <text x="95" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e" fontFamily="monospace">∠C</text>
          <text x="200" y="68" fontSize="11" fontWeight="700" fill="#1d4ed8" fontFamily="monospace">∠A + ∠B + ∠C = 180°</text>
        </svg>
      </figure>
    );
  }

  // Trigonometry unit circle / SOHCAHTOA (Track 6)
  if (lesson.trackId === 6) {
    return (
      <figure className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3.5">
        <figcaption className="font-mono text-[11px] font-semibold text-[var(--secondary)]">
          Unit circle & trig ratios
        </figcaption>
        <svg viewBox="0 0 360 140" className="mt-2 h-auto w-full max-w-[360px]" role="img" aria-label="Unit circle and triangle showing cos theta and sin theta">
          <line x1="16" y1="72" x2="156" y2="72" stroke="#94a3b8" strokeWidth="1" />
          <line x1="86" y1="12" x2="86" y2="132" stroke="#94a3b8" strokeWidth="1" />
          <circle cx="86" cy="72" r="46" fill="none" stroke="#1d4ed8" strokeWidth="1.8" />
          <line x1="86" y1="72" x2="122" y2="42" stroke="#0f766e" strokeWidth="2.2" />
          <line x1="122" y1="42" x2="122" y2="72" stroke="#b45309" strokeDasharray="3 3" strokeWidth="1.6" />
          <circle cx="122" cy="42" r="3.5" fill="#1d4ed8" />
          <text x="101" y="66" fontSize="11" fontWeight="700" fill="#0f172a" fontFamily="monospace">θ</text>
          <text x="172" y="54" fontSize="11" fontWeight="700" fill="#1d4ed8" fontFamily="monospace">sin θ = Opp / Hyp</text>
          <text x="172" y="74" fontSize="11" fontWeight="700" fill="#0f766e" fontFamily="monospace">cos θ = Adj / Hyp</text>
          <text x="172" y="94" fontSize="11" fontWeight="700" fill="#b45309" fontFamily="monospace">tan θ = Opp / Adj</text>
        </svg>
      </figure>
    );
  }

  // Coordinate plane: Algebra I (linear), Algebra II (parabola / exponential), Calculus (tangent/area)
  const isExponential = lessonId === 20 || lessonId === 21 || lessonId === 42;
  const isParabola = lesson.trackId === 5 && !isExponential;
  const isCalculus = lesson.trackId === 8;
  return (
    <figure className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3.5">
      <figcaption className="font-mono text-[11px] font-semibold text-[var(--secondary)]">
        {isCalculus
          ? 'Curve slope & area under curve'
          : isExponential
            ? 'Exponential growth & logarithms'
            : isParabola
              ? 'Quadratic parabola graph'
              : 'Coordinate plane · slope & intercept'}
      </figcaption>
      <svg viewBox="0 0 360 135" className="mt-2 h-auto w-full max-w-[360px]" role="img" aria-label="Coordinate grid diagram">
        <path d="M40 20 V115 M80 20 V115 M160 20 V115 M200 20 V115 M240 20 V115" stroke="#e2e8f0" strokeWidth="1" />
        <path d="M20 40 H260 M20 68 H260 M20 96 H260" stroke="#e2e8f0" strokeWidth="1" />
        <line x1="20" y1="88" x2="260" y2="88" stroke="#64748b" strokeWidth="1.5" />
        <line x1="120" y1="12" x2="120" y2="125" stroke="#64748b" strokeWidth="1.5" />

        {isExponential ? (
          <>
            <path d="M 30 86 Q 115 84 185 20" fill="none" stroke="#1d4ed8" strokeWidth="2.4" />
            <circle cx="120" cy="70" r="3.5" fill="#0f766e" />
            <text x="195" y="42" fontSize="11" fontWeight="700" fill="#1d4ed8" fontFamily="monospace">y = a · bˣ</text>
            <text x="195" y="60" fontSize="10" fontWeight="600" fill="#0f766e" fontFamily="monospace">log_b(bˣ) = x</text>
          </>
        ) : isParabola ? (
          <>
            <path d="M 62 22 Q 120 132 178 22" fill="none" stroke="#1d4ed8" strokeWidth="2.4" />
            <circle cx="120" cy="77" r="4" fill="#0f766e" />
            <text x="190" y="44" fontSize="11" fontWeight="700" fill="#1d4ed8" fontFamily="monospace">y = ax² + bx + c</text>
            <text x="190" y="62" fontSize="10" fontWeight="600" fill="#0f766e" fontFamily="monospace">vertex & roots</text>
          </>
        ) : isCalculus ? (
          <>
            <path d="M 40 105 C 95 100, 145 30, 235 28 L 235 88 L 40 88 Z" fill="#dbeafe" fillOpacity="0.4" />
            <path d="M 40 105 C 95 100, 145 30, 235 28" fill="none" stroke="#1d4ed8" strokeWidth="2.4" />
            <line x1="95" y1="96" x2="195" y2="28" stroke="#0f766e" strokeWidth="2" strokeDasharray="4 3" />
            <circle cx="145" cy="62" r="4" fill="#0f766e" />
            <text x="242" y="48" fontSize="11" fontWeight="700" fill="#0f766e" fontFamily="monospace">slope = f′(x)</text>
            <text x="242" y="68" fontSize="11" fontWeight="700" fill="#1d4ed8" fontFamily="monospace">area = ∫ f dx</text>
          </>
        ) : (
          <>
            <line x1="45" y1="118" x2="230" y2="24" stroke="#1d4ed8" strokeWidth="2.4" />
            <polyline points="120,80 175,80 175,52" fill="none" stroke="#0f766e" strokeWidth="1.8" strokeDasharray="3 3" />
            <text x="148" y="95" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f766e" fontFamily="monospace">run</text>
            <text x="182" y="70" fontSize="10" fontWeight="700" fill="#0f766e" fontFamily="monospace">rise</text>
            <text x="218" y="42" fontSize="11" fontWeight="700" fill="#1d4ed8" fontFamily="monospace">y = mx + b</text>
          </>
        )}
      </svg>
    </figure>
  );
}
