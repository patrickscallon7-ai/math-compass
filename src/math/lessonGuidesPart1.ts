import type { LessonGuide } from './lessonGuides';

export const LESSON_GUIDES_PART_1: Record<number, LessonGuide> = {
  0: {
    overview:
      'Our number system uses base 10, which means every time a digit moves one spot to the left, it becomes 10 times bigger. Learning place value is the foundation for every calculation you will ever do — once you can read a number by its places, rounding, adding, decimals, and money all click into place.',
    vocabulary: [
      { term: 'Digit', definition: 'Any single symbol from 0 through 9 used to build a number.' },
      { term: 'Place value', definition: 'How much a digit is worth based on its position (ones, tens, hundreds, thousands…).' },
      { term: 'Expanded form', definition: 'Writing a number as the sum of each digit’s value, like 4,582 = 4,000 + 500 + 80 + 2.' },
    ],
    steps: [
      'Start from the right side of a whole number (or the decimal point) and label the places: ones, tens, hundreds, thousands, ten-thousands.',
      'Find the digit sitting in the place the question asks for.',
      'Multiply that digit by the value of its place (×1 for ones, ×10 for tens, ×100 for hundreds, ×1,000 for thousands).',
      'Double-check by writing the whole number in expanded form to confirm every piece adds back up.',
    ],
    walkthrough: {
      problem: 'In 7,349, what is the value of the 3, and what is the number in expanded form?',
      steps: [
        'Label places from right to left: 9 is ones, 4 is tens, 3 is hundreds, 7 is thousands.',
        'The 3 is in the hundreds place, so its value is 3 × 100 = 300.',
        'Expanded form: 7,000 + 300 + 40 + 9 = 7,349.',
      ],
      answer: '300 (7,000 + 300 + 40 + 9)',
    },
    commonMistakes: [
      'Saying the value of the 5 in 4,582 is just "5" — that names the digit, not its value (500).',
      'Counting places from left to right instead of starting at the ones place on the right.',
    ],
    realWorld:
      'Knowing why $4,050 is very different from $450 comes straight from place value and holding empty places with zero.',
  },
  1: {
    overview:
      'Addition combines quantities together, and subtraction finds either what is left or the difference between two numbers. You can solve both with standard stacked columns OR by breaking numbers into friendly tens and ones in your head — use whichever method makes the numbers clearest to you.',
    vocabulary: [
      { term: 'Sum', definition: 'The result of adding numbers together.' },
      { term: 'Difference', definition: 'The result of subtracting one number from another.' },
      { term: 'Regrouping', definition: 'Trading 10 ones for 1 ten (carrying) or 1 ten for 10 ones (borrowing) across places.' },
    ],
    steps: [
      'Line up the ones under ones, tens under tens, and hundreds under hundreds.',
      'For addition, add column by column from right to left; when a column hits 10 or more, write the ones digit and carry the tens digit left.',
      'For subtraction, subtract from right to left; if the top digit is smaller than the bottom digit, borrow 1 from the next column left (+10 to your current digit).',
      'Or use mental decomposition: subtract the tens first, then subtract the ones (for example, 142 − 35 → 142 − 30 = 112 → 112 − 5 = 107).',
      'Always check subtraction by adding your answer back to the number you subtracted.',
    ],
    walkthrough: {
      problem: 'Calculate 214 − 68 and check your work.',
      steps: [
        'Subtract the tens: 214 − 60 = 154.',
        'Subtract the ones: 154 − 8 = 146.',
        'Check with addition: 146 + 68 = 214. Exact match!',
      ],
      answer: '146',
    },
    commonMistakes: [
      'Flipping the digits when subtracting ("8 − 4 instead of borrowing for 4 − 8"). Always subtract bottom from top.',
      'Forgetting to reduce the neighbor column by 1 after borrowing.',
    ],
    realWorld:
      'Making change at a store, tracking savings toward a goal, and figuring out how many miles remain on a trip all use addition and subtraction.',
  },
  2: {
    overview:
      'Multiplication is fast repeated addition of equal groups (4 groups of 6 = 24), and division is the exact reverse — splitting a total into equal groups or finding how many go in each group. Because they undo each other, every multiplication fact gives you two division facts for free.',
    vocabulary: [
      { term: 'Factor', definition: 'One of the numbers being multiplied (in 6 × 7 = 42, 6 and 7 are factors).' },
      { term: 'Product', definition: 'The answer to a multiplication problem.' },
      { term: 'Quotient', definition: 'The answer to a division problem.' },
    ],
    steps: [
      'Ask what the problem is building: equal groups combined (multiply) or a total shared equally (divide).',
      'For larger multiplication, split into place values (partial products): 14 × 6 = (10 × 6) + (4 × 6) = 60 + 24 = 84.',
      'For division, think "divisor × what = dividend?" — turn division into a missing-factor multiplication question.',
      'For multi-digit division, chip away easy chunks (10×, 5×, 2×) or use long division step by step.',
      'Check division by multiplying: quotient × divisor should equal your starting number.',
    ],
    walkthrough: {
      problem: 'Solve 84 ÷ 7 using inverse multiplication.',
      steps: [
        'Rewrite as: 7 × ? = 84.',
        'Use a friendly chunk: 7 × 10 = 70, leaving 84 − 70 = 14.',
        '7 × 2 = 14, so total groups = 10 + 2 = 12.',
        'Check: 7 × 12 = 84.',
      ],
      answer: '12',
    },
    commonMistakes: [
      'Mixing up the order in division (84 ÷ 7 is not the same as 7 ÷ 84).',
      'Forgetting a zero placeholder in the middle of a quotient like 412 ÷ 4 = 103 (not 13).',
    ],
    realWorld:
      'Splitting a restaurant bill evenly among friends, doubling a recipe, and figuring out hours needed to read a book all rely on multiplication and division.',
  },
  3: {
    overview:
      'When a math expression mixes adding, multiplying, powers, and parentheses, everyone needs to follow the same order so we all get the exact same answer. That agreed sequence is the Order of Operations (often remembered as PEMDAS or GEMS).',
    vocabulary: [
      { term: 'Expression', definition: 'A math phrase made of numbers and operations with no equals sign.' },
      { term: 'Grouping symbols', definition: 'Parentheses ( ), brackets [ ], or fraction bars that say "do this first."' },
      { term: 'Exponent', definition: 'A small raised number telling how many times to multiply the base by itself.' },
    ],
    steps: [
      'Step 1 — Grouping: simplify inside parentheses or brackets first (innermost pair first).',
      'Step 2 — Exponents: evaluate powers and square roots next.',
      'Step 3 — Multiply & Divide: do ALL multiplication and division in order from LEFT to RIGHT (they tie in priority).',
      'Step 4 — Add & Subtract: do ALL addition and subtraction in order from LEFT to RIGHT (they also tie in priority).',
      'Rewrite the whole expression after each step so nothing gets lost.',
    ],
    walkthrough: {
      problem: 'Evaluate 4 + 3 × (8 − 2) ÷ 2.',
      steps: [
        'Parentheses first: (8 − 2) = 6 → expression becomes 4 + 3 × 6 ÷ 2.',
        'Multiply and divide left to right: 3 × 6 = 18, then 18 ÷ 2 = 9 → expression becomes 4 + 9.',
        'Add last: 4 + 9 = 13.',
      ],
      answer: '13',
    },
    commonMistakes: [
      'Doing all multiplication before ALL division — in 20 ÷ 4 × 5, go left to right: (20 ÷ 4) × 5 = 25, not 20 ÷ 20 = 1.',
      'Adding before multiplying (in 2 + 3 × 4, multiply 3 × 4 first to get 14, not 20).',
    ],
    realWorld:
      'Spreadsheets, calculators, and computer code follow this exact order so formulas like total = shipping + price × quantity work accurately.',
  },
  4: {
    overview:
      'A fraction shows equal parts of a whole. Equivalent fractions look different on paper (like 2/4 and 1/2) because the whole is cut into different-sized slices, yet they represent the exact same amount. Simplifying writes a fraction in its cleanest, smallest whole-number terms.',
    vocabulary: [
      { term: 'Numerator', definition: 'The top number — tells how many equal slices you have.' },
      { term: 'Denominator', definition: 'The bottom number — tells how many equal slices make one whole.' },
      { term: 'Greatest common factor (GCF)', definition: 'The largest whole number that divides evenly into both top and bottom.' },
    ],
    steps: [
      'Remember the golden rule: multiply or divide BOTH top and bottom by the same nonzero number.',
      'To build an equivalent fraction, multiply top and bottom by 2, 3, 4, etc. (for example, 2/3 × 4/4 = 8/12).',
      'To simplify a fraction, find the GCF of the numerator and denominator.',
      'Divide both the numerator and the denominator by the GCF.',
      'Check if any number greater than 1 still divides both — if not, it is in lowest terms.',
    ],
    walkthrough: {
      problem: 'Simplify 18/24 to lowest terms.',
      steps: [
        'Factors of 18: 1, 2, 3, 6, 9, 18. Factors of 24: 1, 2, 3, 4, 6, 8, 12, 24.',
        'The greatest common factor (GCF) is 6.',
        'Divide top and bottom by 6: (18 ÷ 6)/(24 ÷ 6) = 3/4.',
      ],
      answer: '3/4',
    },
    commonMistakes: [
      'Adding or subtracting the same number from top and bottom (3/4 is NOT equal to 4/5).',
      'Stopping halfway (simplifying 18/24 to 9/12 works, but both still divide by 3 to reach 3/4).',
    ],
    realWorld:
      'Measuring cups (2/4 cup = 1/2 cup), musical rhythms, and cutting pizzas or recipes into equal shares all use equivalent fractions.',
  },
  5: {
    overview:
      'You can only add or subtract fractions directly when the pieces are the same size — meaning they share the same denominator. If the denominators differ, first rename one or both fractions using a common denominator, then add or subtract only the numerators.',
    vocabulary: [
      { term: 'Common denominator', definition: 'A shared bottom number that both original denominators divide into evenly.' },
      { term: 'Least common denominator (LCD)', definition: 'The smallest positive common multiple of the denominators.' },
    ],
    steps: [
      'Check if the denominators already match. If they do, skip straight to adding the numerators.',
      'If they differ, find the LCD (or multiply the two denominators if they share no factors).',
      'Rename each fraction as an equivalent fraction with that shared denominator.',
      'Add (or subtract) the numerators while KEEPING the denominator the same.',
      'Simplify your final fraction (or convert improper fractions to mixed numbers if asked).',
    ],
    walkthrough: {
      problem: 'Add 1/3 + 1/4.',
      steps: [
        'Multiples of 3: 3, 6, 9, 12. Multiples of 4: 4, 8, 12. So the LCD is 12.',
        'Rename 1/3 as 4/12 (×4/4) and 1/4 as 3/12 (×3/3).',
        'Add numerators, keep denominator: 4/12 + 3/12 = 7/12.',
      ],
      answer: '7/12',
    },
    commonMistakes: [
      'Adding denominators together ("1/3 + 1/4 = 2/7" is a classic trap — the slice size stays twelfths!).',
      'Changing the denominator without multiplying the numerator by the same number.',
    ],
    realWorld:
      'Combining 1/2 cup and 1/3 cup of flour or adding 3/4 mile to 1/2 mile of a walk both require matching slice sizes first.',
  },
  6: {
    overview:
      'Multiplying fractions actually asks for a "fraction of a fraction" — for instance, 1/2 × 1/3 means half of one-third, which is a smaller piece (1/6). Best of all, you do NOT need a common denominator: just multiply straight across (top × top, bottom × bottom) and simplify.',
    vocabulary: [
      { term: 'Reciprocal', definition: 'A fraction flipped upside down (the reciprocal of 3/4 is 4/3), used when dividing fractions.' },
      { term: 'Cross-canceling', definition: 'Dividing any top number and any bottom number by a shared factor before multiplying.' },
    ],
    steps: [
      'Convert any whole numbers to fractions over 1 (for example, 5 = 5/1) and mixed numbers to improper fractions.',
      'Optional shortcut: cross-cancel common factors between any numerator and denominator.',
      'Multiply numerator × numerator to get the new top.',
      'Multiply denominator × denominator to get the new bottom.',
      'Simplify your answer to lowest terms. (Bonus: to DIVIDE by a fraction, multiply by its reciprocal!)',
    ],
    walkthrough: {
      problem: 'Multiply 2/5 × 3/4 and simplify.',
      steps: [
        'Multiply numerators: 2 × 3 = 6.',
        'Multiply denominators: 5 × 4 = 20.',
        'Simplify 6/20 by dividing top and bottom by 2 → 3/10.',
      ],
      answer: '3/10',
    },
    commonMistakes: [
      'Wasting effort finding a common denominator for multiplication (you only need that for + and −).',
      'Expecting the answer to get bigger — multiplying by a fraction smaller than 1 shrinks the value.',
    ],
    realWorld:
      'Taking half of a recipe that calls for 3/4 cup of sugar uses 1/2 × 3/4 = 3/8 cup.',
  },
  7: {
    overview:
      'Fractions, decimals, and percents are three outfits for the exact same number. "Percent" literally means "out of 100" (per cent). Once you see that 50% = 0.50 = 1/2, moving between all three forms becomes effortless.',
    vocabulary: [
      { term: 'Percent (%)', definition: 'A ratio comparing a number to 100 (so 25% means 25 out of 100).' },
      { term: 'Decimal', definition: 'A base-10 number using a point to show tenths, hundredths, and thousandths.' },
    ],
    steps: [
      'Percent → Decimal: divide by 100 (move the decimal point 2 places LEFT). Example: 35% → 0.35.',
      'Decimal → Percent: multiply by 100 (move the decimal point 2 places RIGHT) and add %. Example: 0.08 → 8%.',
      'Percent → Fraction: write the number over 100, then simplify. Example: 40% = 40/100 = 2/5.',
      'Fraction → Decimal: divide the numerator by the denominator (top ÷ bottom). Example: 3/4 = 3 ÷ 4 = 0.75.',
    ],
    walkthrough: {
      problem: 'Convert 7.5% to a decimal, and convert 3/5 to a percent.',
      steps: [
        'For 7.5%, move the decimal two places left (adding a placeholder zero): 0.075.',
        'For 3/5, divide 3 ÷ 5 = 0.6.',
        'Move the decimal two places right: 0.6 → 60%.',
      ],
      answer: '0.075 and 60%',
    },
    commonMistakes: [
      'Writing 5% as 0.5 instead of 0.05 (0.5 is 50%, not 5%!).',
      'Moving the decimal only one place instead of two when dividing or multiplying by 100.',
    ],
    realWorld:
      'Test scores, battery levels, sales tax, interest rates, and nutrition labels all switch seamlessly between decimals and percents.',
  },
  8: {
    overview:
      'Finding a percent of a number answers everyday questions like "How much is a 20% discount?" or "What is a 15% tip?" Remember that in math, the word "of" means multiply — turn the percent into a decimal and multiply by the whole amount.',
    vocabulary: [
      { term: 'Discount', definition: 'The dollar amount subtracted from the original price during a sale.' },
      { term: 'Markup / Tax', definition: 'A percentage added on top of a starting price.' },
    ],
    steps: [
      'Convert the percent into a decimal (divide by 100).',
      'Multiply that decimal by the starting number to find the "part."',
      'Mental benchmark trick: 10% moves the decimal 1 place left, 5% is half of 10%, and 1% moves it 2 places left.',
      'If it’s a discount, SUBTRACT the part from the original price. If it’s tax or tip, ADD it.',
    ],
    walkthrough: {
      problem: 'A $60 pair of shoes is 25% off. Find the discount and final sale price.',
      steps: [
        'Convert 25% to a decimal: 0.25.',
        'Multiply to find the discount: 0.25 × $60 = $15.',
        'Subtract the discount from the original price: $60 − $15 = $45.',
      ],
      answer: '$45 (discount is $15)',
    },
    commonMistakes: [
      'Stopping after finding the discount ($15) when the question asks for the final sale price ($45).',
      'Forgetting to add when calculating tax or tip (a 10% tip on $40 gives $44 total, not $36).',
    ],
    realWorld:
      'Shopping discounts, leaving restaurant tips, sales tax at checkout, and calculating commission all use percent of a number.',
  },
  9: {
    overview:
      'Signed numbers extend the number line below zero. Negative numbers show debt, below-freezing temperatures, or going backward. Once you picture every problem as moving left or right on a number line, negatives stop feeling confusing.',
    vocabulary: [
      { term: 'Integer', definition: 'Any whole number, its negative opposite, or zero (…, −2, −1, 0, 1, 2, …).' },
      { term: 'Absolute value', definition: 'A number’s distance from zero, always nonnegative (|−7| = 7).' },
      { term: 'Opposite', definition: 'Two numbers the same distance from 0 on opposite sides (like 5 and −5).' },
    ],
    steps: [
      'Adding a positive moves RIGHT on the number line; adding a negative moves LEFT.',
      'Subtraction rule ("Keep-Change-Opposite"): keep the first number, turn − into +, and flip the sign of the second number.',
      'Notice subtracting a negative becomes adding a positive: a − (−b) = a + b.',
      'Multiplying/dividing signs: SAME signs give POSITIVE (negative × negative = positive); DIFFERENT signs give NEGATIVE.',
    ],
    walkthrough: {
      problem: 'Evaluate −8 − (−5) and (−4) × (−6).',
      steps: [
        'Rewrite −8 − (−5) using Keep-Change-Opposite: −8 + 5.',
        'Start at −8 on the number line and move 5 units right → −3.',
        'For (−4) × (−6), both signs match (negative × negative), so the product is positive: +24.',
      ],
      answer: '−3 and 24',
    },
    commonMistakes: [
      'Thinking −10 is larger than −3. On a number line, −3 is farther RIGHT (warmer / less debt), so −3 > −10.',
      'Applying "two negatives make a positive" to addition — (−4) + (−6) is −10, NOT +10!',
    ],
    realWorld:
      'Bank overdrafts, winter weather below zero, sea-level elevations, and video game health/score deltas all use signed numbers.',
  },
  10: {
    overview:
      'A ratio compares two quantities (such as cups of flour to eggs), while a unit rate shrinks that ratio down to "per 1" (such as miles per 1 hour or dollars per 1 item). Scaling ratios accurately makes comparing deals and resizing recipes super easy.',
    vocabulary: [
      { term: 'Ratio', definition: 'A comparison of two numbers, written a:b, a to b, or a/b.' },
      { term: 'Unit rate', definition: 'A rate whose denominator is 1 (like $3 per pound or 60 miles per hour).' },
      { term: 'Part-to-whole', definition: 'Comparing one group to the TOTAL of all groups combined.' },
    ],
    steps: [
      'Read carefully whether the problem wants part-to-part (blue : red) or part-to-whole (blue : total).',
      'To make an equivalent ratio, multiply or divide BOTH parts by the same nonzero factor.',
      'To find a unit rate ("per 1"), divide the first quantity by the second quantity.',
      'To compare two deals, compute the unit price of each — the lower price per 1 unit is the better value.',
    ],
    walkthrough: {
      problem: 'Store A sells 4 notebooks for $10. Store B sells 6 notebooks for $13.50. Which is the better buy?',
      steps: [
        'Store A unit rate: $10 ÷ 4 = $2.50 per notebook.',
        'Store B unit rate: $13.50 ÷ 6 = $2.25 per notebook.',
        'Compare: $2.25 < $2.50, so Store B saves $0.25 per notebook.',
      ],
      answer: 'Store B ($2.25 each)',
    },
    commonMistakes: [
      'Confusing part-to-part with part-to-whole: if there are 3 red and 5 blue, red is 3/8 of the whole (not 3/5).',
      'Dividing in the wrong order when finding "cost per item" (always money ÷ items).',
    ],
    realWorld:
      'Grocery unit pricing, car gas mileage (MPG), typing speed (WPM), and scaling cooking recipes all rely on ratios and unit rates.',
  },
  11: {
    overview:
      'Powers (exponents) are shorthand for repeated multiplication: 3⁴ means 3 × 3 × 3 × 3 = 81. Square roots run in reverse, asking what nonnegative number multiplied by itself gives the number inside the radical (√81 = 9).',
    vocabulary: [
      { term: 'Base', definition: 'The factor being repeatedly multiplied (in 2⁵, 2 is the base).' },
      { term: 'Exponent', definition: 'The small raised number telling how many copies of the base to multiply.' },
      { term: 'Perfect square', definition: 'A whole number squared: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144…' },
    ],
    steps: [
      'To evaluate a power aⁿ, write out n copies of a multiplied together (not a × n!).',
      'Key rule: any nonzero number raised to the 0 power equals 1 (x⁰ = 1).',
      'To find √k, ask: what number ≥ 0 times itself equals k?',
      'To estimate a non-perfect square root like √20, sandwich it between neighbors: √16 = 4 and √25 = 5, so √20 ≈ 4.5.',
    ],
    walkthrough: {
      problem: 'Evaluate 2⁵ and √144.',
      steps: [
        '2⁵ = 2 × 2 × 2 × 2 × 2 = 32.',
        'For √144, test 12 × 12 = 144.',
        'So √144 = 12.',
      ],
      answer: '32 and 12',
    },
    commonMistakes: [
      'Multiplying base × exponent (2⁵ is 32, NOT 10!).',
      'Forgetting parentheses on negative bases: (−3)² = +9, whereas −3² = −(3×3) = −9.',
    ],
    realWorld:
      'Area of squares (s²), computer memory sizes (powers of 2), and compound growth all use exponents and roots.',
  },
  12: {
    overview:
      'An equation is like a balanced scale: whatever you do to one side, you must do to the other side to keep it level. Your goal is to isolate the unknown variable (usually x) by undoing operations in the reverse order they were applied.',
    vocabulary: [
      { term: 'Variable', definition: 'A letter (like x or n) standing in for an unknown number.' },
      { term: 'Inverse operations', definition: 'Operations that cancel each other (+ with −, × with ÷).' },
      { term: 'Solution', definition: 'The value for the variable that makes both sides of the equation equal.' },
    ],
    steps: [
      'Spot what is happening to x (for example, multiplied by 4, then +7 added).',
      'Undo addition or subtraction FIRST by doing the opposite to BOTH sides.',
      'Undo multiplication or division SECOND by doing the opposite to BOTH sides.',
      'Plug your answer back into the ORIGINAL equation to verify both sides match 100%.',
    ],
    walkthrough: {
      problem: 'Solve 4x − 7 = 21 and check your solution.',
      steps: [
        'Add 7 to both sides: 4x = 28.',
        'Divide both sides by 4: x = 7.',
        'Check in the original equation: 4(7) − 7 = 28 − 7 = 21. Exact match!',
      ],
      answer: 'x = 7',
    },
    commonMistakes: [
      'Applying an operation to only one side of the equals sign.',
      'Dividing before moving the constant term (easier and safer to clear +/− first).',
    ],
    realWorld:
      'Figuring out how many hours you need to work to afford a laptop ($15/hr + $50 saved = $500) is a two-step equation.',
  },
  13: {
    overview:
      'Slope measures the steepness and direction of a straight line — how much the line rises (or falls) vertically for every step it moves to the right horizontally. You’ll see it written as "rise over run" or m = (y₂ − y₁) / (x₂ − x₁).',
    vocabulary: [
      { term: 'Slope (m)', definition: 'Constant rate of change of a line: change in y divided by change in x.' },
      { term: 'Rise', definition: 'Vertical change between two points (y₂ − y₁).' },
      { term: 'Run', definition: 'Horizontal change between two points (x₂ − x₁).' },
    ],
    steps: [
      'Label your two points (x₁, y₁) and (x₂, y₂).',
      'Compute rise = y₂ − y₁ and run = x₂ − x₁ (subtract in the SAME order for both!).',
      'Divide rise ÷ run and simplify the fraction if possible.',
      'Sanity-check direction: going uphill left-to-right is POSITIVE, downhill is NEGATIVE, flat is 0, vertical is undefined.',
    ],
    walkthrough: {
      problem: 'Find the slope of the line through (2, 3) and (6, 15).',
      steps: [
        'Rise (change in y) = 15 − 3 = 12.',
        'Run (change in x) = 6 − 2 = 4.',
        'Slope m = 12 ÷ 4 = 3 (for every 1 step right, y rises by 3).',
      ],
      answer: '3',
    },
    commonMistakes: [
      'Flipping the formula upside down (putting x change on top instead of y change).',
      'Mixing up subtraction order (doing y₂ − y₁ on top but x₁ − x₂ on bottom flips the sign).',
    ],
    realWorld:
      'Wheelchair ramp angles, roof pitches, road grade signs, and speed (miles per hour) are all real-world slopes.',
  },
  14: {
    overview:
      'Think of a function like a clean input-output machine: drop an x value in, follow the rule, and exactly one output f(x) pops out. The notation "f(3)" does NOT mean "f times 3" — it simply asks, "What does the machine output when x = 3?"',
    vocabulary: [
      { term: 'Function', definition: 'A rule that assigns exactly one output to each allowed input.' },
      { term: 'Domain', definition: 'All valid input values (x) that you can plug in.' },
      { term: 'Range', definition: 'All output values f(x) produced by the function.' },
    ],
    steps: [
      'Rewrite the formula with empty parentheses everywhere you see x: f( ) = 2( )² − 5( ) + 1.',
      'Drop the given input value inside every pair of parentheses.',
      'Evaluate carefully using the Order of Operations (powers first, then multiply, then add/subtract).',
      'Write the answer clearly as f(input) = output.',
    ],
    walkthrough: {
      problem: 'If f(x) = 3x² − 2x + 4, find f(−2).',
      steps: [
        'Substitute −2 inside parentheses: 3(−2)² − 2(−2) + 4.',
        'Square first: (−2)² = 4, so 3(4) − 2(−2) + 4 = 12 + 4 + 4.',
        'Add: 12 + 4 + 4 = 20.',
      ],
      answer: 'f(−2) = 20',
    },
    commonMistakes: [
      'Treating f(x) like f × x and trying to divide both sides by f.',
      'Dropping parentheses around a negative input (writing −2² = −4 instead of (−2)² = +4).',
    ],
    realWorld:
      'Phone plans (cost as a function of GB used), temperature conversion formulas, and rocket height over time are all functions.',
  },
  15: {
    overview:
      'A system of equations is two (or more) equations involving the same unknowns. Its solution is the single pair (x, y) — the crossing point of both lines on a graph — that makes BOTH equations true at the exact same time.',
    vocabulary: [
      { term: 'System', definition: 'A set of equations solved together for shared variables.' },
      { term: 'Elimination', definition: 'Adding or subtracting equations to make one variable cancel out.' },
      { term: 'Substitution', definition: 'Solving one equation for a variable and plugging it into the other.' },
    ],
    steps: [
      'Check whether one variable already has matching opposite coefficients (like +y and −y). If so, use elimination!',
      'Add (or subtract) the two equations straight down to wipe out one variable.',
      'Solve the simple leftover equation for the remaining variable.',
      'Plug that number back into either original equation to solve for the second variable.',
      'Check your (x, y) pair in BOTH original equations.',
    ],
    walkthrough: {
      problem: 'Solve the system: x + y = 11 and x − y = 3.',
      steps: [
        'Add the two equations together: (x + x) + (y − y) = 11 + 3 → 2x = 14.',
        'Divide by 2: x = 7.',
        'Plug x = 7 into x + y = 11 → 7 + y = 11 → y = 4.',
        'Check both: 7 + 4 = 11 ✓ and 7 − 4 = 3 ✓.',
      ],
      answer: '(7, 4)',
    },
    commonMistakes: [
      'Finding x and forgetting to solve for y.',
      'Adding only the left sides of the equations and forgetting to add the right sides.',
    ],
    realWorld:
      'Comparing two gym plans to find the exact month they cost the same, or finding ticket counts from total sales, uses systems of equations.',
  },
  16: {
    overview:
      'Any triangle is literally half of a rectangle or parallelogram with the same base and height. That’s why the formula is always A = ½ × base × height — just remember the height MUST make a 90° right angle with the base!',
    vocabulary: [
      { term: 'Base (b)', definition: 'Whichever side of the triangle you rest flat on the bottom.' },
      { term: 'Height (h)', definition: 'The straight-up perpendicular distance from the base to the opposite corner.' },
    ],
    steps: [
      'Identify the base b and its matching perpendicular height h (ignore slanted side lengths!).',
      'Multiply b × h.',
      'Divide by 2.',
      'Attach square units (cm², ft², m²) because area measures flat surface covered.',
    ],
    walkthrough: {
      problem: 'A triangle has a base of 12 cm, slanted side 10 cm, and perpendicular height 8 cm. Find its area.',
      steps: [
        'Ignore the slanted 10 cm side — only use perpendicular height h = 8 cm.',
        'Compute b × h = 12 × 8 = 96.',
        'Divide by 2: 96 ÷ 2 = 48 cm².',
      ],
      answer: '48 cm²',
    },
    commonMistakes: [
      'Using a slanted side instead of the perpendicular (90°) height.',
      'Forgetting to divide by 2 (giving the area of the full rectangle instead of the triangle).',
    ],
    realWorld:
      'Roof gables, sailboat sails, triangular garden beds, and bridge truss panels all use triangle area.',
  },
  17: {
    overview:
      'If you tear the three corners off ANY flat triangle and line them up side by side, they always form a straight 180° line. That single rule lets you find any missing corner angle instantly.',
    vocabulary: [
      { term: 'Interior angle', definition: 'An angle tucked inside a polygon where two sides meet.' },
      { term: 'Right angle', definition: 'A 90° square corner, usually marked with a tiny box.' },
      { term: 'Isosceles triangle', definition: 'A triangle with two equal sides and two equal base angles.' },
    ],
    steps: [
      'Add the two known interior angles together.',
      'Subtract that sum from 180°.',
      'In a right triangle, remember one angle is automatically 90° (so the other two add up to 90°).',
      'Check your answer: all three angles should add up to exactly 180°.',
    ],
    walkthrough: {
      problem: 'Two angles of a triangle measure 47° and 85°. Find the third angle.',
      steps: [
        'Add the two known angles: 47° + 85° = 132°.',
        'Subtract from 180°: 180° − 132° = 48°.',
        'Check: 47° + 85° + 48° = 180° ✓.',
      ],
      answer: '48°',
    },
    commonMistakes: [
      'Using 360° instead of 180° (360° is for four-sided shapes like rectangles!).',
      'Forgetting that an equilateral triangle always has three 60° angles.',
    ],
    realWorld:
      'Carpentry framing, navigation bearings, and designing stable triangles in architecture depend on the 180° angle rule.',
  },
  18: {
    overview:
      'In any RIGHT triangle (one with a 90° corner), the two shorter sides touching the right angle (legs a and b) and the longest slanted side across from it (hypotenuse c) are locked together by one of math’s most famous formulas: a² + b² = c².',
    vocabulary: [
      { term: 'Legs (a, b)', definition: 'The two shorter sides that form the 90° corner.' },
      { term: 'Hypotenuse (c)', definition: 'The longest side, always directly opposite the 90° corner.' },
    ],
    steps: [
      'Confirm the triangle has a 90° right angle and identify the hypotenuse c (across from the square box).',
      'Plug your known sides into a² + b² = c².',
      'If finding the hypotenuse c: square both legs, add them, then take √ of the sum.',
      'If finding a missing leg a: compute c² − b², then take √ of the difference.',
      'Notice classic Pythagorean triples like 3-4-5, 5-12-13, and 8-15-17 (and their multiples!).',
    ],
    walkthrough: {
      problem: 'A right triangle has legs 6 m and 8 m. Find the hypotenuse.',
      steps: [
        'Substitute into a² + b² = c² → 6² + 8² = c².',
        'Square and add: 36 + 64 = 100.',
        'Take the positive square root: c = √100 = 10 m.',
      ],
      answer: '10 m',
    },
    commonMistakes: [
      'Adding instead of subtracting when solving for a missing leg.',
      'Forgetting the final square root step (stopping at c² = 100 instead of c = 10).',
    ],
    realWorld:
      'TV screen diagonal sizes, ladder safety distances, construction squaring checks, and straight-line GPS distances all use a² + b² = c².',
  },
  19: {
    overview:
      'Factoring turns a quadratic expression (x² + bx + c) back into two tidy parentheses multiplied together. Once factored, the Zero-Product Property solves it effortlessly: if two numbers multiply to zero, at least one of them must BE zero.',
    vocabulary: [
      { term: 'Quadratic', definition: 'A polynomial whose highest exponent is 2 (like x² + 5x + 6).' },
      { term: 'Roots / zeros', definition: 'The x-values that make the quadratic equal 0 (where the graph hits the x-axis).' },
    ],
    steps: [
      'Make sure the equation equals 0 on one side: x² + bx + c = 0.',
      'Find two numbers p and q that MULTIPLY to c and ADD to b.',
      'Write the factored form as (x + p)(x + q) = 0.',
      'Set each factor equal to zero (x + p = 0 and x + q = 0) and solve both.',
      'FOIL your factors back out to confirm you get the original quadratic.',
    ],
    walkthrough: {
      problem: 'Factor and solve x² − 9x + 20 = 0.',
      steps: [
        'Need two numbers that multiply to +20 and add to −9. Both must be negative: −4 and −5.',
        'Write as (x − 4)(x − 5) = 0.',
        'Set each to zero: x − 4 = 0 → x = 4, and x − 5 = 0 → x = 5.',
      ],
      answer: 'x = 4 and x = 5',
    },
    commonMistakes: [
      'Giving the numbers inside the parentheses (like −4 and −5) instead of flipping the sign when solving x − 4 = 0 → x = 4.',
      'Forgetting that two negative factors multiply to a POSITIVE c.',
    ],
    realWorld:
      'Finding when a thrown ball hits the ground or maximizing revenue on a price model both solve quadratics.',
  },
  20: {
    overview:
      'Exponents and logarithms are exact opposites, just like addition and subtraction. When an exponent asks "What is 2³?", a logarithm flips the question around and asks "2 raised to WHAT power equals 8?" (Answer: 3.)',
    vocabulary: [
      { term: 'Logarithm', definition: 'Written log_b(y) = x, meaning b^x = y.' },
      { term: 'Common log', definition: 'log(x) with an invisible base of 10.' },
      { term: 'Natural log', definition: 'ln(x) with base e ≈ 2.718.' },
    ],
    steps: [
      'Translate any log question into an exponential sentence: "base raised to ? = inside number."',
      'Test powers of the base until you hit the inside number.',
      'Memorize 3 golden shortcuts: log_b(1) = 0 (since b⁰ = 1), log_b(b) = 1, and log_b(b^k) = k.',
      'Remember product/quotient/power rules: log(ab) = log a + log b, log(a/b) = log a − log b, log(a^k) = k·log a.',
    ],
    walkthrough: {
      problem: 'Evaluate log₃(81).',
      steps: [
        'Rewrite as an exponential question: 3^? = 81.',
        'List powers of 3: 3¹ = 3, 3² = 9, 3³ = 27, 3⁴ = 81.',
        'Therefore the exponent is 4.',
      ],
      answer: '4',
    },
    commonMistakes: [
      'Dividing inside by base (thinking log₂(8) = 4 instead of 3).',
      'Trying to take the log of 0 or a negative number (real logs only accept positive inputs!).',
    ],
    realWorld:
      'Earthquake magnitude (Richter scale), sound loudness (decibels), and chemistry pH levels are all logarithmic scales.',
  },
  21: {
    overview:
      'In a geometric sequence, you get from each term to the next by multiplying by the exact same constant number (the common ratio r). This creates rapid growth (doubling every step) or decay (halving every step).',
    vocabulary: [
      { term: 'Common ratio (r)', definition: 'The constant multiplier between neighboring terms: term₂ ÷ term₁.' },
      { term: 'Explicit formula', definition: 'aₙ = a₁ · r^(n − 1), letting you jump directly to any term n.' },
    ],
    steps: [
      'Find the common ratio r by dividing the second term by the first term.',
      'Check r on the third term to confirm the pattern is truly geometric.',
      'To jump directly to term n, raise r to the power (n − 1) — NOT n! (Because term 1 takes 0 jumps.)',
      'Multiply by the first term a₁.',
    ],
    walkthrough: {
      problem: 'Find the 5th term of 3, 6, 12, …',
      steps: [
        'First term a₁ = 3. Common ratio r = 6 ÷ 3 = 2.',
        'From term 1 to term 5 takes 5 − 1 = 4 jumps.',
        'a₅ = 3 × 2⁴ = 3 × 16 = 48.',
      ],
      answer: '48',
    },
    commonMistakes: [
      'Using r^n instead of r^(n − 1) — that accidentally skips ahead one extra term.',
      'Confusing geometric sequences (multiplying) with arithmetic sequences (adding).',
    ],
    realWorld:
      'Compound bank interest, viral sharing growth, and radioactive decay all follow geometric patterns.',
  },
  22: {
    overview:
      'Right-triangle trigonometry links the angles of a right triangle to the ratios of its sides. Once you know the classic memory aid SOH-CAH-TOA, you can find missing angles and heights of trees, buildings, or ramps without ever climbing them.',
    vocabulary: [
      { term: 'Opposite (O)', definition: 'The side directly across from the angle θ you are focusing on.' },
      { term: 'Adjacent (A)', definition: 'The leg touching angle θ (NOT the hypotenuse).' },
      { term: 'SOH-CAH-TOA', definition: 'sin = O/H, cos = A/H, tan = O/A.' },
    ],
    steps: [
      'Stand at your chosen acute angle θ and label all three sides: Hypotenuse (H), Opposite (O), Adjacent (A).',
      'Pick the ratio matching your sides: SOH (sin = O/H), CAH (cos = A/H), or TOA (tan = O/A).',
      'Write the fraction with the matching side lengths.',
      'Simplify the fraction (or compute with a calculator in DEGREE mode when working with degrees).',
    ],
    walkthrough: {
      problem: 'A 5-12-13 right triangle has hypotenuse 13 and side opposite θ equal to 5. Find sin θ, cos θ, and tan θ.',
      steps: [
        'Label sides relative to θ: O = 5, A = 12, H = 13.',
        'sin θ = O/H = 5/13.',
        'cos θ = A/H = 12/13, and tan θ = O/A = 5/12.',
      ],
      answer: 'sin θ = 5/13, cos θ = 12/13, tan θ = 5/12',
    },
    commonMistakes: [
      'Swapping opposite and adjacent when switching to the other acute angle in the same triangle.',
      'Leaving a calculator in Radians when solving a degree problem.',
    ],
    realWorld:
      'Architecture, surveying land heights, video game 3D graphics, and aviation glide paths all rely on sine, cosine, and tangent.',
  },
  23: {
    overview:
      'Degrees slice a full circle into 360°; radians measure an angle using the circle’s own radius length so a full circle is 2π radians and a half circle is π radians. Because calculus works cleanly with radians, switching fluently between both is essential.',
    vocabulary: [
      { term: 'Radian', definition: 'The angle where the curved arc length equals 1 radius of the circle.' },
      { term: 'Half-turn identity', definition: 'π radians = 180°.' },
    ],
    steps: [
      'Radians → Degrees: multiply by 180° / π (the π cancels cleanly!).',
      'Degrees → Radians: multiply by π / 180° and simplify the fraction.',
      'Memorize key landmarks: 30° = π/6, 45° = π/4, 60° = π/3, 90° = π/2, 180° = π, 360° = 2π.',
    ],
    walkthrough: {
      problem: 'Convert 2π/3 radians to degrees, and convert 135° to radians.',
      steps: [
        '2π/3 × (180/π) = (2 × 180) ÷ 3 = 120°.',
        '135° × (π/180) = (135/180)π. Divide top and bottom by 45 → 3π/4.',
      ],
      answer: '120° and 3π/4',
    },
    commonMistakes: [
      'Flipping the conversion factor (multiplying radians by π/180 instead of 180/π).',
      'Forgetting to keep π in the exact radian answer.',
    ],
    realWorld:
      'Physics rotational speed, robotics wheel turns, and engineering wave formulas all calculate angles in radians.',
  },
  24: {
    overview:
      'Function composition chains two function machines back to back: the output of the inner machine becomes the input for the outer machine. Read f(g(x)) from the INSIDE out — evaluate g first, then feed that answer into f.',
    vocabulary: [
      { term: 'Composition', definition: 'Written f(g(x)) or (f ∘ g)(x) — "f of g of x."' },
      { term: 'Inner function', definition: 'The function closest to x, evaluated first.' },
    ],
    steps: [
      'Start at the innermost parentheses and evaluate g(x) first.',
      'Take that exact number output.',
      'Substitute that output into the outer function f.',
      'Be careful: usually f(g(x)) is NOT the same as g(f(x)) — order matters!',
    ],
    walkthrough: {
      problem: 'Given f(x) = 2x + 3 and g(x) = x², find f(g(4)) and compare to g(f(4)).',
      steps: [
        'For f(g(4)): inner g(4) = 4² = 16 → outer f(16) = 2(16) + 3 = 35.',
        'For g(f(4)): inner f(4) = 2(4) + 3 = 11 → outer g(11) = 11² = 121.',
        'Notice 35 ≠ 121 — order changes the result!',
      ],
      answer: 'f(g(4)) = 35 (while g(f(4)) = 121)',
    },
    commonMistakes: [
      'Multiplying f(x) times g(x) instead of plugging g(x) inside f.',
      'Working from left to right instead of inside out.',
    ],
    realWorld:
      'Applying a store coupon THEN adding sales tax is a real-world function composition — just like tax(discount(price)).',
  },
};
