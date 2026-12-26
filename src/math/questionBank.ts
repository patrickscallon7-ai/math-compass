import { getUnitLessons } from './curriculum';
import type { AttemptQuestionRef, MathProblem } from './types';
import { fmt, frac, gcd, q, rnd } from './utils';

export function bankQuestion(id: number, n: number): MathProblem {
  const t = n % 3;
  const a = 2 + Math.floor(n / 3);
  const b = 2 + (a % 7);
  const c = 3 + (a % 5);
  let p: string;
  let v: number;
  let x: number;
  let y: number;

  switch (id) {
    case 0:
      x = 2100 + 47 * a;
      y = 10 ** (t + 1);
      v = (Math.floor(x / y) % 10) * y;
      return q(
        `In ${x.toLocaleString('en-US')}, what is the value of the ${['tens', 'hundreds', 'thousands'][t]} digit?`,
        v,
        [`The digit is ${Math.floor(x / y) % 10}. Multiply it by ${y}.`]
      );

    case 1:
      x = 21 * a + 74;
      y = 13 * a + 29;
      v = t === 0 ? x + y : t === 1 ? x - y : y;
      return q(
        t === 0
          ? `${x} + ${y} = ?`
          : t === 1
            ? `${x} − ${y} = ?`
            : `A club has ${x} members. ${x - y} are at a meeting. How many are absent?`,
        v,
        [
          t === 0
            ? 'Add the two amounts, regrouping when needed.'
            : t === 1
              ? 'Subtract the smaller number from the larger, regrouping when needed.'
              : 'Subtract the members who attended from the total.',
        ]
      );

    case 2:
      x = a * b;
      return q(
        t === 0
          ? `${a} × ${b} = ?`
          : t === 1
            ? `${x} ÷ ${b} = ?`
            : `Divide ${x} tickets equally among ${a} people. How many tickets does each person get?`,
        t === 0 ? x : t === 1 ? a : b,
        [`${a} × ${b} = ${x}. Use this fact to multiply or divide.`]
      );

    case 3:
      return t === 0
        ? q(`${a} + ${b} × ${c} = ?`, a + b * c, [
            `Multiply first: ${b} × ${c} = ${b * c}. Then add ${a}.`,
          ])
        : t === 1
          ? q(`(${a} + ${b}) × ${c} = ?`, (a + b) * c, [
              `Add inside the parentheses first to get ${a + b}. Then multiply by ${c}.`,
            ])
          : q(`${a} + ${b}² − ${c} = ?`, a + b * b - c, [
              `Square ${b} first to get ${b * b}. Then add and subtract from left to right.`,
            ]);

    case 4:
      x = a + b;
      return t === 0
        ? q(`Write ${a * c}/${x * c} in simplest form.`, frac(a, x), [
            `Divide the top and bottom by their greatest common factor, ${gcd(a * c, x * c)}.`,
          ])
        : t === 1
          ? q(`Fill in the numerator: ${a}/${x} = ?/${x * c}.`, a * c, [
              `The denominator was multiplied by ${c}. Multiply the numerator by the same number.`,
            ])
          : q(`Fill in the denominator: ${a}/${x} = ${a * c}/?.`, x * c, [
              `The numerator was multiplied by ${c}. Multiply the denominator by the same number.`,
            ]);

    case 5:
      x = a + b;
      y = x * c;
      return t === 0
        ? q(`Add ${a}/${x} + 1/${x}.`, frac(a + 1, x), [
            `Keep the common denominator ${x} and add the numerators.`,
          ])
        : t === 1
          ? q(`Add ${a}/${x} + 1/${y}.`, frac(a * c + 1, y), [
              `Rewrite ${a}/${x} as ${a * c}/${y}, then add the numerators.`,
            ])
          : q(
              `You read ${a}/${y} of a book on Monday and ${b}/${y} on Tuesday. What fraction did you read altogether?`,
              frac(a + b, y),
              [`The pieces are the same size, so add ${a} and ${b} over the same denominator.`]
            );

    case 6:
      x = a + b;
      y = b + c;
      return q(
        t === 0
          ? `Multiply ${a}/${x} × ${b}/${y}.`
          : t === 1
            ? `What is ${a}/${x} of ${x * c}?`
            : `A recipe uses ${a}/${x} cup of milk. How many cups are needed for ${b}/${y} of a batch?`,
        t === 1 ? a * c : frac(a * b, x * y),
        [
          t === 1
            ? `Multiply the whole amount by ${a}/${x}.`
            : 'Multiply the numerators and multiply the denominators, then simplify.',
        ]
      );

    case 7:
      x = 3 * a + b;
      return q(
        t === 0
          ? `Write ${x}% as a decimal.`
          : t === 1
            ? `Write ${fmt(x / 100)} as a percent. Enter the number before the percent sign.`
            : `A battery shows ${x}%. Write the fraction of a full charge as a decimal.`,
        t === 1 ? x : fmt(x / 100),
        [t === 1 ? 'Multiply the decimal by 100.' : 'Divide the percent number by 100.']
      );

    case 8:
      x = a * 10;
      y = b * 5;
      v = (x * y) / 100;
      return q(
        t === 0
          ? `What is ${y}% of ${x}?`
          : t === 1
            ? `A $${x} bag is ${y}% off. How much do you save?`
            : `A $${x} bag is ${y}% off. What is its sale price before tax?`,
        t === 2 ? fmt(x - v) : fmt(v),
        [
          `Multiply ${x} by ${y}/100 to get ${v}.`,
          t === 2
            ? `Subtract ${v} from ${x} to find the sale price.`
            : 'That is the amount represented by the percent.',
        ]
      );

    case 9:
      return q(
        t === 0
          ? `−${a} + ${b} = ?`
          : t === 1
            ? `−${a} − (−${b}) = ?`
            : `It is −${a}° outside and the temperature drops ${b}°. What is the new temperature?`,
        t === 2 ? -a - b : b - a,
        [
          t === 2
            ? `A drop means subtract ${b} from −${a}.`
            : t === 0
              ? `Start at −${a} and move ${b} steps right.`
              : 'Subtracting a negative is the same as adding its positive.',
        ]
      );

    case 10:
      x = a * b;
      return q(
        t === 0
          ? `${a} tickets cost $${x}. What is the price per ticket?`
          : t === 1
            ? `A recipe has a ratio of ${b} cups of oats to ${c} cups of water. How many cups of water match ${b * a} cups of oats?`
            : `A box has ${b} red pens and ${c} blue pens. What fraction of all pens are red? Give a simplified fraction.`,
        t === 0 ? b : t === 1 ? c * a : frac(b, b + c),
        [
          t === 0
            ? 'Divide the total cost by the number of tickets to find the unit rate.'
            : t === 1
              ? `Scale both parts of the ratio by ${a}: ${c} × ${a} = ${c * a}.`
              : `Total pens = ${b} + ${c} = ${b + c}. Write ${b}/${b + c} in simplest form.`,
        ]
      );

    case 11:
      return t === 0
        ? q(`Evaluate ${a}².`, a * a, [`Squaring means multiplying ${a} by itself.`])
        : t === 1
          ? q(`What is the positive square root of ${a * a}?`, a, [`${a} × ${a} = ${a * a}.`])
          : q(`Evaluate ${a}³.`, a ** 3, [`Multiply three factors of ${a}.`]);

    case 12:
      return q(
        t === 0
          ? `Solve x + ${b} = ${a + b}.`
          : t === 1
            ? `Solve ${b}x = ${a * b}.`
            : `Solve ${b}x − ${c} = ${a * b - c}.`,
        a,
        [
          t === 0
            ? `Subtract ${b} from both sides.`
            : t === 1
              ? `Divide both sides by ${b}.`
              : `Add ${c} to both sides, then divide by ${b}.`,
        ]
      );

    case 13:
      x = a + b;
      return q(
        t === 0
          ? `Find the slope from (1, 2) to (${x}, ${2 + b * (x - 1)}).`
          : t === 1
            ? `Find the slope from (2, ${a}) to (${2 + b}, ${a - c * b}).`
            : `The line rises ${a} units while moving ${b} units to the right. Find the slope.`,
        t === 0 ? b : t === 1 ? -c : frac(a, b),
        ['Slope = change in y divided by change in x. Keep both differences in the same order.']
      );

    case 14:
      return t === 0
        ? q(`If f(x) = ${b}x + ${c}, find f(${a}).`, b * a + c, [
            `Substitute ${a} for x, then multiply and add.`,
          ])
        : t === 1
          ? q(`If g(x) = x² − ${b}, find g(${a}).`, a * a - b, [
              `Substitute ${a} for x, square it, then subtract ${b}.`,
            ])
          : q(`If h(x) = ${b}x − ${c}, find h(−${a}).`, -b * a - c, [
              `Substitute −${a} for x, then multiply before subtracting.`,
            ]);

    case 15:
      x = a + b;
      y = a - b;
      return q(`Given x + y = ${x} and x − y = ${y}, find ${['x', 'y', '2x'][t]}.`, [a, b, 2 * a][t], [
        `Add the two equations to get 2x = ${2 * a}.`,
        t === 2
          ? 'That is already the requested value.'
          : t === 0
            ? 'Divide by 2.'
            : `Find x = ${a}, then substitute into x + y = ${x}.`,
      ]);

    case 16:
      x = (a * b) / 2;
      return q(
        t === 0
          ? `Find the area of a triangle with base ${a} cm and height ${b} cm. Enter square centimeters.`
          : t === 1
            ? `A triangle has area ${x} square meters and base ${b} meters. Find its height in meters.`
            : `A triangle has area ${x} square inches and height ${b} inches. Find its base in inches.`,
        t === 0 ? x : a,
        [
          t === 0
            ? 'Multiply the base by the perpendicular height, then divide by 2.'
            : 'Double the area and divide by the known length.',
        ]
      );

    case 17:
      x = 20 + 2 * a;
      y = 45 + b;
      return q(
        t === 0
          ? `Two interior angles of a triangle are ${x}° and ${y}°. Find the third in degrees.`
          : t === 1
            ? `An isosceles triangle has two equal angles of ${x}°. Find the remaining angle in degrees.`
            : `A right triangle has an acute angle of ${x}°. Find the other acute angle in degrees.`,
        t === 0 ? 180 - x - y : t === 1 ? 180 - 2 * x : 90 - x,
        ['The three interior angles must add to 180°. Subtract the two known angles.']
      );

    case 18:
      x = 3 * a;
      y = 4 * a;
      return q(
        t === 0
          ? `A right triangle has legs ${x} and ${y}. Find the hypotenuse.`
          : t === 1
            ? `A right triangle has hypotenuse ${5 * a} and one leg ${x}. Find the other leg.`
            : `A rectangle is ${x} meters wide and ${y} meters long. Find its diagonal in meters.`,
        t === 1 ? y : 5 * a,
        [
          t === 1
            ? 'Subtract the square of the known leg from the square of the hypotenuse, then take the positive square root.'
            : 'Add the squares of the two legs, then take the positive square root.',
        ]
      );

    case 19:
      x = a + b;
      return q(
        `For x² − ${a + x}x + ${a * x} = 0, find the ${['larger root', 'smaller root', 'sum of the roots'][t]}.`,
        [x, a, a + x][t],
        [`Factor as (x − ${a})(x − ${x}).`, `A factor equals zero at each root: ${a} and ${x}.`]
      );

    case 20:
      x = t === 0 ? 2 : t === 1 ? 3 : 2 + Math.floor((a - 2) / 5);
      y = t === 2 ? 2 + ((a - 2) % 5) : a;
      return q(
        t === 0
          ? `Find log base ${x} of ${x ** y}.`
          : t === 1
            ? `If ${x} raised to x equals ${x ** y}, what is x?`
            : `If log base b of ${x ** y} is ${y}, what is b?`,
        t === 2 ? x : y,
        [`${x} raised to the power ${y} equals ${x ** y}. A logarithm returns the exponent.`]
      );

    case 21:
      x = t === 0 ? 2 : t === 1 ? 3 : 4;
      return q(
        t === 0
          ? `A geometric sequence starts at ${a} with ratio ${b}. Find the second term.`
          : t === 1
            ? `A geometric sequence starts at ${a} with ratio ${b}. Find the third term.`
            : `A population starts at ${a} and is multiplied by ${b} each year. How many are there after three years?`,
        a * b ** (x - 1),
        [`Start at ${a} and multiply by ${b} a total of ${x - 1} times.`]
      );

    case 22:
      return q(
        `The sides opposite and adjacent to θ are ${3 * a} and ${4 * a}. The hypotenuse is ${5 * a}. Find ${['sin', 'cos', 'tan'][t]} θ.`,
        ['3/5', '4/5', '3/4'][t],
        [
          [
            'Sine is opposite divided by hypotenuse.',
            'Cosine is adjacent divided by hypotenuse.',
            'Tangent is opposite divided by adjacent.',
          ][t],
        ]
      );

    case 23:
      x = a * 5 + b;
      return t === 2
        ? q(`Convert ${x}° to radians. Enter the coefficient of π as a fraction.`, frac(x, 180), [
            `Multiply degrees by π/180. The coefficient is ${frac(x, 180)}.`,
          ])
        : q(
            t === 0
              ? `Convert ${frac(a, 12)} times π radians to degrees.`
              : `An angle measures ${frac(a, 18)} times π radians. How many degrees is that?`,
            t === 0 ? 15 * a : 10 * a,
            ['Multiply the coefficient of π by 180 to get degrees.']
          );

    case 24:
      p = `Let f(x) = ${b}x and g(x) = x + ${c}. Find `;
      return q(
        `${p}${t === 0 ? `f(g(${a}))` : t === 1 ? `g(f(${a}))` : `f(f(${a}))`}.`,
        t === 0 ? b * (a + c) : t === 1 ? b * a + c : b * b * a,
        ['Evaluate the inner function first, then use its output as the outer function’s input.']
      );

    case 25:
      return q(
        t === 0
          ? `Find the mean of ${[a, a + b, a + 2 * b + 3].join(', ')}.`
          : t === 1
            ? `Find the median of ${[a + b, a + 2 * b, a].join(', ')}.`
            : `Find the median of ${[a + 3 * b, a, a + 2 * b, a + b].join(', ')}.`,
        t === 0 ? a + b + 1 : t === 1 ? a + b : fmt(a + 1.5 * b),
        [
          t === 0
            ? 'Add the three values and divide by 3.'
            : t === 1
              ? 'Put the values in order and take the middle one.'
              : 'Put the values in order and average the two middle values.',
        ]
      );

    case 26:
      return q(
        t === 0
          ? `A bag has ${a} blue and ${b} red tokens. Find the probability of drawing blue.`
          : t === 1
            ? `A bag has ${a} blue and ${b} red tokens. Find the probability of drawing red.`
            : `A bag has ${a} blue and ${b} red tokens. Find the probability of drawing blue twice, replacing the first token before the second draw.`,
        t === 0 ? frac(a, a + b) : t === 1 ? frac(b, a + b) : frac(a * a, (a + b) ** 2),
        [
          `Count favorable tokens and divide by ${a + b}.`,
          t === 2
            ? 'With replacement the draws are independent, so multiply the probability by itself.'
            : 'Simplify the fraction if possible.',
        ]
      );

    case 27:
      x = 50 + 2 * a;
      y = 70 + a;
      return q(
        t === 0
          ? `Find the mean of three scores of ${x} and one score of ${y}.`
          : t === 1
            ? `Homework is worth 25% and the test 75%. Your scores are ${x} and ${y}, respectively. Find the weighted score.`
            : `A class of ${b} students averages ${x} and a class of ${c} students averages ${y}. Find the combined average.`,
        t === 0 ? frac(3 * x + y, 4) : t === 1 ? frac(x + 3 * y, 4) : frac(b * x + c * y, b + c),
        [
          t === 0
            ? `Add 3 × ${x} and 1 × ${y}, then divide by 4.`
            : t === 1
              ? `Add one fourth of ${x} and three fourths of ${y}.`
              : 'Find the total points in each class, add them, then divide by the total student count.',
        ]
      );

    case 28:
      return q(
        `Find the limit of ${[`${b}x + ${c}`, `x² − ${b}`, `x³ + ${b}x`][t]} as x approaches ${a}.`,
        [b * a + c, a * a - b, a ** 3 + b * a][t],
        [`Polynomials are continuous. Substitute x = ${a} and simplify.`]
      );

    case 29:
      return q(
        `Find f′(${a}) if f(x) = ${[`${b}x²`, `${b}x³ + ${c}x`, `${b}x² − ${c}`][t]}.`,
        [2 * b * a, 3 * b * a * a + c, 2 * b * a][t],
        [
          `Differentiate term by term using the power rule. The derivative is ${[`${2 * b}x`, `${3 * b}x² + ${c}`, `${2 * b}x`][t]}.`,
          `Substitute x = ${a}.`,
        ]
      );

    case 30:
      x = t === 1 ? 1 : 0;
      return q(
        `Find the definite integral of ${t === 2 ? b : `${2 * b}x`} from x = ${x} to x = ${a}.`,
        t === 2 ? b * a : b * (a * a - x * x),
        [
          `An antiderivative is ${t === 2 ? `${b}x` : `${b}x²`}.`,
          'Evaluate it at the upper bound, then subtract its value at the lower bound.',
        ]
      );

    case 31:
      x = t === 1 ? -b : b;
      return q(
        `Find the dot product of (${a}, ${x}${t === 2 ? ', 2' : ''}) and (${c}, ${b}${t === 2 ? ', −3' : ''}).`,
        a * c + x * b + (t === 2 ? -6 : 0),
        ['Multiply matching components.', 'Add the products, keeping their signs.']
      );

    case 32:
      x = t === 1 ? -b : b;
      y = t === 2 ? 0 : c;
      return q(
        `Find the determinant of the matrix with rows (${a}, ${x}) and (${y}, ${c}).`,
        a * c - x * y,
        [
          `Compute the main diagonal product ${a * c}.`,
          `Subtract the other diagonal product ${x * y}.`,
        ]
      );

    case 33:
      x = a + 2;
      return q(
        t === 0
          ? `How many unordered pairs can be chosen from ${x} people?`
          : t === 1
            ? `If each of ${x} people shakes hands with every other person once, how many handshakes occur?`
            : `How many lines connect pairs of ${x} distinct points if no three points lie on the same line?`,
        (x * (x - 1)) / 2,
        [`Multiply ${x} by ${x - 1} to count ordered pairs.`, 'Divide by 2 to count each pair once.']
      );

    case 34:
      x = a + 2;
      return q(
        t === 0
          ? `From ${x} students, how many ways can you assign president and vice president to different people?`
          : t === 1
            ? `From ${x} runners, how many ways can you award gold, silver and bronze, assuming no ties?`
            : `You have ${x} distinct novels. How many ways can you put 3 of them in order on a shelf?`,
        t === 0 ? x * (x - 1) : x * (x - 1) * (x - 2),
        [
          `Start with ${x} choices for the first position. Each item can only be used once.`,
          'Multiply the remaining choices for each position.',
        ]
      );

    case 35: {
      const m = b * c;
      const n1 = b * a;
      const g = gcd(m, n1);
      return q(
        t === 0
          ? `Find the greatest common factor (GCF) of ${n1} and ${m}.`
          : t === 1
            ? `Find the least common multiple (LCM) of ${b} and ${c}.`
            : `What is the smallest positive number divisible by both ${b} and ${b * c}?`,
        t === 0 ? g : t === 1 ? (b * c) / gcd(b, c) : b * c,
        [
          t === 0
            ? `Find the largest factor dividing both ${n1} and ${m}.`
            : 'Use LCM(x, y) = (x × y) ÷ GCF(x, y).',
        ]
      );
    }

    case 36: {
      const exp = (a % 3) + 2;
      const coeff = b;
      return q(
        t === 0
          ? `Evaluate ${coeff} × 10^${exp}.`
          : t === 1
            ? `What is the exponent n when ${(coeff * 10 ** exp).toLocaleString('en-US')} is written as ${coeff} × 10^n?`
            : `Multiply (${b} × 10²) × (${c} × 10¹) and enter the ordinary number.`,
        t === 0 ? coeff * 10 ** exp : t === 1 ? exp : b * c * 1000,
        [
          t === 1
            ? `Count how many places the decimal point moves left to reach ${coeff}.`
            : 'Multiply the coefficients and add exponents of 10.',
        ]
      );
    }

    case 37: {
      const oldV = a * 10;
      const pct = b * 5;
      const newV = oldV + (oldV * pct) / 100;
      return q(
        t === 0
          ? `A value rises from ${oldV} to ${newV}. What is the percent increase? Enter the number before %.`
          : t === 1
            ? `Solve the proportion ${b}/${c} = x/${c * a}.`
            : `A $${oldV} item drops by ${pct}%. What is the new price?`,
        t === 0 ? pct : t === 1 ? b * a : fmt(oldV - (oldV * pct) / 100),
        [
          t === 1
            ? `The denominator was multiplied by ${a}, so multiply ${b} by ${a}.`
            : 'Divide the amount of change by the original value.',
        ]
      );
    }

    case 38:
      return q(
        t === 0
          ? `For ${b}x + ${c} ≤ ${b * a + c}, what is the largest possible value of x?`
          : t === 1
            ? `For x − ${c} ≥ ${a}, what is the smallest possible value of x?`
            : `For −2x ≤ ${-2 * a}, what is the smallest possible value of x?`,
        t === 0 ? a : t === 1 ? a + c : a,
        [
          t === 2
            ? 'Dividing both sides by −2 reverses ≤ to ≥.'
            : 'Isolate x using inverse operations on both sides.',
        ]
      );

    case 39:
      return q(
        t === 0
          ? `A circle has radius ${a}. Find its area as a multiple of π (enter the coefficient of π).`
          : t === 1
            ? `A circle has radius ${a}. Find its circumference as a multiple of π (enter the coefficient of π).`
            : `A circle has diameter ${2 * a}. Find its radius.`,
        t === 0 ? a * a : t === 1 ? 2 * a : a,
        [
          t === 0
            ? 'Area = πr², so square the radius.'
            : t === 1
              ? 'Circumference = 2πr, so double the radius.'
              : 'Radius is half of the diameter.',
        ]
      );

    case 40:
      return q(
        t === 0
          ? `Find the volume of a rectangular prism with sides ${a}, ${b}, and ${c}.`
          : t === 1
            ? `Find the surface area of a cube with side length ${b}.`
            : `A cylinder has radius ${b} and height ${a}. Find its volume as a multiple of π (enter the coefficient of π).`,
        t === 0 ? a * b * c : t === 1 ? 6 * b * b : b * b * a,
        [
          t === 0
            ? 'Multiply length × width × height.'
            : t === 1
              ? 'A cube has 6 square faces, each of area s².'
              : 'Cylinder volume is V = πr²h.',
        ]
      );

    case 41: {
      const disc = (b + 4) ** 2 - 4 * c;
      return q(
        t === 0
          ? `Find the discriminant b² − 4ac for x² + ${b + 4}x + ${c} = 0.`
          : t === 1
            ? `Using the quadratic formula, find the sum of the two roots of x² − ${a + b}x + ${a * b} = 0.`
            : `For ${b}x² + ${2 * a * b}x + ${c} = 0, what is the x-coordinate of the vertex (−b / 2a)?`,
        t === 0 ? disc : t === 1 ? a + b : -a,
        [
          t === 0
            ? `Compute (${b + 4})² − 4(1)(${c}).`
            : t === 1
              ? 'The sum of roots is −b / a.'
              : `Compute −(${2 * a * b}) ÷ (2 × ${b}) = −${a}.`,
        ]
      );
    }

    case 42: {
      const p1 = a * 100;
      return q(
        t === 0
          ? `You invest $${p1} at 10% compounded annually. What is the amount after 2 years?`
          : t === 1
            ? `A sample of ${b * 10} bacteria doubles every hour. How many are there after 3 hours?`
            : `Simple interest: I = Prt. How much interest does $${p1} earn in ${b} years at 5% per year?`,
        t === 0 ? fmt(p1 * 1.21) : t === 1 ? b * 10 * 8 : fmt(p1 * 0.05 * b),
        [
          t === 0
            ? 'Multiply by 1.1² = 1.21.'
            : t === 1
              ? 'Multiply by 2³ = 8.'
              : 'Compute P × 0.05 × t.',
        ]
      );
    }

    case 43:
      return q(
        t === 0
          ? `In a 30°-60°-90° triangle, the short leg is ${a}. Find the hypotenuse.`
          : t === 1
            ? `In a 45°-45°-90° triangle, one leg is ${a}. Find the other leg.`
            : `In a 30°-60°-90° triangle, the hypotenuse is ${2 * a}. Find the short leg.`,
        t === 0 ? 2 * a : a,
        ['Use the special triangle ratios 1 : √3 : 2 and 1 : 1 : √2.']
      );

    case 44:
      return q(
        t === 0
          ? `Find the distance between (0, 0) and (${3 * a}, ${4 * a}).`
          : t === 1
            ? `Find the x-coordinate of the midpoint between (${b}, 4) and (${b + 2 * a}, 10).`
            : `Find the y-coordinate of the midpoint between (2, ${c}) and (8, ${c + 2 * b}).`,
        t === 0 ? 5 * a : t === 1 ? b + a : c + b,
        [
          t === 0
            ? 'Apply d = √(Δx² + Δy²).'
            : 'Average the two matching coordinates.',
        ]
      );

    case 45:
      return q(
        t === 0
          ? `Find the range of the numbers ${a}, ${a + b}, ${a + c + b}.`
          : t === 1
            ? `Find the population variance of ${a - b}, ${a}, and ${a + b}.`
            : `For the numbers ${a - b}, ${a}, and ${a + b}, find the sum of squared deviations from the mean.`,
        t === 0 ? c + b : t === 1 ? frac(2 * b * b, 3) : 2 * b * b,
        [
          t === 0
            ? 'Subtract the minimum from the maximum.'
            : 'The mean is the middle number; square each difference from the mean.',
        ]
      );

    case 46:
      return q(
        t === 0
          ? `Of ${a + b} athletes, ${a} play soccer. Given a person is in this group, find the probability they play soccer.`
          : t === 1
            ? `Two fair dice are rolled and the first die shows 6. What is the probability the second die shows an even number?`
            : `A box has ${b} red and ${c} green cards. After drawing 1 red card without replacement, what is the probability the next card is green?`,
        t === 0 ? frac(a, a + b) : t === 1 ? '1/2' : frac(c, b + c - 1),
        [
          t === 1
            ? 'Die rolls are independent; 3 of 6 faces are even.'
            : 'Update the numerator and denominator to match the given condition.',
        ]
      );

    case 47:
      return q(
        t === 0
          ? `If f(x) = (${b}x + ${c})², find f′(0) using the chain rule.`
          : t === 1
            ? `If f(x) = (x + ${c})², find f′(${a}).`
            : `Using the product rule on f(x) = x · (${b}x + ${c}), find f′(${a}).`,
        t === 0 ? 2 * b * c : t === 1 ? 2 * (a + c) : 2 * b * a + c,
        [
          t === 0
            ? `f′(x) = 2(${b}x + ${c}) · ${b}. Evaluate at x = 0.`
            : t === 1
              ? `f′(x) = 2(x + ${c}). Substitute x = ${a}.`
              : `f(x) = ${b}x² + ${c}x, so f′(x) = ${2 * b}x + ${c}.`,
        ]
      );

    case 48:
      return q(
        t === 0
          ? `Find the average value of f(x) = ${2 * b}x on [0, ${a}].`
          : t === 1
            ? `Find the area between y = ${b + c} and y = ${c} from x = 0 to x = ${a}.`
            : `Find the area under y = ${b} from x = 1 to x = ${1 + a}.`,
        t === 0 ? b * a : t === 1 ? b * a : b * a,
        [
          t === 0
            ? 'Divide the definite integral by the interval length.'
            : 'Integrate (top − bottom) over the interval.',
        ]
      );

    case 49:
      return q(
        t === 0
          ? `Multiply row (${a}, ${b}) by column (${c}, ${a})ᵀ.`
          : t === 1
            ? `If A = [[${a}, 0], [0, ${b}]] and B = [[${c}, 1], [2, ${a}]], find the top-left entry of AB.`
            : `If I is the 2×2 identity matrix and A = [[${a}, ${b}], [${c}, 1]], find the top-right entry of IA.`,
        t === 0 ? a * c + b * a : t === 1 ? a * c : b,
        ['Multiply matching row and column entries and add them.']
      );

    default:
      throw new RangeError(`Unknown lesson: ${id}`);
  }
}

export function packQuestions(
  id: number,
  count: number,
  exclude: number[] = []
): AttemptQuestionRef[] {
  const buckets = Array.from({ length: 3 }, (_, t) =>
    Array.from({ length: 20 }, (_, i) => 3 * i + t).filter((n) => !exclude.includes(n))
  );

  for (const bucket of buckets) {
    for (let i = bucket.length - 1; i > 0; i--) {
      const j = rnd(0, i);
      [bucket[i], bucket[j]] = [bucket[j], bucket[i]];
    }
  }

  const start = rnd(0, 2);
  const questions: AttemptQuestionRef[] = [];
  const seen = new Set(exclude.map((n) => bankQuestion(id, n).prompt));

  for (let i = 0; i < count; i++) {
    const first = (start + i) % 3;
    for (let offset = 0; offset < 3; offset++) {
      const bucket = buckets[(first + offset) % 3];
      let n = -1;
      let prob: MathProblem | null = null;
      while (bucket.length) {
        n = bucket.pop()!;
        prob = bankQuestion(id, n);
        if (!seen.has(prob.prompt)) break;
        prob = null;
      }
      if (prob) {
        seen.add(prob.prompt);
        questions.push({ id, n });
        break;
      }
    }
  }

  if (questions.length !== count) {
    throw new Error(`Not enough distinct questions for lesson ${id}`);
  }
  return questions;
}

export function makeUnitQuestions(unit: number): AttemptQuestionRef[] {
  const ids = getUnitLessons(unit).map((lesson) => lesson.id);
  const pool = ids.map((id) => packQuestions(id, 4));
  return Array.from({ length: 20 }, (_, i) => pool[i % ids.length][Math.floor(i / ids.length)]);
}
