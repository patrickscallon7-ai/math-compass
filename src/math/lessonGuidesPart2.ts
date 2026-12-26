import type { LessonGuide } from './lessonGuides';

export const LESSON_GUIDES_PART_2: Record<number, LessonGuide> = {
  25: {
    overview:
      'Mean and median both describe the "center" of a list of numbers, just in different ways. The mean levels everything out equally (fair share), while the median finds the literal middle value so one huge outlier doesn’t distort the picture.',
    vocabulary: [
      { term: 'Mean (average)', definition: 'Sum of all values divided by how many values there are.' },
      { term: 'Median', definition: 'Middle value once the data is sorted from least to greatest.' },
      { term: 'Outlier', definition: 'An unusually high or low value far from the rest of the group.' },
    ],
    steps: [
      'For the MEAN: add every value together, count how many values there are, and divide sum ÷ count.',
      'For the MEDIAN: SORT the numbers from smallest to largest first!',
      'With an ODD count, pick the single center number. With an EVEN count, average the two center numbers.',
      'When a dataset has extreme outliers (like one billionaire in a town), median represents a typical value better than mean.',
    ],
    walkthrough: {
      problem: 'Find the mean and median of 12, 4, 8, 20, and 6.',
      steps: [
        'Sort from least to greatest: 4, 6, 8, 12, 20.',
        'Mean = (4 + 6 + 8 + 12 + 20) ÷ 5 = 50 ÷ 5 = 10.',
        'Median = the middle (3rd) value of the sorted list = 8.',
      ],
      answer: 'Mean = 10, Median = 8',
    },
    commonMistakes: [
      'Finding the middle number WITHOUT sorting the list first.',
      'Dividing by the wrong count or leaving out zero values from the dataset.',
    ],
    realWorld:
      'Housing prices almost always report the median (so a single mansion doesn’t skew the neighborhood), while gradebooks usually use the mean.',
  },
  26: {
    overview:
      'Probability measures how likely an event is on a scale from 0 (impossible) to 1 (certain), often written as a fraction or percent. When two events don’t affect each other (independent), multiply their chances to find the probability that both happen.',
    vocabulary: [
      { term: 'Sample space', definition: 'The complete list of all equally likely possible outcomes.' },
      { term: 'Independent events', definition: 'Events where one outcome does not change the probability of the next (like flipping a coin twice).' },
      { term: 'Complement', definition: 'The chance an event does NOT happen: P(not A) = 1 − P(A).' },
    ],
    steps: [
      'Count all possible equally likely outcomes (the denominator).',
      'Count the favorable outcomes that match what you want (the numerator).',
      'Write P(event) = favorable ÷ total, then simplify the fraction.',
      'For two independent events A and B both occurring, multiply: P(A and B) = P(A) × P(B).',
    ],
    walkthrough: {
      problem: 'A bag has 3 green and 5 yellow marbles. Find the chance of drawing green, then rolling a 6 on a fair die.',
      steps: [
        'Total marbles = 3 + 5 = 8, so P(green) = 3/8.',
        'On a fair 6-sided die, P(rolling 6) = 1/6.',
        'Independent events → multiply: (3/8) × (1/6) = 3/48 = 1/16.',
      ],
      answer: '1/16 (P(green) = 3/8)',
    },
    commonMistakes: [
      'Using part-to-part (3/5) instead of part-to-total (3/8) as the probability fraction.',
      'Adding probabilities instead of multiplying for "A AND B" with independent events.',
    ],
    realWorld:
      'Weather forecasts, board game strategy, quality control in factories, and insurance pricing all use probability.',
  },
  27: {
    overview:
      'In a regular average, every number counts equally. In a weighted average, some numbers carry more importance or happen more times — like a final exam counting for 40% of your grade while quizzes count for 20%.',
    vocabulary: [
      { term: 'Weight', definition: 'How heavily each value counts (a count, credit hours, or decimal percent).' },
      { term: 'Weighted mean', definition: 'Sum of (value × weight) divided by the sum of all weights.' },
    ],
    steps: [
      'Multiply each value by its matching weight (or frequency count).',
      'Add all of those products together.',
      'Add up all the weights (note: if weights are percentages, they usually sum to 1.00 or 100%).',
      'Divide total weighted sum ÷ total weight.',
    ],
    walkthrough: {
      problem: 'You score 80 on two quizzes and 95 on one exam. Find the average score.',
      steps: [
        'Weighted sum = (2 × 80) + (1 × 95) = 160 + 95 = 255.',
        'Total weight (number of scores) = 2 + 1 = 3.',
        'Weighted average = 255 ÷ 3 = 85.',
      ],
      answer: '85',
    },
    commonMistakes: [
      'Just averaging 80 and 95 directly to get 87.5 — that ignores that 80 appeared twice!',
      'Forgetting to divide by the sum of weights when weights do not add up to 100%.',
    ],
    realWorld:
      'School class grades, college GPAs (weighted by credit hours), and investment portfolio returns all use weighted averages.',
  },
  28: {
    overview:
      'A limit asks: "As x slides closer and closer to a target number c, what height y is the function heading toward?" Whenever a function is smooth and unbroken (continuous) at c — like every polynomial — you can find the limit immediately by direct substitution.',
    vocabulary: [
      { term: 'Limit', definition: 'Written lim(x→c) f(x) — the value f(x) approaches as x nears c.' },
      { term: 'Continuous', definition: 'A graph with no holes, jumps, or vertical breaks at a point.' },
    ],
    steps: [
      'Always try direct substitution FIRST: plug x = c into the function.',
      'If you get a normal real number (no dividing by 0), that number IS the limit!',
      'If you get 0/0 (indeterminate), simplify/factor and cancel the common factor, then plug in c again.',
      'Check left-hand and right-hand behavior if the function is piecewise.',
    ],
    walkthrough: {
      problem: 'Find lim(x→4) of (2x² − 3x + 1).',
      steps: [
        'This is a polynomial, so it is continuous everywhere.',
        'Direct substitution: 2(4)² − 3(4) + 1 = 2(16) − 12 + 1.',
        'Simplify: 32 − 12 + 1 = 21.',
      ],
      answer: '21',
    },
    commonMistakes: [
      'Assuming a limit can only exist when f(c) is undefined — continuous points simply equal f(c).',
      'Stopping at "0/0" without factoring to simplify first.',
    ],
    realWorld:
      'Limits are the doorway to calculus, letting engineers define instantaneous speed at a single frozen instant of time.',
  },
  29: {
    overview:
      'A derivative measures the instantaneous slope (rate of change) of a curve at any exact point x. For power terms a·xⁿ, the Power Rule turns finding derivatives into one fast rhythm: bring the exponent down to multiply, then drop the exponent by 1.',
    vocabulary: [
      { term: 'Derivative (f′(x))', definition: 'Formula giving the slope of the tangent line to f(x) at any point x.' },
      { term: 'Power rule', definition: 'The derivative of xⁿ is n·x^(n − 1).' },
    ],
    steps: [
      'Differentiate term by term (additions and subtractions stay right where they are).',
      'For each term a·xⁿ: multiply coefficient a by exponent n, then subtract 1 from n.',
      'Remember two shortcuts: derivative of k·x is just k, and derivative of any constant alone is 0.',
      'If asked for f′(c) at a specific number c, plug x = c into your new derivative formula.',
    ],
    walkthrough: {
      problem: 'If f(x) = 3x³ − 5x² + 7x − 9, find f′(2).',
      steps: [
        'Differentiate each term: f′(x) = 9x² − 10x + 7 − 0.',
        'Plug in x = 2: f′(2) = 9(2²) − 10(2) + 7 = 36 − 20 + 7.',
        'Simplify: 23.',
      ],
      answer: 'f′(2) = 23',
    },
    commonMistakes: [
      'Plugging x = 2 into the ORIGINAL function f(x) instead of the derivative f′(x).',
      'Forgetting that the derivative of a standalone constant (like +9) becomes 0.',
    ],
    realWorld:
      'Position → velocity → acceleration in physics, marginal profit in business, and optimizing shapes all depend on derivatives.',
  },
  30: {
    overview:
      'While derivatives slice a function into rates of change, integrals add tiny pieces back up to find total accumulation and signed area under a curve. By the Fundamental Theorem of Calculus, evaluate an integral by finding an antiderivative F(x) and computing F(top) − F(bottom).',
    vocabulary: [
      { term: 'Antiderivative (F(x))', definition: 'A function whose derivative brings you back to f(x).' },
      { term: 'Definite integral', definition: 'Written ∫ₐᵇ f(x) dx — exact signed area between x = a and x = b.' },
    ],
    steps: [
      'Reverse the power rule on each term: add 1 to the exponent, then divide by the NEW exponent.',
      'Double-check your antiderivative F(x) by differentiating it — you should get the original f(x)!',
      'Plug in the upper bound b to get F(b).',
      'Plug in the lower bound a to get F(a).',
      'Subtract: F(b) − F(a). (Top minus bottom, never bottom minus top.)',
    ],
    walkthrough: {
      problem: 'Evaluate ∫₀³ (4x + 2) dx.',
      steps: [
        'Antiderivative: F(x) = 2x² + 2x (check: F′(x) = 4x + 2 ✓).',
        'Top bound x = 3: F(3) = 2(9) + 2(3) = 24.',
        'Bottom bound x = 0: F(0) = 0. Subtract: 24 − 0 = 24.',
      ],
      answer: '24',
    },
    commonMistakes: [
      'Using the derivative rule (multiplying and lowering exponent) instead of reversing it.',
      'Subtracting F(lower) − F(upper) instead of F(upper) − F(lower).',
    ],
    realWorld:
      'Total distance traveled from a speed graph, total energy used over a day, and curved surface areas all use definite integrals.',
  },
  31: {
    overview:
      'A vector carries both a length and a direction, written with coordinates like (3, 4). The dot product combines two vectors into a single scalar number that tells you how much they point in the same direction — if the dot product is 0, the vectors are perpendicular (90°).',
    vocabulary: [
      { term: 'Vector', definition: 'An ordered list of components representing magnitude and direction.' },
      { term: 'Dot product', definition: 'Sum of matching component products: (a, b) · (c, d) = ac + bd.' },
      { term: 'Orthogonal', definition: 'Two vectors meeting at 90°, which always have a dot product of 0.' },
    ],
    steps: [
      'Line up matching positions: first × first, second × second (and third × third in 3D).',
      'Multiply each matching pair.',
      'Add all the products together into ONE single number (do NOT return a pair!).',
    ],
    walkthrough: {
      problem: 'Find the dot product of (4, −2) and (3, 5).',
      steps: [
        'First components: 4 × 3 = 12.',
        'Second components: (−2) × 5 = −10.',
        'Add them: 12 + (−10) = 2.',
      ],
      answer: '2',
    },
    commonMistakes: [
      'Writing the answer as a vector like (12, −10) instead of adding to get the single number 2.',
      'Multiplying mismatched coordinates (first × second).',
    ],
    realWorld:
      'Game lighting shaders (measuring how directly sunlight hits a surface), AI similarity scores, and physics work (Force · Displacement) use dot products.',
  },
  32: {
    overview:
      'A 2×2 matrix packs four numbers into a square grid. Its determinant is one single number (ad − bc) that measures how much the matrix stretches or shrinks area — and if the determinant is 0, the matrix squishes everything flat and has no inverse.',
    vocabulary: [
      { term: 'Matrix', definition: 'A rectangular grid of numbers arranged in rows and columns.' },
      { term: 'Main diagonal', definition: 'Top-left (a) to bottom-right (d).' },
      { term: 'Determinant', definition: 'For [[a, b], [c, d]], det = ad − bc.' },
    ],
    steps: [
      'Identify a (top-left), b (top-right), c (bottom-left), and d (bottom-right).',
      'Multiply the main diagonal: a × d.',
      'Multiply the other diagonal: b × c.',
      'Subtract: (a × d) − (b × c). Keep negative signs carefully!',
    ],
    walkthrough: {
      problem: 'Find the determinant of [[5, 3], [2, 4]].',
      steps: [
        'Main diagonal: 5 × 4 = 20.',
        'Other diagonal: 3 × 2 = 6.',
        'Subtract: 20 − 6 = 14.',
      ],
      answer: '14',
    },
    commonMistakes: [
      'Subtracting in reverse order (bc − ad gives the opposite sign).',
      'Adding ad + bc instead of subtracting.',
    ],
    realWorld:
      'Solving systems of equations, rotating/scaling 2D graphics, and testing whether a linear transformation is reversible all use determinants.',
  },
  33: {
    overview:
      'When you count handshakes or teams of 2 where ORDER does NOT matter (Alex + Sam is the exact same pair as Sam + Alex), use combinations! The formula for pairs from n items is n(n − 1) / 2.',
    vocabulary: [
      { term: 'Combination', definition: 'A selection of items where order does NOT matter.' },
      { term: 'Double-counting', definition: 'Counting the same unordered pair twice (A with B, and B with A).' },
    ],
    steps: [
      'Ask the key question: "If I swap the two names, is it a different group?" If NO, order does NOT matter.',
      'Multiply total choices for the first pick (n) by remaining choices for the second pick (n − 1).',
      'Divide by 2 so every pair is counted only once.',
    ],
    walkthrough: {
      problem: 'How many unique handshakes happen when 8 teammates each shake hands once?',
      steps: [
        '8 choices for the first person, 7 choices for the second: 8 × 7 = 56.',
        'Since A shaking B is the same as B shaking A, divide by 2.',
        '56 ÷ 2 = 28 unique handshakes.',
      ],
      answer: '28',
    },
    commonMistakes: [
      'Forgetting to divide by 2 (giving 56 ordered pairs instead of 28 unique pairs).',
      'Using n × n instead of n × (n − 1) — a person does not shake their own hand!',
    ],
    realWorld:
      'Round-robin sports schedules, connecting network nodes, and lottery tickets all use unordered counting.',
  },
  34: {
    overview:
      'Unlike pairs, a permutation cares deeply about ORDER — 1st, 2nd, and 3rd place on a podium is different depending on who finishes where! Multiply the available choices slot by slot as items get used up.',
    vocabulary: [
      { term: 'Permutation', definition: 'An ordered arrangement where changing the order makes a new outcome.' },
      { term: 'Factorial (n!)', definition: 'Product of every whole number from n down to 1 (like 4! = 4 × 3 × 2 × 1 = 24).' },
    ],
    steps: [
      'Check if order matters ("1st/2nd/3rd", "president/VP", "PIN code"). If YES, it’s a permutation!',
      'Draw one blank slot for each position to fill.',
      'Write the number of remaining choices in each slot (n, n − 1, n − 2…).',
      'Multiply all slot counts together.',
    ],
    walkthrough: {
      problem: 'In how many ways can 6 books be picked for the 1st, 2nd, and 3rd display spots?',
      steps: [
        'Slot 1 has 6 choices, Slot 2 has 5 remaining, Slot 3 has 4 remaining.',
        'Multiply: 6 × 5 × 4 = 120.',
      ],
      answer: '120',
    },
    commonMistakes: [
      'Dividing by 2 or 6 when order actually matters.',
      'Not reducing the choice count by 1 when items cannot be reused.',
    ],
    realWorld:
      'Race podium finishes, secure passcodes, playlists, and seating charts are all permutations.',
  },
  35: {
    overview:
      'Factors divide evenly into a number (smaller or equal), while multiples come from skip-counting forward (larger or equal). The GCF helps you simplify fractions, and the LCM helps you find common denominators!',
    vocabulary: [
      { term: 'GCF', definition: 'Greatest Common Factor — largest number that divides both evenly.' },
      { term: 'LCM', definition: 'Least Common Multiple — smallest positive number both divide into evenly.' },
      { term: 'Prime factorization', definition: 'Breaking a number down into prime building blocks (like 12 = 2 × 2 × 3).' },
    ],
    steps: [
      'For GCF: list the factors of both numbers and circle the LARGEST number in both lists.',
      'For LCM: list the multiples of both numbers (start with the bigger number) until both hit a match.',
      'Fast connection shortcut: LCM(a, b) = (a × b) ÷ GCF(a, b).',
    ],
    walkthrough: {
      problem: 'Find both the GCF and LCM of 12 and 18.',
      steps: [
        'Factors of 12: 1, 2, 3, 4, 6, 12. Factors of 18: 1, 2, 3, 6, 9, 18 → GCF = 6.',
        'Use the shortcut for LCM: (12 × 18) ÷ 6 = 216 ÷ 6 = 36.',
        'Check: 12 × 3 = 36 and 18 × 2 = 36 ✓.',
      ],
      answer: 'GCF = 6, LCM = 36',
    },
    commonMistakes: [
      'Swapping factor vs multiple (remember: Factors are ≤ the numbers; Multiples are ≥ the numbers!).',
    ],
    realWorld:
      'Scheduling repeating bus routes to meet at the same time (LCM) and dividing snacks into equal gift bags (GCF) use these tools.',
  },
  36: {
    overview:
      'Scientific notation gives scientists and engineers a clean way to write giant numbers (like distances to stars) or tiny ones (like atom widths) without drowning in zeros. It always looks like a × 10ⁿ where 1 ≤ a < 10.',
    vocabulary: [
      { term: 'Coefficient (a)', definition: 'A number at least 1 and strictly less than 10.' },
      { term: 'Power of 10 (10ⁿ)', definition: 'Positive n shifts the decimal RIGHT (big number); negative n shifts LEFT (tiny number).' },
    ],
    steps: [
      'To turn scientific → standard: move the decimal n places RIGHT if n is positive, or LEFT if n is negative, filling empty hops with zeros.',
      'To turn standard → scientific: place the decimal right after the FIRST nonzero digit.',
      'Count how many spots you moved it to get exponent n (big number ≥ 10 gets +, tiny number < 1 gets −).',
    ],
    walkthrough: {
      problem: 'Write 4.2 × 10⁵ in standard form, and write 0.0007 in scientific notation.',
      steps: [
        '4.2 × 10⁵: hop the decimal 5 places right → 420,000.',
        '0.0007: move decimal 4 places right to reach 7. Since original was tiny, exponent is −4 → 7 × 10⁻⁴.',
      ],
      answer: '420,000 and 7 × 10⁻⁴',
    },
    commonMistakes: [
      'Thinking the exponent equals the number of trailing zeros (it actually counts decimal hops!).',
      'Leaving the coefficient outside 1 to 10 (write 3.2 × 10⁴, not 32 × 10³).',
    ],
    realWorld:
      'Astronomy distances, microscope measurements, computer clock speeds, and national budgets all rely on scientific notation.',
  },
  37: {
    overview:
      'A proportion says two ratios are equal (a/b = c/d). Whenever one part is missing, cross-multiply (ad = bc) or scale straight across! Percent change uses the same idea to show how much something grew or shrank compared to its starting value.',
    vocabulary: [
      { term: 'Proportion', definition: 'An equation stating two ratios or fractions are equal: a/b = c/d.' },
      { term: 'Cross-products', definition: 'In a/b = c/d, the diagonal products are always equal: a·d = b·c.' },
      { term: 'Percent change', definition: '((New − Original) ÷ Original) × 100%.' },
    ],
    steps: [
      'For a proportion a/b = c/d: check if you can spot a clean scale factor side-to-side (×2, ×3, ×4).',
      'If not, cross-multiply: set a·d = b·c and solve the 1-step equation.',
      'For percent change: find the CHANGE first (New − Old).',
      'Divide the change by the ORIGINAL starting value (never the new value!), then multiply by 100.',
    ],
    walkthrough: {
      problem: 'Solve 3/5 = x/20, and find the percent increase from $40 to $50.',
      steps: [
        'For 3/5 = x/20: denominator grew by ×4 (5 → 20), so scale numerator by ×4 → x = 12.',
        'For percent increase: change = $50 − $40 = $10.',
        'Divide by original $40: 10 ÷ 40 = 0.25 → 25% increase.',
      ],
      answer: 'x = 12 and 25% increase',
    },
    commonMistakes: [
      'Dividing by the NEW value instead of the ORIGINAL starting value in percent change.',
    ],
    realWorld:
      'Map scale readings, currency exchange rates, stock market returns, and school enrollment growth all use proportions and percent change.',
  },
  38: {
    overview:
      'An inequality compares two expressions using <, ≤, >, or ≥ instead of =. You solve it almost identically to an equation — with ONE crucial twist: multiplying or dividing BOTH sides by a NEGATIVE number flips the inequality sign!',
    vocabulary: [
      { term: 'Inequality symbols', definition: '< less than, ≤ less than or equal, > greater than, ≥ greater than or equal.' },
      { term: 'Flip rule', definition: 'Multiply/divide both sides by a negative → reverse the sign (< becomes >).' },
    ],
    steps: [
      'Undo addition or subtraction on both sides (sign stays the same!).',
      'Undo multiplication or division on both sides.',
      'If you multiplied or divided by a NEGATIVE number, FLIP the inequality arrow immediately.',
      'Test one easy number from your solution range in the original inequality to double-check!',
    ],
    walkthrough: {
      problem: 'Solve −2x + 5 ≤ 13.',
      steps: [
        'Subtract 5 from both sides: −2x ≤ 8.',
        'Divide both sides by −2 AND flip ≤ to ≥: x ≥ −4.',
        'Check with x = 0 (which is ≥ −4): −2(0) + 5 = 5 ≤ 13 ✓.',
      ],
      answer: 'x ≥ −4',
    },
    commonMistakes: [
      'Forgetting to flip the arrow when dividing by a negative number.',
      'Flipping the arrow just because the number on the RIGHT side is negative (only flip when multiplying/dividing by a negative!).',
    ],
    realWorld:
      'Budgets ("spend at most $50"), roller-coaster height requirements ("at least 48 inches"), and speed limits are all inequalities.',
  },
  39: {
    overview:
      'Every circle is defined by its radius (distance from center to edge) and the constant π ≈ 3.14159 (the ratio of any circle’s outer distance to its width). Remember the rhyme: "Circumference is distance around (2πr), Area is space inside (πr²)."',
    vocabulary: [
      { term: 'Radius (r)', definition: 'Distance from the exact center to any point on the edge.' },
      { term: 'Diameter (d)', definition: 'Full width straight through the center: d = 2r.' },
      { term: 'Circumference (C)', definition: 'Perimeter all the way around a circle: C = 2πr = πd.' },
    ],
    steps: [
      'Check if the problem gave you radius r or diameter d. If given d, divide by 2 FIRST to get r!',
      'For Circumference (around): compute C = 2πr.',
      'For Area (inside): square r FIRST, then multiply by π → A = πr².',
      'Leave answers with π for exact form (like 25π), or multiply by 3.14159 for a decimal estimate.',
    ],
    walkthrough: {
      problem: 'A pizza has a diameter of 12 inches. Find its exact circumference and area.',
      steps: [
        'Radius r = 12 ÷ 2 = 6 inches.',
        'Circumference = 2π(6) = 12π inches.',
        'Area = π(6²) = 36π square inches.',
      ],
      answer: 'C = 12π in, A = 36π in²',
    },
    commonMistakes: [
      'Plugging the diameter straight into A = πr² without halving it first!',
      'Mixing up 2πr (circumference) and πr² (area).',
    ],
    realWorld:
      'Pizza sizing, bicycle tire distance per turn, round garden fencing, and clock design all use circumference and area.',
  },
  40: {
    overview:
      'Volume measures how much 3D space fits inside an object (cubic units like cm³). For every straight-sided prism or cylinder, the big idea is identical: find the area of the flat base B, then stack it up by multiplying by the height h (V = B × h).',
    vocabulary: [
      { term: 'Volume (V)', definition: 'Total 3D space inside a shape, measured in cubic units (m³, in³, cm³).' },
      { term: 'Base area (B)', definition: 'Area of the flat bottom face (l·w for a box, πr² for a cylinder).' },
    ],
    steps: [
      'Identify the flat base shape (rectangle, triangle, or circle).',
      'Compute the area of that base B.',
      'Multiply B × height h.',
      'Attach cubic units (cm³, ft³, m³).',
    ],
    walkthrough: {
      problem: 'Find the volume of a storage box measuring 8 cm × 5 cm × 4 cm.',
      steps: [
        'Base area B = length × width = 8 × 5 = 40 cm².',
        'Multiply by height h = 4 cm: V = 40 × 4 = 160 cm³.',
      ],
      answer: '160 cm³',
    },
    commonMistakes: [
      'Adding the dimensions (8 + 5 + 4) instead of multiplying them.',
      'Reporting square units (cm²) instead of cubic units (cm³) for volume.',
    ],
    realWorld:
      'Shipping boxes, swimming pool water capacity, soup cans, and moving-truck space all measure volume.',
  },
  41: {
    overview:
      'Not every quadratic factors neatly with whole numbers — that’s where the Quadratic Formula saves the day! It solves EVERY equation ax² + bx + c = 0 cleanly, and the piece inside the square root (the discriminant b² − 4ac) immediately tells you how many real answers exist.',
    vocabulary: [
      { term: 'Standard form', definition: 'ax² + bx + c = 0, with a ≠ 0.' },
      { term: 'Discriminant (Δ)', definition: 'b² − 4ac: positive → 2 real roots, zero → 1 real root, negative → no real roots.' },
    ],
    steps: [
      'Move every term to one side so the equation equals 0.',
      'Read off a (in front of x²), b (in front of x), and c (constant) WITH their signs.',
      'Calculate the discriminant: b² − 4ac.',
      'Plug into x = (−b ± √(b² − 4ac)) / (2a).',
      'Compute both the + branch and the − branch to get both solutions.',
    ],
    walkthrough: {
      problem: 'Find the discriminant and solutions of x² + 5x + 6 = 0 using the quadratic formula.',
      steps: [
        'Here a = 1, b = 5, c = 6.',
        'Discriminant = 5² − 4(1)(6) = 25 − 24 = 1 (positive → 2 real solutions!).',
        'x = (−5 ± √1) / 2 → (−5 + 1)/2 = −2 and (−5 − 1)/2 = −3.',
      ],
      answer: 'Discriminant = 1; x = −2, −3',
    },
    commonMistakes: [
      'Forgetting parentheses on (−b)² when b is negative.',
      'Forgetting to divide the ENTIRE top (−b ± √disc) by 2a — not just the square root.',
    ],
    realWorld:
      'Physics projectile trajectories, bridge suspension arches, and engineering design equations rely on the quadratic formula.',
  },
  42: {
    overview:
      'Simple interest earns money only on your starting deposit. Compound interest earns interest ON TOP of your previous interest too — which is why savings grow faster and faster over time according to A = P(1 + r)^t!',
    vocabulary: [
      { term: 'Principal (P)', definition: 'Starting amount deposited or borrowed.' },
      { term: 'Rate (r)', definition: 'Annual interest rate written as a decimal (5% = 0.05).' },
      { term: 'Compound growth', definition: 'Each period multiplies the entire current balance by (1 + r).' },
    ],
    steps: [
      'Convert the percentage rate r to a decimal (divide by 100).',
      'Add 1 + r (this is your yearly growth multiplier).',
      'Raise that multiplier to the number of years t.',
      'Multiply by your starting principal P.',
      'To find just the INTEREST earned, subtract P from your final balance A.',
    ],
    walkthrough: {
      problem: '$200 is invested at 10% compounded annually for 2 years. Find the balance.',
      steps: [
        'P = 200, r = 0.10, t = 2.',
        'Growth factor: (1 + 0.10)² = (1.1)² = 1.21.',
        'Final balance: 200 × 1.21 = $242 (interest earned = $42).',
      ],
      answer: '$242',
    },
    commonMistakes: [
      'Forgetting to turn 10% into 0.10 (plugging in 10 instead of 0.10).',
      'Using simple interest (200 × 0.10 × 2 = $40) instead of compounding (extra $2 earned on Year 1’s interest!).',
    ],
    realWorld:
      'Savings accounts, retirement investing, student loan balances, and population growth all follow compound growth.',
  },
  43: {
    overview:
      'Two right triangles show up everywhere in math and engineering: 45°-45°-90° and 30°-60°-90°. Because their side ratios never change, you can find exact side lengths in seconds without needing a calculator or decimal rounding!',
    vocabulary: [
      { term: '45°-45°-90° ratio', definition: 'Sides are x : x : x√2 (two equal legs, hypotenuse is leg × √2).' },
      { term: '30°-60°-90° ratio', definition: 'Sides are x : x√3 : 2x (short leg across 30°, long leg across 60°, hypotenuse across 90°).' },
    ],
    steps: [
      'Identify which special triangle you have (look at the acute angles).',
      'For 30°-60°-90°: always find the SHORT leg (opposite 30°) first — then multiply by 2 for hypotenuse, or by √3 for long leg.',
      'For 45°-45°-90°: both legs match, and hypotenuse = leg × √2.',
    ],
    walkthrough: {
      problem: 'In a 30°-60°-90° triangle, the short leg is 7. Find the long leg and hypotenuse.',
      steps: [
        'Short leg (opposite 30°) = 7.',
        'Long leg (opposite 60°) = 7√3.',
        'Hypotenuse (opposite 90°) = 2 × 7 = 14.',
      ],
      answer: 'Long leg = 7√3, Hypotenuse = 14',
    },
    commonMistakes: [
      'Swapping √3 and 2 in a 30°-60°-90° triangle (remember: 2 > √3 ≈ 1.73, so 2x is always the longest side!).',
    ],
    realWorld:
      'Carpenter squares, hexagonal honeycombs, roof angles, and unit-circle trigonometry values all come straight from these two triangles.',
  },
  44: {
    overview:
      'The Distance Formula is literally the Pythagorean Theorem drawn on a coordinate grid: find how far across (Δx), find how far up (Δy), and compute √(Δx² + Δy²). The Midpoint Formula simply averages the two x-values and averages the two y-values.',
    vocabulary: [
      { term: 'Distance formula', definition: 'd = √((x₂ − x₁)² + (y₂ − y₁)²).' },
      { term: 'Midpoint', definition: 'The exact halfway point: ((x₁ + x₂)/2, (y₁ + y₂)/2).' },
    ],
    steps: [
      'For Distance: subtract x₂ − x₁ and y₂ − y₁, square both, add them, and take the square root.',
      'For Midpoint: ADD the x-values and divide by 2; ADD the y-values and divide by 2.',
      'Remember: distance is ONE positive number; midpoint is an ordered pair (x, y).',
    ],
    walkthrough: {
      problem: 'Find the distance and midpoint between (1, 2) and (7, 10).',
      steps: [
        'Changes: Δx = 7 − 1 = 6, Δy = 10 − 2 = 8.',
        'Distance = √(6² + 8²) = √(36 + 64) = √100 = 10.',
        'Midpoint = ((1 + 7)/2, (2 + 10)/2) = (4, 6).',
      ],
      answer: 'Distance = 10, Midpoint = (4, 6)',
    },
    commonMistakes: [
      'Subtracting instead of adding inside the midpoint formula.',
      'Forgetting the square root step at the end of the distance formula.',
    ],
    realWorld:
      'Map distance calculations, drone flight paths, and finding the center point to meet a friend halfway use distance and midpoint.',
  },
  45: {
    overview:
      'Mean and median tell you the center of data — range and standard deviation tell you how SPREAD OUT the data is! A tight cluster around the average has a tiny standard deviation; wildly scattered values have a large one.',
    vocabulary: [
      { term: 'Range', definition: 'Maximum value minus minimum value (simple total spread).' },
      { term: 'Variance', definition: 'Average of the squared distances from the mean.' },
      { term: 'Standard deviation (σ)', definition: 'Square root of variance — typical distance of points from the mean.' },
    ],
    steps: [
      'For Range: identify the largest number and smallest number, then subtract max − min.',
      'For Standard Deviation: find the mean, subtract the mean from each value, square each difference, average those squares (variance), and take the square root.',
      'Notice if every value in a list is identical (like 5, 5, 5), both range and standard deviation are 0.',
    ],
    walkthrough: {
      problem: 'Find the range and population standard deviation of 4, 6, and 8.',
      steps: [
        'Range = 8 − 4 = 4.',
        'Mean = (4 + 6 + 8) ÷ 3 = 6. Deviations from mean: −2, 0, +2.',
        'Squared deviations: 4, 0, 4 → Variance = 8 ÷ 3 ≈ 2.67 → SD ≈ √2.67 ≈ 1.63.',
      ],
      answer: 'Range = 4, SD ≈ 1.63',
    },
    commonMistakes: [
      'Forgetting to take the square root at the end (stopping at variance instead of standard deviation).',
    ],
    realWorld:
      'Weather consistency, sports player reliability, and manufacturing quality checks all measure spread with range and standard deviation.',
  },
  46: {
    overview:
      'Conditional probability updates your odds once you learn NEW information. Written P(A | B) — read "probability of A GIVEN B" — it shrinks your denominator down to only the cases where B actually happened.',
    vocabulary: [
      { term: 'Given (|)', definition: 'Restricts attention exclusively to the condition written after the vertical bar.' },
      { term: 'Formula', definition: 'P(A | B) = P(A and B) ÷ P(B), or counts: (both A and B) ÷ (total B).' },
    ],
    steps: [
      'Read the "given" phrase first — that becomes your NEW total denominator!',
      'Among ONLY those cases, count how many also satisfy event A (your numerator).',
      'Divide numerator ÷ denominator and simplify the fraction.',
    ],
    walkthrough: {
      problem: 'Out of 20 students, 12 study math, 8 play soccer, and 5 do both. Given a student plays soccer, what is the chance they study math?',
      steps: [
        'Condition "plays soccer" shrinks the denominator to 8 (not 20!).',
        'Out of those 8 soccer players, 5 also study math.',
        'P(math | soccer) = 5/8.',
      ],
      answer: '5/8',
    },
    commonMistakes: [
      'Leaving the original grand total (20) in the denominator instead of narrowing to the condition (8).',
      'Confusing P(A | B) with P(B | A) — they almost always have different denominators!',
    ],
    realWorld:
      'Medical test accuracy, spam filters, and weather forecasting ("chance of rain given dark clouds") all use conditional probability.',
  },
  47: {
    overview:
      'When functions get multiplied together or nested inside one another, the simple power rule alone isn’t enough. The Product Rule handles f(x)·g(x), and the Chain Rule handles "function inside a function" like (3x + 2)⁵ by differentiating from the outside in!',
    vocabulary: [
      { term: 'Product rule', definition: '(f · g)′ = f′·g + f·g′.' },
      { term: 'Chain rule', definition: 'd/dx[f(g(x))] = f′(g(x)) · g′(x) — outer derivative times inner derivative.' },
    ],
    steps: [
      'For a nested function f(g(x)): identify the OUTER layer and the INNER layer.',
      'Differentiate the outer layer while keeping the inner expression UNTOUCHED inside.',
      'Multiply by the derivative of the inner expression ("chain on" the inner derivative).',
      'Simplify or substitute your target x value.',
    ],
    walkthrough: {
      problem: 'Find f′(1) for f(x) = (3x + 2)² using the chain rule.',
      steps: [
        'Outer: u² → 2u. Inner: u = 3x + 2 → u′ = 3.',
        'Combine: f′(x) = 2(3x + 2) · 3 = 6(3x + 2).',
        'Substitute x = 1: f′(1) = 6(3(1) + 2) = 6 × 5 = 30.',
      ],
      answer: '30',
    },
    commonMistakes: [
      'Forgetting to multiply by the inner derivative (stopping at 2(3x + 2) without ×3!).',
      'Differentiating a product as f′·g′ instead of f′g + fg′.',
    ],
    realWorld:
      'Training neural networks (backpropagation is literally the chain rule!), physics motion models, and economics rates use these rules constantly.',
  },
  48: {
    overview:
      'Imagine smoothing out a bumpy curve into a flat horizontal bar that holds the EXACT same area — the height of that bar is the function’s average value! Divide the definite integral by the width of the interval: (1 / (b − a)) ∫ₐᵇ f(x) dx.',
    vocabulary: [
      { term: 'Average value', definition: 'Total accumulated area divided by interval width (b − a).' },
      { term: 'Area between curves', definition: '∫ₐᵇ (top curve − bottom curve) dx.' },
    ],
    steps: [
      'Compute the definite integral ∫ₐᵇ f(x) dx using the antiderivative F(b) − F(a).',
      'Find the interval width: b − a.',
      'Divide your integral result by (b − a).',
      'Sanity check: the average value should sit comfortably between the curve’s lowest and highest heights on [a, b].',
    ],
    walkthrough: {
      problem: 'Find the average value of f(x) = 6x on [0, 4].',
      steps: [
        'Antiderivative: F(x) = 3x².',
        'Definite integral from 0 to 4: F(4) − F(0) = 3(16) − 0 = 48.',
        'Divide by width (4 − 0 = 4): 48 ÷ 4 = 12.',
      ],
      answer: '12',
    },
    commonMistakes: [
      'Stopping after computing the integral (48) and forgetting to divide by interval length (4).',
    ],
    realWorld:
      'Finding average daily temperature from a continuous sensor graph or average power draw over a month uses this formula.',
  },
  49: {
    overview:
      'Matrix multiplication combines two grids of numbers so you can stack 3D rotations, solve huge systems, or run computer graphics in one step. Every entry (row i, column j) in the answer is simply the dot product of ROW i from the first matrix with COLUMN j from the second matrix!',
    vocabulary: [
      { term: 'Row × Column rule', definition: 'Entry (i, j) of AB equals (row i of A) · (column j of B).' },
      { term: 'Non-commutative', definition: 'In general, A × B ≠ B × A — matrix multiplication order MATTERS!' },
    ],
    steps: [
      'Check dimensions: the number of columns in A must equal the number of rows in B.',
      'To fill top-left (1, 1): dot Row 1 of A with Column 1 of B.',
      'To fill top-right (1, 2): dot Row 1 of A with Column 2 of B.',
      'Repeat for bottom-left (Row 2 · Col 1) and bottom-right (Row 2 · Col 2).',
    ],
    walkthrough: {
      problem: 'Multiply [[2, 1], [0, 3]] × [[4, 2], [5, 1]].',
      steps: [
        'Top-left: (2, 1) · (4, 5) = 8 + 5 = 13.',
        'Top-right: (2, 1) · (2, 1) = 4 + 1 = 5.',
        'Bottom-left: (0, 3) · (4, 5) = 0 + 15 = 15. Bottom-right: (0, 3) · (2, 1) = 0 + 3 = 3.',
      ],
      answer: '[[13, 5], [15, 3]]',
    },
    commonMistakes: [
      'Multiplying entry-by-entry instead of taking row · column dot products.',
      'Assuming AB gives the same result as BA.',
    ],
    realWorld:
      'Every video game frame, 3D animation, GPS coordinate transform, and neural network layer runs on matrix multiplication.',
  },
};
