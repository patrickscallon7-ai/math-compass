import type { Lesson, Track } from './types';
import { fmt, frac, gcd, q, rnd } from './utils';

export const TRACKS: Track[] = [
  { id: 0, name: 'Number sense', description: 'Build a solid base in counting and calculation.' },
  {
    id: 1,
    name: 'Fractions, decimals & percents',
    description: 'Connect the three forms of the same number.',
  },
  {
    id: 2,
    name: 'Pre-algebra, ratios & proportions',
    description: 'Master signed numbers, ratios, unit rates, proportions, powers, and scientific notation.',
  },
  { id: 3, name: 'Algebra I', description: 'Solve equations and read relationships.' },
  { id: 4, name: 'Geometry', description: 'Understand shapes, distance and measurement.' },
  { id: 5, name: 'Algebra II', description: 'Work with quadratics, functions and logarithms.' },
  {
    id: 6,
    name: 'Trigonometry & precalculus',
    description: 'Prepare for rates of change and advanced functions.',
  },
  { id: 7, name: 'Probability & statistics', description: 'Read data and reason about chance.' },
  { id: 8, name: 'Calculus', description: 'Start with limits, derivatives and integrals.' },
  {
    id: 9,
    name: 'Linear algebra & discrete math',
    description: 'Explore vectors, matrices and counting.',
  },
];

export const MATH_UNITS: string[] = [
  'Number sense',
  'Fractions, decimals & percents',
  'Pre-algebra, ratios & proportions',
  'Algebra I',
  'Geometry',
  'Algebra II',
  'Trigonometry & precalculus',
  'Probability & statistics',
  'Calculus',
  'Linear algebra & discrete math',
];

export const DIAGNOSTIC_ORDER: number[] = [
  0, 3, 5, 8, 9, 10, 12, 13, 18, 19, 22, 26, 29, 32, 37,
];

export const LESSONS: Lesson[] = [
  {
    id: 0,
    trackId: 0,
    title: 'Place value',
    idea: 'A digit’s place tells you its value. In 4,582, the 5 is in the hundreds place, so it is worth 500.',
    generateExample: () => {
      const h = rnd(1, 9);
      const n = rnd(1, 9) * 1000 + h * 100 + rnd(10, 99);
      return q(`What is the value of the hundreds digit in ${n.toLocaleString('en-US')}?`, h * 100, [
        `The third digit from the right is the hundreds digit: ${h}.`,
        `${h} × 100 = ${h * 100}.`,
      ]);
    },
  },
  {
    id: 1,
    trackId: 0,
    title: 'Addition and subtraction',
    idea: 'Line up digits by place. For subtraction, regroup if the top digit is smaller than the bottom digit.',
    generateExample: () => {
      const a = rnd(100, 250);
      const b = rnd(20, 95);
      return q(`${a} − ${b} = ?`, a - b, [
        `Subtract ${Math.floor(b / 10) * 10} first: ${a - Math.floor(b / 10) * 10}.`,
        `Then subtract ${b % 10} more: ${a - b}.`,
      ]);
    },
  },
  {
    id: 2,
    trackId: 0,
    title: 'Multiplication and division',
    idea: 'Multiplication counts equal groups. Division asks how many groups there are, or how many things are in each group.',
    generateExample: () => {
      const a = rnd(3, 12);
      const b = rnd(3, 12);
      return q(`${a * b} ÷ ${a} = ?`, b, [
        `Find the number that times ${a} makes ${a * b}.`,
        `${a} × ${b} = ${a * b}, so the quotient is ${b}.`,
      ]);
    },
  },
  {
    id: 3,
    trackId: 0,
    title: 'Order of operations',
    idea: 'Work inside parentheses first, then exponents, then multiplication and division from left to right, then addition and subtraction from left to right.',
    generateExample: () => {
      const a = rnd(2, 9);
      const b = rnd(2, 8);
      const c = rnd(2, 9);
      return q(`${a} + ${b} × ${c} = ?`, a + b * c, [
        `Multiply first: ${b} × ${c} = ${b * c}.`,
        `Add ${a} to get ${a + b * c}.`,
      ]);
    },
  },
  {
    id: 4,
    trackId: 1,
    title: 'Equivalent fractions',
    idea: 'Multiplying or dividing the numerator and denominator by the same nonzero number keeps the fraction’s value.',
    generateExample: () => {
      const a = rnd(1, 6);
      const b = a + rnd(1, 5);
      const g = rnd(2, 5);
      return q(`Simplify ${a * g}/${b * g}. Give your answer as a fraction.`, frac(a, b), [
        `Find a factor of both numbers. Their greatest common factor is ${gcd(a * g, b * g)}.`,
        `Divide both by that factor: ${frac(a, b)}.`,
      ]);
    },
  },
  {
    id: 5,
    trackId: 1,
    title: 'Adding fractions',
    idea: 'The denominator tells you the size of each piece. Convert to a common denominator before adding the numerators.',
    generateExample: () => {
      const b = rnd(3, 8);
      const a = rnd(1, b - 2);
      return q(`${a}/${b} + 1/${2 * b} = ? Give your answer as a fraction.`, frac(2 * a + 1, 2 * b), [
        `${a}/${b} = ${2 * a}/${2 * b}.`,
        `Add the numerators and simplify: ${frac(2 * a + 1, 2 * b)}.`,
      ]);
    },
  },
  {
    id: 6,
    trackId: 1,
    title: 'Multiplying fractions',
    idea: 'Multiply numerators together and denominators together, then simplify. Unlike addition, you do not need a common denominator.',
    generateExample: () => {
      const a = rnd(1, 4);
      const b = a + rnd(1, 5);
      const c = rnd(1, 3);
      const d = c + rnd(1, 4);
      return q(`${a}/${b} × ${c}/${d} = ? Give your answer as a fraction.`, frac(a * c, b * d), [
        `The numerator is ${a} × ${c} = ${a * c}.`,
        `The denominator is ${b} × ${d} = ${b * d}. Simplify to ${frac(a * c, b * d)}.`,
      ]);
    },
  },
  {
    id: 7,
    trackId: 1,
    title: 'Decimals and percents',
    idea: 'Percent means “out of 100.” To convert percent into decimal form, divide the number by 100.',
    generateExample: () => {
      const a = rnd(5, 95);
      return q(`Write ${a}% as a decimal.`, fmt(a / 100), [
        `Divide ${a} by 100.`,
        `Moving the decimal point two places left gives ${fmt(a / 100)}.`,
      ]);
    },
  },
  {
    id: 8,
    trackId: 1,
    title: 'Percent of a number',
    idea: 'Convert the percent to a decimal, then multiply by the whole. To find a discount price, subtract the discount from the original price.',
    generateExample: () => {
      const a = rnd(2, 8) * 10;
      const b = rnd(2, 9) * 10;
      return q(
        `A $${a} jacket is ${b}% off. What is the sale price before tax?`,
        a - (a * b) / 100,
        [
          `Discount = ${a} × ${b}/100 = $${(a * b) / 100}.`,
          `Subtract the discount: $${a} − $${(a * b) / 100} = $${a - (a * b) / 100}.`,
        ]
      );
    },
  },
  {
    id: 9,
    trackId: 2,
    title: 'Signed numbers',
    idea: 'Subtracting a number is the same as adding its opposite. Subtracting a negative therefore moves you right on the number line.',
    generateExample: () => {
      const a = rnd(2, 12);
      const b = rnd(2, 12);
      return q(`−${a} − (−${b}) = ?`, b - a, [
        `Change subtraction of −${b} into addition of ${b}.`,
        `Start at −${a} and move ${b} to the right: ${b - a}.`,
      ]);
    },
  },
  {
    id: 10,
    trackId: 2,
    title: 'Ratios and unit rates',
    idea: 'A ratio compares two quantities (a : b or a/b). Equivalent ratios scale both parts by the same factor, and a unit rate divides to find the amount per 1 unit.',
    generateExample: () => {
      const mode = rnd(0, 2);
      if (mode === 0) {
        const a = rnd(3, 9);
        const b = rnd(2, 12);
        return q(`${a} items cost $${a * b}. What is the cost per item?`, b, [
          'Divide the total cost by the number of items to get the unit rate.',
          `${a * b} ÷ ${a} = ${b}.`,
        ]);
      }
      if (mode === 1) {
        const cups = rnd(2, 5);
        const eggs = rnd(2, 5);
        const mult = rnd(2, 4);
        return q(
          `A recipe uses a ratio of ${cups} cups of flour to ${eggs} eggs. How many eggs do you need for ${cups * mult} cups of flour?`,
          eggs * mult,
          [
            `Flour scaled by ${cups * mult} ÷ ${cups} = ${mult}.`,
            `Multiply eggs by ${mult}: ${eggs} × ${mult} = ${eggs * mult}.`,
          ]
        );
      }
      const partA = rnd(2, 6);
      const partB = rnd(3, 7);
      return q(
        `A class has ${partA} left-handed and ${partB} right-handed students. What fraction of the class is left-handed? Give a simplified fraction.`,
        frac(partA, partA + partB),
        [
          `Add both parts to get the whole: ${partA} + ${partB} = ${partA + partB}.`,
          `Part-to-whole ratio = ${partA}/${partA + partB}, simplified to ${frac(partA, partA + partB)}.`,
        ]
      );
    },
  },
  {
    id: 11,
    trackId: 2,
    title: 'Powers and square roots',
    idea: 'A power tells you how many factors of the base to multiply. A positive square root reverses squaring a nonnegative number.',
    generateExample: () => {
      const a = rnd(3, 15);
      return q(`What is the positive square root of ${a * a}?`, a, [
        `${a} × ${a} = ${a * a}.`,
        `The positive square root is ${a}.`,
      ]);
    },
  },
  {
    id: 12,
    trackId: 3,
    title: 'One- and two-step equations',
    idea: 'Keep an equation balanced by doing the same thing to both sides. Undo addition or subtraction before undoing multiplication.',
    generateExample: () => {
      const a = rnd(2, 8);
      const x = rnd(2, 12);
      const b = rnd(1, 9);
      return q(`${a}x + ${b} = ${a * x + b}. What is x?`, x, [
        `Subtract ${b} from both sides to get ${a}x = ${a * x}.`,
        `Divide by ${a} to get x = ${x}.`,
      ]);
    },
  },
  {
    id: 13,
    trackId: 3,
    title: 'Slope from two points',
    idea: 'Slope is the change in y divided by the change in x. Subtract the coordinates in the same order for both differences.',
    generateExample: () => {
      const x = rnd(1, 5);
      const y = rnd(1, 8);
      const dx = rnd(2, 7);
      const m = rnd(2, 6);
      return q(`Find the slope from (${x}, ${y}) to (${x + dx}, ${y + dx * m}).`, m, [
        `The change in y is ${dx * m}. The change in x is ${dx}.`,
        `Slope = ${dx * m} ÷ ${dx} = ${m}.`,
      ]);
    },
  },
  {
    id: 14,
    trackId: 3,
    title: 'Evaluating functions',
    idea: 'The notation f(x) is the output for an input x. Substitute the given number for each x and simplify.',
    generateExample: () => {
      const a = rnd(2, 6);
      const b = rnd(2, 8);
      const x = rnd(2, 12);
      return q(`If f(x) = ${a}x − ${b}, find f(${x}).`, a * x - b, [
        `Replace x with ${x}.`,
        `${a} × ${x} − ${b} = ${a * x - b}.`,
      ]);
    },
  },
  {
    id: 15,
    trackId: 3,
    title: 'Systems of equations',
    idea: 'A solution to a system must make both equations true. Add or subtract equations to eliminate a variable when possible.',
    generateExample: () => {
      const x = rnd(2, 9);
      const y = rnd(1, x);
      return q(`x + y = ${x + y} and x − y = ${x - y}. Find x.`, x, [
        'Add the equations. The y terms cancel.',
        `2x = ${2 * x}, so x = ${x}.`,
      ]);
    },
  },
  {
    id: 16,
    trackId: 4,
    title: 'Area of triangles',
    idea: 'A triangle has half the area of a parallelogram with the same base and height. The height is perpendicular to the base.',
    generateExample: () => {
      const a = rnd(3, 14) * 2;
      const b = rnd(3, 16);
      return q(
        `Find the area of a triangle with base ${a} cm and perpendicular height ${b} cm. Enter the number of square centimeters.`,
        (a * b) / 2,
        ['Use area = base × height ÷ 2.', `${a} × ${b} ÷ 2 = ${(a * b) / 2}.`]
      );
    },
  },
  {
    id: 17,
    trackId: 4,
    title: 'Angles in a triangle',
    idea: 'The three interior angles of a flat triangle add up to 180°.',
    generateExample: () => {
      const a = rnd(30, 70);
      const b = rnd(27, 65);
      return q(
        `Two angles in a triangle are ${a}° and ${b}°. How many degrees is the third angle?`,
        180 - a - b,
        [`The two known angles add to ${a + b}°.`, `180 − ${a + b} = ${180 - a - b}°.`]
      );
    },
  },
  {
    id: 18,
    trackId: 4,
    title: 'The Pythagorean theorem',
    idea: 'In a right triangle, the squared lengths of the legs add to the squared length of the hypotenuse.',
    generateExample: () => {
      const a = rnd(2, 7);
      return q(`A right triangle has legs ${3 * a} and ${4 * a}. Find the hypotenuse.`, 5 * a, [
        `Add the squares of the legs: ${(3 * a) ** 2} + ${(4 * a) ** 2} = ${25 * a * a}.`,
        `Take the positive square root: ${5 * a}.`,
      ]);
    },
  },
  {
    id: 19,
    trackId: 5,
    title: 'Factoring quadratics',
    idea: 'For x² + bx + c, look for two numbers that add to b and multiply to c. The zero-product rule finds the solutions from the factors.',
    generateExample: () => {
      const a = rnd(1, 5);
      const b = a + rnd(1, 5);
      return q(`What is the larger root of x² − ${a + b}x + ${a * b} = 0?`, b, [
        `The factors are (x − ${a}) and (x − ${b}).`,
        `Setting each factor equal to zero gives roots ${a} and ${b}. The larger is ${b}.`,
      ]);
    },
  },
  {
    id: 20,
    trackId: 5,
    title: 'Exponents and logarithms',
    idea: 'A logarithm asks what exponent a base needs to produce a number. For example, log base 2 of 8 is 3 because 2³ = 8.',
    generateExample: () => {
      const a = rnd(2, 5);
      const b = rnd(2, 5);
      return q(`What is log base ${a} of ${a ** b}?`, b, [
        `Rewrite the question as ${a} raised to what power gives ${a ** b}?`,
        `${a} to the power of ${b} gives ${a ** b}.`,
      ]);
    },
  },
  {
    id: 21,
    trackId: 5,
    title: 'Geometric sequences',
    idea: 'Each term of a geometric sequence is the previous term times the same ratio. To reach term n, multiply the first term by the ratio n − 1 times.',
    generateExample: () => {
      const a = rnd(2, 4);
      const b = rnd(2, 5);
      return q(
        `The first term is ${a} and the common ratio is ${b}. What is the fourth term?`,
        a * b ** 3,
        ['From the first term to the fourth is three steps.', `${a} × ${b}³ = ${a * b ** 3}.`]
      );
    },
  },
  {
    id: 22,
    trackId: 6,
    title: 'Right-triangle trigonometry',
    idea: 'Relative to the angle you are using, sine is opposite over hypotenuse, cosine is adjacent over hypotenuse, and tangent is opposite over adjacent.',
    generateExample: () => {
      const a = rnd(2, 7);
      const opp = rnd(0, 1) ? 3 : 4;
      return q(
        `A right triangle has hypotenuse ${5 * a}. The side opposite angle θ is ${opp * a}. Find sin θ as a fraction.`,
        frac(opp, 5),
        ['Sine is opposite ÷ hypotenuse.', `That is ${opp * a}/${5 * a}, which simplifies to ${frac(opp, 5)}.`]
      );
    },
  },
  {
    id: 23,
    trackId: 6,
    title: 'Radians and degrees',
    idea: 'A half-turn measures both 180 degrees and π radians. Convert from radians to degrees by multiplying by 180/π.',
    generateExample: () => {
      const a = [2, 3, 4, 6][rnd(0, 3)];
      return q(`Convert π/${a} radians to degrees. Enter a number.`, 180 / a, [
        `Multiply π/${a} by 180/π.`,
        `Cancel π. The result is 180 ÷ ${a} = ${180 / a}°.`,
      ]);
    },
  },
  {
    id: 24,
    trackId: 6,
    title: 'Function composition',
    idea: 'In f(g(x)), evaluate g(x) first. Then use that result as the input to f.',
    generateExample: () => {
      const a = rnd(2, 7);
      const b = rnd(2, 5);
      const x = rnd(2, 7);
      return q(`If f(x) = ${a}x and g(x) = x + ${b}, find f(g(${x})).`, a * (x + b), [
        `First, g(${x}) = ${x + b}.`,
        `Then f(${x + b}) = ${a} × ${x + b} = ${a * (x + b)}.`,
      ]);
    },
  },
  {
    id: 25,
    trackId: 7,
    title: 'Mean and median',
    idea: 'The mean is the sum divided by the count. The median is the center of the sorted list, averaging the two middle values if the count is even.',
    generateExample: () => {
      const a = rnd(2, 8);
      const b = rnd(1, 5);
      return q(`Find the mean of ${a}, ${a + b}, and ${a + 2 * b}.`, a + b, [
        `Add the three values to get ${3 * (a + b)}.`,
        `Divide by 3 to get ${a + b}.`,
      ]);
    },
  },
  {
    id: 26,
    trackId: 7,
    title: 'Simple and independent probability',
    idea: 'With equally likely outcomes, divide favorable outcomes by all outcomes. For independent events occurring together, multiply their probabilities.',
    generateExample: () => {
      const a = rnd(2, 9);
      const b = rnd(2, 9);
      return q(
        `A bag has ${a} blue and ${b} red tokens. What is the chance of drawing a blue token? Give a fraction.`,
        frac(a, a + b),
        [
          `There are ${a + b} tokens in total.`,
          `There are ${a} favorable outcomes, so the probability is ${frac(a, a + b)}.`,
        ]
      );
    },
  },
  {
    id: 27,
    trackId: 7,
    title: 'Weighted averages',
    idea: 'Multiply each value by how many times it occurs or by its weight. Add these products and divide by the total weight.',
    generateExample: () => {
      const a = rnd(1, 7) * 10;
      return q(`Two scores are ${a} and one score is ${a + 30}. What is their average?`, a + 10, [
        `The sum is 2 × ${a} + ${a + 30} = ${3 * a + 30}.`,
        `Divide by 3: ${a + 10}.`,
      ]);
    },
  },
  {
    id: 28,
    trackId: 8,
    title: 'Limits by substitution',
    idea: 'For a continuous function, the limit at a point equals the function’s value there. Polynomials are continuous everywhere.',
    generateExample: () => {
      const a = rnd(2, 6);
      const b = rnd(2, 9);
      return q(`Find the limit of x² + ${b} as x approaches ${a}.`, a * a + b, [
        `This polynomial is continuous, so substitute x = ${a}.`,
        `${a}² + ${b} = ${a * a + b}.`,
      ]);
    },
  },
  {
    id: 29,
    trackId: 8,
    title: 'Derivatives: the power rule',
    idea: 'A derivative gives an instantaneous rate of change. For xⁿ, bring the exponent down as a multiplier and lower the exponent by one.',
    generateExample: () => {
      const a = rnd(2, 6);
      const b = rnd(1, 5);
      const x = rnd(1, 4);
      return q(`If f(x) = ${a}x² + ${b}x, find f′(${x}).`, 2 * a * x + b, [
        `Differentiate each term: f′(x) = ${2 * a}x + ${b}.`,
        `Substitute x = ${x} to get ${2 * a * x + b}.`,
      ]);
    },
  },
  {
    id: 30,
    trackId: 8,
    title: 'Definite integrals',
    idea: 'A definite integral gives signed area. Find an antiderivative F, then compute F(upper bound) minus F(lower bound).',
    generateExample: () => {
      const a = rnd(1, 5);
      const b = rnd(2, 6);
      return q(`Find the definite integral of ${2 * a}x from x = 0 to x = ${b}.`, a * b * b, [
        `An antiderivative is ${a}x².`,
        `Subtract its value at 0 from its value at ${b}: ${a * b * b}.`,
      ]);
    },
  },
  {
    id: 31,
    trackId: 9,
    title: 'Vector dot products',
    idea: 'Multiply matching components and add those products. The dot product is a single number, not a vector.',
    generateExample: () => {
      const a = rnd(1, 7);
      const b = rnd(1, 7);
      const c = rnd(1, 7);
      const d = rnd(1, 7);
      return q(`Find the dot product of (${a}, ${b}) and (${c}, ${d}).`, a * c + b * d, [
        `Multiply matching components: ${a} × ${c} and ${b} × ${d}.`,
        `Add ${a * c} and ${b * d} to get ${a * c + b * d}.`,
      ]);
    },
  },
  {
    id: 32,
    trackId: 9,
    title: 'Two-by-two determinants',
    idea: 'For a two-by-two matrix with rows (a,b) and (c,d), the determinant is ad − bc.',
    generateExample: () => {
      const a = rnd(1, 7);
      const b = rnd(1, 7);
      const c = rnd(1, 7);
      const d = rnd(1, 7);
      return q(
        `Find the determinant of the matrix with rows (${a}, ${b}) and (${c}, ${d}).`,
        a * d - b * c,
        [
          `Multiply the main diagonal: ${a * d}.`,
          `Subtract the other diagonal product, ${b * c}: ${a * d - b * c}.`,
        ]
      );
    },
  },
  {
    id: 33,
    trackId: 9,
    title: 'Counting pairs',
    idea: 'The number of unordered pairs from n objects is n(n − 1)/2. Divide by two because every pair is counted twice if order matters.',
    generateExample: () => {
      const a = rnd(4, 12);
      return q(`How many different pairs can you choose from ${a} people?`, (a * (a - 1)) / 2, [
        `There are ${a} choices for the first person and ${a - 1} for the second.`,
        `Order does not matter: ${a} × ${a - 1} ÷ 2 = ${(a * (a - 1)) / 2}.`,
      ]);
    },
  },
  {
    id: 34,
    trackId: 9,
    title: 'Permutations and ordered choices',
    idea: 'When order matters and you cannot reuse an item, multiply the number of choices for each position. For three positions chosen from n items, that is n × (n − 1) × (n − 2).',
    generateExample: () => {
      const n = rnd(4, 12);
      return q(
        `How many ways can ${n} runners finish first, second and third, with no ties?`,
        n * (n - 1) * (n - 2),
        [
          `There are ${n} choices for first, ${n - 1} for second and ${n - 2} for third.`,
          'Multiply these choices because each position matters.',
        ]
      );
    },
  },
  // Expanded curriculum: Lessons 35..49 (5 lessons per track across all 10 categories)
  {
    id: 35,
    trackId: 0,
    title: 'Factors, GCF and LCM',
    idea: 'The greatest common factor (GCF) is the largest number dividing two numbers evenly. The least common multiple (LCM) is the smallest positive multiple both share: LCM(a, b) = (a × b) ÷ GCF(a, b).',
    generateExample: () => {
      const g = rnd(2, 6);
      const a = g * rnd(2, 5);
      const b = g * rnd(2, 5);
      const ans = gcd(a, b);
      return q(`Find the greatest common factor (GCF) of ${a} and ${b}.`, ans, [
        `List the shared factors of ${a} and ${b}.`,
        `The largest factor that divides both evenly is ${ans}.`,
      ]);
    },
  },
  {
    id: 36,
    trackId: 2,
    title: 'Scientific notation',
    idea: 'Scientific notation writes a number as a × 10ⁿ where 1 ≤ a < 10. A positive exponent moves the decimal right; a negative exponent moves it left.',
    generateExample: () => {
      const a = rnd(2, 9);
      const exp = rnd(2, 4);
      return q(`Write ${a} × 10^${exp} as an ordinary number.`, a * 10 ** exp, [
        `10^${exp} equals ${(10 ** exp).toLocaleString('en-US')}.`,
        `Multiply ${a} by ${(10 ** exp).toLocaleString('en-US')} to get ${(a * 10 ** exp).toLocaleString('en-US')}.`,
      ]);
    },
  },
  {
    id: 37,
    trackId: 2,
    title: 'Proportions and percent change',
    idea: 'A proportion sets two ratios equal (a/b = c/d) so cross-products are equal (ad = bc). Percent change compares change to the starting amount: (New − Old) ÷ Old × 100%.',
    generateExample: () => {
      if (rnd(0, 1) === 0) {
        const a = rnd(2, 6);
        const b = rnd(3, 9);
        const mult = rnd(2, 5);
        return q(`Solve the proportion ${a}/${b} = x/${b * mult}.`, a * mult, [
          `Notice the denominator ${b} was multiplied by ${mult} to reach ${b * mult}.`,
          `Scale the numerator by ${mult}: x = ${a} × ${mult} = ${a * mult}.`,
        ]);
      }
      const oldVal = rnd(2, 8) * 10;
      const pct = rnd(1, 5) * 10;
      const newVal = oldVal + (oldVal * pct) / 100;
      return q(
        `A price increases from $${oldVal} to $${newVal}. What is the percent increase? Enter the number before %.`,
        pct,
        [
          `Change = $${newVal} − $${oldVal} = $${newVal - oldVal}.`,
          `Divide by the original $${oldVal} and multiply by 100: ${pct}%.`,
        ]
      );
    },
  },
  {
    id: 38,
    trackId: 3,
    title: 'Linear inequalities',
    idea: 'Solve linear inequalities like equations, keeping the inequality balanced. If you multiply or divide both sides by a negative number, flip the inequality sign.',
    generateExample: () => {
      const a = rnd(2, 6);
      const x = rnd(3, 10);
      const b = rnd(1, 8);
      return q(
        `For ${a}x + ${b} ≤ ${a * x + b}, what is the largest whole number x that satisfies the inequality?`,
        x,
        [
          `Subtract ${b} from both sides: ${a}x ≤ ${a * x}.`,
          `Divide by ${a}: x ≤ ${x}, so the largest value is ${x}.`,
        ]
      );
    },
  },
  {
    id: 39,
    trackId: 4,
    title: 'Circles: circumference and area',
    idea: 'A circle with radius r has circumference C = 2πr and area A = πr². The diameter d equals 2r.',
    generateExample: () => {
      const r = rnd(2, 10);
      return q(
        `A circle has radius ${r} cm. Find its area as a multiple of π (enter the number before π).`,
        r * r,
        [`Use A = πr².`, `Square the radius: ${r}² = ${r * r}, so the area is ${r * r}π.`]
      );
    },
  },
  {
    id: 40,
    trackId: 4,
    title: 'Volume of prisms and cylinders',
    idea: 'For any prism or cylinder, volume equals the area of the base times the height: V = B × h.',
    generateExample: () => {
      const l = rnd(3, 9);
      const w = rnd(2, 7);
      const h = rnd(2, 6);
      return q(
        `Find the volume of a rectangular box with length ${l} cm, width ${w} cm, and height ${h} cm.`,
        l * w * h,
        ['Use V = length × width × height.', `${l} × ${w} × ${h} = ${l * w * h}.`]
      );
    },
  },
  {
    id: 41,
    trackId: 5,
    title: 'The quadratic formula',
    idea: 'Solutions to ax² + bx + c = 0 are x = (−b ± √(b² − 4ac)) / (2a). The discriminant b² − 4ac tells you how many real solutions exist.',
    generateExample: () => {
      const b = rnd(4, 10);
      const a = 1;
      const c = rnd(1, 3);
      const disc = b * b - 4 * a * c;
      return q(`Find the discriminant (b² − 4ac) of x² + ${b}x + ${c} = 0.`, disc, [
        `Here a = 1, b = ${b}, c = ${c}.`,
        `b² − 4ac = ${b}² − 4(1)(${c}) = ${b * b} − ${4 * c} = ${disc}.`,
      ]);
    },
  },
  {
    id: 42,
    trackId: 5,
    title: 'Compound interest and growth',
    idea: 'With annual compounding, an initial amount P growing at rate r for t years becomes A = P(1 + r)^t.',
    generateExample: () => {
      const p = rnd(1, 5) * 100;
      const ratePct = 10;
      const t = 2;
      const ans = p * 1.21;
      return q(
        `You invest $${p} at ${ratePct}% interest compounded annually. What is the balance after ${t} years?`,
        fmt(ans),
        [
          `Use A = P(1 + r)^t with P = ${p}, r = 0.10, t = 2.`,
          `${p} × (1.1)² = ${p} × 1.21 = ${fmt(ans)}.`,
        ]
      );
    },
  },
  {
    id: 43,
    trackId: 6,
    title: 'Special right triangles',
    idea: 'A 45°-45°-90° triangle has sides in ratio 1 : 1 : √2. A 30°-60°-90° triangle has sides in ratio 1 : √3 : 2.',
    generateExample: () => {
      const leg = rnd(3, 12);
      return q(
        `In a 30°-60°-90° triangle, the short leg opposite 30° has length ${leg}. What is the hypotenuse?`,
        2 * leg,
        ['In a 30°-60°-90° triangle, the hypotenuse is twice the short leg.', `2 × ${leg} = ${2 * leg}.`]
      );
    },
  },
  {
    id: 44,
    trackId: 6,
    title: 'Distance and midpoint',
    idea: 'The distance between (x₁, y₁) and (x₂, y₂) is √((x₂ − x₁)² + (y₂ − y₁)²). The midpoint averages the coordinates: ((x₁ + x₂)/2, (y₁ + y₂)/2).',
    generateExample: () => {
      const x1 = rnd(1, 5);
      const y1 = rnd(1, 5);
      const scale = rnd(1, 4);
      const x2 = x1 + 3 * scale;
      const y2 = y1 + 4 * scale;
      return q(`Find the distance between (${x1}, ${y1}) and (${x2}, ${y2}).`, 5 * scale, [
        `Horizontal change = ${3 * scale}, vertical change = ${4 * scale}.`,
        `√(${(3 * scale) ** 2} + ${(4 * scale) ** 2}) = ${5 * scale}.`,
      ]);
    },
  },
  {
    id: 45,
    trackId: 7,
    title: 'Range and standard deviation',
    idea: 'Range is max − min. Variance averages the squared deviations from the mean, and standard deviation is its square root.',
    generateExample: () => {
      const m = rnd(10, 25);
      const d = rnd(2, 6);
      return q(`Find the range of the dataset ${m - d}, ${m}, and ${m + d}.`, 2 * d, [
        `Identify the largest value (${m + d}) and smallest value (${m - d}).`,
        `Range = (${m + d}) − (${m - d}) = ${2 * d}.`,
      ]);
    },
  },
  {
    id: 46,
    trackId: 7,
    title: 'Conditional probability',
    idea: 'Conditional probability P(A | B) = P(A and B) ÷ P(B) narrows the sample space to only the cases where B happened.',
    generateExample: () => {
      const both = rnd(2, 5);
      const bOnly = rnd(3, 7);
      const total = both + bOnly;
      return q(
        `Out of ${total} students who took a math quiz, ${both} also studied with flashcards. Given a student took the quiz, what is the probability they used flashcards? Give a fraction.`,
        frac(both, total),
        [
          `Conditioning on taking the quiz restricts the denominator to ${total}.`,
          `Favorable outcomes = ${both}, so P = ${frac(both, total)}.`,
        ]
      );
    },
  },
  {
    id: 47,
    trackId: 8,
    title: 'Product and chain rules',
    idea: 'Product rule: (fg)′ = f′g + fg′. Chain rule: d/dx[f(g(x))] = f′(g(x)) · g′(x).',
    generateExample: () => {
      const a = rnd(2, 5);
      const b = rnd(1, 4);
      const x = rnd(1, 3);
      return q(
        `If f(x) = (${a}x + ${b})², find f′(${x}) using the chain rule.`,
        2 * a * (a * x + b),
        [
          `Outer derivative is 2(${a}x + ${b}); inner derivative is ${a}.`,
          `f′(${x}) = 2(${a * x + b}) × ${a} = ${2 * a * (a * x + b)}.`,
        ]
      );
    },
  },
  {
    id: 48,
    trackId: 8,
    title: 'Average value and area under curves',
    idea: 'The average value of f on [a, b] is (1/(b − a)) ∫ₐᵇ f(x) dx. Area between two curves integrates top minus bottom.',
    generateExample: () => {
      const k = rnd(2, 6);
      const b = rnd(2, 5);
      return q(
        `Find the average value of f(x) = ${2 * k}x on the interval [0, ${b}].`,
        k * b,
        [
          `The integral from 0 to ${b} is ${k} × ${b}² = ${k * b * b}.`,
          `Divide by interval length ${b} to get ${k * b}.`,
        ]
      );
    },
  },
  {
    id: 49,
    trackId: 9,
    title: 'Two-by-two matrix multiplication',
    idea: 'Multiply rows of the first matrix by columns of the second matrix using dot products: entry (i, j) is row i · column j.',
    generateExample: () => {
      const a = rnd(1, 5);
      const b = rnd(1, 5);
      const c = rnd(1, 5);
      const d = rnd(1, 5);
      return q(
        `Multiply matrix row (${a}, ${b}) by column (${c}, ${d})ᵀ to find the top-left entry of the product.`,
        a * c + b * d,
        [
          `Take the dot product of (${a}, ${b}) and (${c}, ${d}).`,
          `${a} × ${c} + ${b} × ${d} = ${a * c + b * d}.`,
        ]
      );
    },
  },
];

export function getUnitLessons(unitId: number): Lesson[] {
  return LESSONS.filter((lesson) => lesson.trackId === unitId);
}

export const COURSE_ORDERED_LESSONS: Lesson[] = TRACKS.flatMap((track) =>
  getUnitLessons(track.id)
);
