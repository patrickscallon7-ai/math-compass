import type { MathFormula } from './types';
import { fmt, gcd } from './utils';

export const POPULAR_FORMULAS: MathFormula[] = [
  // Track 0: Number sense
  {
    id: 'order-pemdas',
    trackId: 0,
    name: 'Order of Operations (PEMDAS)',
    expression: 'Parentheses → Exponents → Multiply / Divide → Add / Subtract',
    variables: 'Evaluate left-to-right within Multiply/Divide and Add/Subtract',
    whenToUse: 'Whenever an expression combines multiple arithmetic operations.',
    example: '3 + 4 × 2² = 3 + 4 × 4 = 3 + 16 = 19',
    lessonId: 3,
  },
  {
    id: 'gcf-lcm-identity',
    trackId: 0,
    name: 'GCF & LCM Relationship',
    expression: 'LCM(a, b) = (a × b) / GCF(a, b)',
    variables: 'a, b = positive whole numbers · GCF = greatest common factor',
    whenToUse: 'Find least common multiples or common denominators quickly.',
    example: 'For 12 and 18: GCF = 6, so LCM = (12 × 18) / 6 = 36',
    lessonId: 35,
    calculator: {
      fields: [
        { key: 'a', label: 'a', defaultValue: 12 },
        { key: 'b', label: 'b', defaultValue: 18 },
      ],
      compute: ({ a, b }) => {
        const ia = Math.abs(Math.round(a)) || 1;
        const ib = Math.abs(Math.round(b)) || 1;
        const g = gcd(ia, ib);
        const lcm = (ia * ib) / g;
        return {
          result: `GCF = ${g}, LCM = ${lcm}`,
          steps: [
            `GCF(${ia}, ${ib}) = ${g}`,
            `LCM = (${ia} × ${ib}) ÷ ${g} = ${lcm}`,
          ],
        };
      },
    },
  },
  {
    id: 'gauss-sum',
    trackId: 0,
    name: 'Sum of First n Integers',
    expression: 'S = n(n + 1) / 2',
    variables: 'n = positive whole number · S = 1 + 2 + … + n',
    whenToUse: 'Add consecutive whole numbers starting from 1.',
    example: 'Sum of 1 to 100 = 100(101) / 2 = 5,050',
    lessonId: 1,
    calculator: {
      fields: [{ key: 'n', label: 'n', defaultValue: 100 }],
      compute: ({ n }) => {
        const k = Math.max(0, Math.round(n));
        const s = (k * (k + 1)) / 2;
        return {
          result: `${s.toLocaleString('en-US')}`,
          steps: [`S = ${k} × (${k} + 1) ÷ 2`, `S = ${(k * (k + 1)).toLocaleString('en-US')} ÷ 2 = ${s.toLocaleString('en-US')}`],
        };
      },
    },
  },

  // Track 1: Fractions, decimals & percents
  {
    id: 'fraction-add',
    trackId: 1,
    name: 'Adding Unlike Fractions',
    expression: 'a/b + c/d = (ad + bc) / bd',
    variables: 'a, c = numerators · b, d = nonzero denominators',
    whenToUse: 'Combine two fractions with different denominators.',
    example: '1/3 + 1/4 = (4 + 3) / 12 = 7/12',
    lessonId: 5,
  },
  {
    id: 'percent-part',
    trackId: 1,
    name: 'Percent Equation',
    expression: 'Part = (Percent / 100) × Whole',
    variables: 'Percent = rate out of 100 · Whole = base amount',
    whenToUse: 'Calculate discounts, tips, taxes, and shares.',
    example: '20% of $80 = 0.20 × 80 = $16',
    lessonId: 8,
    calculator: {
      fields: [
        { key: 'pct', label: 'Percent (%)', defaultValue: 20 },
        { key: 'whole', label: 'Whole', defaultValue: 80 },
      ],
      compute: ({ pct, whole }) => {
        const part = (pct / 100) * whole;
        return {
          result: `${fmt(part)}`,
          steps: [`(${pct} ÷ 100) × ${whole} = ${fmt(pct / 100)} × ${whole} = ${fmt(part)}`],
        };
      },
    },
  },
  {
    id: 'percent-change',
    trackId: 1,
    name: 'Percent Change',
    expression: 'Change % = ((New − Old) / Old) × 100',
    variables: 'Old = starting value · New = ending value',
    whenToUse: 'Measure how much a price, score, or quantity grew or shrank.',
    example: 'From 50 to 65: ((65 − 50) / 50) × 100 = +30%',
    lessonId: 37,
    calculator: {
      fields: [
        { key: 'oldVal', label: 'Old', defaultValue: 50 },
        { key: 'newVal', label: 'New', defaultValue: 65 },
      ],
      compute: ({ oldVal, newVal }) => {
        if (oldVal === 0) return { result: 'Undefined (Old = 0)', steps: ['Old value cannot be zero.'] };
        const pct = ((newVal - oldVal) / oldVal) * 100;
        return {
          result: `${pct >= 0 ? '+' : ''}${fmt(pct)}%`,
          steps: [
            `Difference = ${newVal} − ${oldVal} = ${fmt(newVal - oldVal)}`,
            `(${fmt(newVal - oldVal)} ÷ ${oldVal}) × 100 = ${fmt(pct)}%`,
          ],
        };
      },
    },
  },

  // Track 2: Pre-algebra, ratios & proportions
  {
    id: 'ratios-proportions',
    trackId: 2,
    name: 'Ratios & Proportions',
    expression: 'a / b = c / x   →   a · x = b · c   →   x = (b · c) / a',
    variables: 'a : b and c : x = equivalent ratios (with a, b ≠ 0)',
    whenToUse: 'Scale recipes, maps, speeds, and equivalent ratios using cross-multiplication.',
    example: '3 / 5 = 12 / x → 3x = 60 → x = 20',
    lessonId: 10,
    calculator: {
      fields: [
        { key: 'a', label: 'a', defaultValue: 3 },
        { key: 'b', label: 'b', defaultValue: 5 },
        { key: 'c', label: 'c', defaultValue: 12 },
      ],
      compute: ({ a, b, c }) => {
        if (a === 0) return { result: 'Undefined (a = 0)', steps: ['First term a cannot be zero.'] };
        const x = (b * c) / a;
        return {
          result: `x = ${fmt(x)}`,
          steps: [
            `Cross-multiply: ${a}x = ${b} × ${c} = ${fmt(b * c)}`,
            `Divide by ${a}: x = ${fmt(b * c)} ÷ ${a} = ${fmt(x)}`,
          ],
        };
      },
    },
  },
  {
    id: 'rate-distance',
    trackId: 2,
    name: 'Distance, Rate & Time',
    expression: 'd = r × t',
    variables: 'd = distance · r = rate (speed) · t = time',
    whenToUse: 'Relate speed, travel time, and distance covered.',
    example: '60 mph for 2.5 hours → d = 60 × 2.5 = 150 miles',
    lessonId: 10,
    calculator: {
      fields: [
        { key: 'r', label: 'Rate (r)', defaultValue: 60 },
        { key: 't', label: 'Time (t)', defaultValue: 2.5 },
      ],
      compute: ({ r, t }) => ({
        result: `${fmt(r * t)}`,
        steps: [`d = ${r} × ${t} = ${fmt(r * t)}`],
      }),
    },
  },
  {
    id: 'exponent-rules',
    trackId: 2,
    name: 'Laws of Exponents',
    expression: 'aᵐ · aⁿ = aᵐ⁺ⁿ  |  (aᵐ)ⁿ = aᵐⁿ  |  a⁻ⁿ = 1 / aⁿ',
    variables: 'a = nonzero base · m, n = exponents',
    whenToUse: 'Simplify products, powers, and negative exponents.',
    example: '2³ × 2⁴ = 2⁷ = 128',
    lessonId: 11,
  },
  {
    id: 'scientific-notation',
    trackId: 2,
    name: 'Scientific Notation',
    expression: 'N = a × 10ⁿ   (1 ≤ |a| < 10)',
    variables: 'a = coefficient · n = integer power of 10',
    whenToUse: 'Write very large or very small measurements compactly.',
    example: '4,500,000 = 4.5 × 10⁶',
    lessonId: 36,
  },

  // Track 3: Algebra I
  {
    id: 'slope-two-points',
    trackId: 3,
    name: 'Slope of a Line',
    expression: 'm = (y₂ − y₁) / (x₂ − x₁)',
    variables: '(x₁, y₁), (x₂, y₂) = two points on the line · m = slope',
    whenToUse: 'Find steepness and direction between any two points.',
    example: 'From (1, 2) to (4, 11): m = (11 − 2) / (4 − 1) = 3',
    lessonId: 13,
    calculator: {
      fields: [
        { key: 'x1', label: 'x₁', defaultValue: 1 },
        { key: 'y1', label: 'y₁', defaultValue: 2 },
        { key: 'x2', label: 'x₂', defaultValue: 4 },
        { key: 'y2', label: 'y₂', defaultValue: 11 },
      ],
      compute: ({ x1, y1, x2, y2 }) => {
        const dx = x2 - x1;
        const dy = y2 - y1;
        if (dx === 0) {
          return { result: 'Undefined (vertical line)', steps: [`Δx = ${x2} − ${x1} = 0`] };
        }
        return {
          result: `${fmt(dy / dx)}`,
          steps: [`Δy = ${y2} − ${y1} = ${fmt(dy)}`, `Δx = ${x2} − ${x1} = ${fmt(dx)}`, `m = ${fmt(dy)} ÷ ${fmt(dx)} = ${fmt(dy / dx)}`],
        };
      },
    },
  },
  {
    id: 'slope-intercept',
    trackId: 3,
    name: 'Slope-Intercept Form',
    expression: 'y = mx + b',
    variables: 'm = slope · b = y-intercept · (x, y) = point on the line',
    whenToUse: 'Graph a line quickly or model steady linear growth.',
    example: 'y = 2x + 5 starts at (0, 5) and rises 2 per unit right.',
    lessonId: 14,
  },
  {
    id: 'difference-squares',
    trackId: 3,
    name: 'Difference of Squares',
    expression: 'a² − b² = (a − b)(a + b)',
    variables: 'a, b = algebraic terms or numbers',
    whenToUse: 'Factor expressions or compute mental products fast.',
    example: '53² − 47² = (53 − 47)(53 + 47) = 6 × 100 = 600',
    lessonId: 19,
  },

  // Track 4: Geometry
  {
    id: 'pythagorean',
    trackId: 4,
    name: 'Pythagorean Theorem',
    expression: 'a² + b² = c²',
    variables: 'a, b = legs · c = hypotenuse (opposite the 90° angle)',
    whenToUse: 'Find a missing side of any right triangle.',
    example: 'Legs 6 and 8 → c = √(36 + 64) = √100 = 10',
    lessonId: 18,
    calculator: {
      fields: [
        { key: 'a', label: 'Leg a', defaultValue: 6 },
        { key: 'b', label: 'Leg b', defaultValue: 8 },
      ],
      compute: ({ a, b }) => {
        const cSq = a * a + b * b;
        const c = Math.sqrt(cSq);
        return {
          result: `c = ${fmt(c)}`,
          steps: [`c² = ${a}² + ${b}² = ${fmt(a * a)} + ${fmt(b * b)} = ${fmt(cSq)}`, `c = √${fmt(cSq)} = ${fmt(c)}`],
        };
      },
    },
  },
  {
    id: 'circle-area-circ',
    trackId: 4,
    name: 'Circle Area & Circumference',
    expression: 'A = πr²   |   C = 2πr',
    variables: 'r = radius · π ≈ 3.14159',
    whenToUse: 'Measure the perimeter or interior area of any circle.',
    example: 'r = 5 → A = 25π ≈ 78.54, C = 10π ≈ 31.42',
    lessonId: 39,
    calculator: {
      fields: [{ key: 'r', label: 'Radius (r)', defaultValue: 5 }],
      compute: ({ r }) => {
        const radius = Math.abs(r);
        const area = Math.PI * radius * radius;
        const circ = 2 * Math.PI * radius;
        return {
          result: `A ≈ ${fmt(area)} (${fmt(radius * radius)}π) · C ≈ ${fmt(circ)}`,
          steps: [
            `Area = π × ${radius}² = ${fmt(radius * radius)}π ≈ ${fmt(area)}`,
            `Circumference = 2π × ${radius} = ${fmt(2 * radius)}π ≈ ${fmt(circ)}`,
          ],
        };
      },
    },
  },
  {
    id: 'triangle-area',
    trackId: 4,
    name: 'Area of a Triangle & Angle Sum',
    expression: 'A = ½bh   |   ∠A + ∠B + ∠C = 180°',
    variables: 'b = base · h = perpendicular height',
    whenToUse: 'Compute triangle area or solve for an unknown interior angle.',
    example: 'Base 10, height 6 → A = ½(10)(6) = 30',
    lessonId: 16,
  },
  {
    id: 'cylinder-volume',
    trackId: 4,
    name: 'Volume of a Cylinder & Sphere',
    expression: 'V_cyl = πr²h   |   V_sphere = (4/3)πr³',
    variables: 'r = radius · h = height',
    whenToUse: 'Find 3D capacity for pipes, tanks, cans, and balls.',
    example: 'Cylinder r = 3, h = 5 → V = π(9)(5) = 45π',
    lessonId: 40,
  },

  // Track 5: Algebra II
  {
    id: 'quadratic-formula',
    trackId: 5,
    name: 'Quadratic Formula',
    expression: 'x = (−b ± √(b² − 4ac)) / (2a)',
    variables: 'ax² + bx + c = 0 (with a ≠ 0) · Δ = b² − 4ac',
    whenToUse: 'Solve any quadratic equation, whether or not it factors cleanly.',
    example: 'x² − 5x + 6 = 0 → x = (5 ± √(25 − 24)) / 2 → x = 3 or 2',
    lessonId: 41,
    calculator: {
      fields: [
        { key: 'a', label: 'a', defaultValue: 1 },
        { key: 'b', label: 'b', defaultValue: -5 },
        { key: 'c', label: 'c', defaultValue: 6 },
      ],
      compute: ({ a, b, c }) => {
        if (a === 0) return { result: 'Not quadratic (a = 0)', steps: ['Coefficient a must be nonzero.'] };
        const disc = b * b - 4 * a * c;
        if (disc < 0) {
          const real = -b / (2 * a);
          const imag = Math.sqrt(-disc) / (2 * a);
          return {
            result: `${fmt(real)} ± ${fmt(imag)}i`,
            steps: [`Discriminant Δ = ${fmt(disc)} < 0 (complex roots)`, `x = ${fmt(real)} ± ${fmt(imag)}i`],
          };
        }
        const root1 = (-b + Math.sqrt(disc)) / (2 * a);
        const root2 = (-b - Math.sqrt(disc)) / (2 * a);
        return {
          result: disc === 0 ? `x = ${fmt(root1)}` : `x = ${fmt(root1)}, ${fmt(root2)}`,
          steps: [
            `Δ = (${b})² − 4(${a})(${c}) = ${fmt(disc)}`,
            `x = (${fmt(-b)} ± √${fmt(disc)}) ÷ ${fmt(2 * a)}`,
          ],
        };
      },
    },
  },
  {
    id: 'compound-interest',
    trackId: 5,
    name: 'Compound Interest',
    expression: 'A = P(1 + r/n)^(nt)',
    variables: 'P = principal · r = annual rate (decimal) · n = compounds/yr · t = years',
    whenToUse: 'Model savings growth, loans, and exponential growth.',
    example: '$1,000 at 5% compounded yearly for 3 yrs → 1000(1.05)³ = $1,157.63',
    lessonId: 42,
    calculator: {
      fields: [
        { key: 'P', label: 'Principal ($)', defaultValue: 1000 },
        { key: 'r', label: 'Rate (%)', defaultValue: 5 },
        { key: 't', label: 'Years (t)', defaultValue: 3 },
      ],
      compute: ({ P, r, t }) => {
        const rate = r / 100;
        const amount = P * (1 + rate) ** t;
        return {
          result: `$${amount.toFixed(2)}`,
          steps: [`A = ${P} × (1 + ${fmt(rate)})^${t}`, `A = $${amount.toFixed(2)}`],
        };
      },
    },
  },
  {
    id: 'logarithm-laws',
    trackId: 5,
    name: 'Logarithm Identity & Change of Base',
    expression: 'log_b(xy) = log_b(x) + log_b(y)   |   log_b(x) = ln(x) / ln(b)',
    variables: 'b > 0, b ≠ 1 · x, y > 0',
    whenToUse: 'Solve for unknown exponents and evaluate any log base on a calculator.',
    example: 'log₂(32) = ln(32) / ln(2) = 5',
    lessonId: 20,
  },

  // Track 6: Trigonometry & precalculus
  {
    id: 'soh-cah-toa',
    trackId: 6,
    name: 'Right-Triangle Trig (SOH-CAH-TOA)',
    expression: 'sin θ = Opp/Hyp  |  cos θ = Adj/Hyp  |  tan θ = Opp/Adj',
    variables: 'Opp = opposite side · Adj = adjacent side · Hyp = hypotenuse',
    whenToUse: 'Find angles or side lengths in right triangles.',
    example: '3-4-5 triangle: sin θ = 3/5, cos θ = 4/5, tan θ = 3/4',
    lessonId: 22,
  },
  {
    id: 'pythagorean-trig',
    trackId: 6,
    name: 'Pythagorean Trig Identity',
    expression: 'sin² θ + cos² θ = 1',
    variables: 'θ = any real angle',
    whenToUse: 'Convert between sine and cosine or simplify trig expressions.',
    example: 'If sin θ = 3/5, then cos² θ = 1 − 9/25 = 16/25 → cos θ = ±4/5',
    lessonId: 22,
  },
  {
    id: 'distance-midpoint',
    trackId: 6,
    name: 'Distance & Midpoint Formulas',
    expression: 'd = √((x₂ − x₁)² + (y₂ − y₁)²)   |   M = ((x₁+x₂)/2, (y₁+y₂)/2)',
    variables: '(x₁, y₁), (x₂, y₂) = endpoints in the coordinate plane',
    whenToUse: 'Measure segment lengths and locate exact centers.',
    example: 'From (1, 2) to (4, 6): d = √(3² + 4²) = 5, M = (2.5, 4)',
    lessonId: 44,
  },
  {
    id: 'law-of-cosines',
    trackId: 6,
    name: 'Law of Cosines',
    expression: 'c² = a² + b² − 2ab cos(C)',
    variables: 'a, b, c = triangle sides · C = angle opposite side c',
    whenToUse: 'Solve any triangle (not just right triangles) given SAS or SSS.',
    example: 'When C = 90°, cos(90°) = 0, reducing directly to a² + b² = c².',
    lessonId: 43,
  },

  // Track 7: Probability & statistics
  {
    id: 'mean-std-dev',
    trackId: 7,
    name: 'Mean & Standard Deviation',
    expression: 'μ = (Σxᵢ) / N   |   σ = √(Σ(xᵢ − μ)² / N)',
    variables: 'xᵢ = data values · N = count · μ = mean · σ = standard deviation',
    whenToUse: 'Summarize the center and typical spread of a dataset.',
    example: 'For 4, 6, 8: μ = 6, deviations are −2, 0, +2 → σ = √(8/3) ≈ 1.63',
    lessonId: 45,
  },
  {
    id: 'conditional-bayes',
    trackId: 7,
    name: 'Conditional Probability & Bayes’ Theorem',
    expression: 'P(A | B) = P(A ∩ B) / P(B) = P(B | A) · P(A) / P(B)',
    variables: 'P(A | B) = probability of A given B occurred',
    whenToUse: 'Update likelihoods when new evidence B is known.',
    example: '30% of emails are spam; 90% of spam has links → update probability when a link appears.',
    lessonId: 46,
  },
  {
    id: 'z-score',
    trackId: 7,
    name: 'Z-Score (Standardization)',
    expression: 'z = (x − μ) / σ',
    variables: 'x = observation · μ = mean · σ = standard deviation',
    whenToUse: 'Compare values across different scales by counting standard deviations from the mean.',
    example: 'Score 85 with μ = 75, σ = 5 → z = (85 − 75) / 5 = +2.0',
    lessonId: 27,
    calculator: {
      fields: [
        { key: 'x', label: 'Value (x)', defaultValue: 85 },
        { key: 'mu', label: 'Mean (μ)', defaultValue: 75 },
        { key: 'sigma', label: 'Std Dev (σ)', defaultValue: 5 },
      ],
      compute: ({ x, mu, sigma }) => {
        if (sigma === 0) return { result: 'Undefined (σ = 0)', steps: ['Standard deviation cannot be zero.'] };
        const z = (x - mu) / sigma;
        return {
          result: `z = ${fmt(z)}`,
          steps: [`z = (${x} − ${mu}) ÷ ${sigma} = ${fmt(x - mu)} ÷ ${sigma} = ${fmt(z)}`],
        };
      },
    },
  },

  // Track 8: Calculus
  {
    id: 'power-rule',
    trackId: 8,
    name: 'Derivative Power Rule',
    expression: 'd/dx [xⁿ] = n · xⁿ⁻¹',
    variables: 'n = any real constant exponent',
    whenToUse: 'Differentiate polynomials, roots (x¹/²), and reciprocals (x⁻¹).',
    example: 'd/dx [5x³] = 15x²',
    lessonId: 29,
  },
  {
    id: 'product-chain-rule',
    trackId: 8,
    name: 'Product & Chain Rules',
    expression: '(fg)′ = f′g + fg′   |   [f(g(x))]′ = f′(g(x)) · g′(x)',
    variables: 'f, g = differentiable functions',
    whenToUse: 'Differentiate multiplied functions or nested composite functions.',
    example: 'd/dx [(3x + 1)²] = 2(3x + 1) · 3 = 6(3x + 1)',
    lessonId: 47,
  },
  {
    id: 'ftc-integral',
    trackId: 8,
    name: 'Fundamental Theorem of Calculus',
    expression: '∫ₐᵇ f(x) dx = F(b) − F(a)   where F′(x) = f(x)',
    variables: 'F = antiderivative of f · [a, b] = integration interval',
    whenToUse: 'Compute exact net signed area or accumulated change.',
    example: '∫₀³ 2x dx = [x²]₀³ = 3² − 0² = 9',
    lessonId: 30,
  },

  // Track 9: Linear algebra & discrete math
  {
    id: 'dot-product',
    trackId: 9,
    name: 'Vector Dot Product',
    expression: 'u · v = u₁v₁ + u₂v₂ + … = ‖u‖ ‖v‖ cos θ',
    variables: 'u, v = vectors · θ = angle between them',
    whenToUse: 'Measure alignment, projection, or test perpendicularity (u · v = 0).',
    example: '(3, 4) · (2, −1) = 3(2) + 4(−1) = 2',
    lessonId: 31,
  },
  {
    id: 'determinant-2x2',
    trackId: 9,
    name: '2×2 Matrix Determinant',
    expression: 'det([[a, b], [c, d]]) = ad − bc',
    variables: 'a, b = top row · c, d = bottom row',
    whenToUse: 'Test invertibility (det ≠ 0) and compute area scaling factor.',
    example: 'det([[4, 2], [1, 3]]) = 4(3) − 2(1) = 10',
    lessonId: 32,
    calculator: {
      fields: [
        { key: 'a', label: 'a', defaultValue: 4 },
        { key: 'b', label: 'b', defaultValue: 2 },
        { key: 'c', label: 'c', defaultValue: 1 },
        { key: 'd', label: 'd', defaultValue: 3 },
      ],
      compute: ({ a, b, c, d }) => {
        const det = a * d - b * c;
        return {
          result: `det = ${fmt(det)}`,
          steps: [`(${a} × ${d}) − (${b} × ${c}) = ${fmt(a * d)} − ${fmt(b * c)} = ${fmt(det)}`],
        };
      },
    },
  },
  {
    id: 'n-choose-k',
    trackId: 9,
    name: 'Combinations & Permutations',
    expression: 'C(n, k) = n! / (k!(n − k)!)   |   P(n, k) = n! / (n − k)!',
    variables: 'n = total items · k = chosen items',
    whenToUse: 'Use C(n, k) when order does not matter; use P(n, k) when order matters.',
    example: 'Choose 2 from 5: C(5, 2) = 10 · Ordered pairs: P(5, 2) = 20',
    lessonId: 33,
  },
];
