/**
 * Expanded question generators & difficulty-tagged banks for
 * New Zealand (Te Mātaiaho, Years 9–13).
 */

import {
  randInt,
  pick,
  roundTo,
  gcd,
  makeQuestion,
  fromBank,
} from './question_helpers.js';

export const NZ_EXTRA_POOLS = {
  y9: {
    Number: [
      (diff = 'standard') => {
        const a = diff === 'simple' ? randInt(2, 5) : randInt(3, 9);
        const b = diff === 'simple' ? randInt(2, 6) : randInt(4, 11);
        const c = diff === 'simple' ? randInt(1, 5) : diff === 'extension' ? randInt(6, 15) : randInt(2, 8);
        const ans = diff === 'extension' ? a * (b + c) - c : a + b * c;
        const prompt =
          diff === 'extension'
            ? `Evaluate using order of operations: ${a} × (${b} + ${c}) − ${c}`
            : `Evaluate using order of operations: ${a} + ${b} × ${c}`;
        const wrong1 = diff === 'extension' ? a * b + c - c : (a + b) * c;
        const explanation =
          diff === 'extension'
            ? `Brackets first: ${b} + ${c} = ${b + c}, multiply ${a} × ${b + c} = ${a * (b + c)}, subtract ${c} = ${ans}.`
            : `Multiply before adding: ${b} × ${c} = ${b * c}, then ${a} + ${b * c} = ${ans}.`;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Order of Operations (BEDMAS)',
          advice: 'Follow BEDMAS strictly: Brackets, Exponents, Division/Multiplication, Addition/Subtraction.',
          prompt,
          correct: ans,
          distractors: [wrong1, ans + 2, ans - 2],
          explanation,
        });
      },
      (diff = 'standard') => {
        const base = diff === 'simple' ? randInt(2, 9) : diff === 'extension' ? randInt(11, 15) : randInt(5, 12);
        const isCube = diff === 'extension' && Math.random() < 0.5;
        const small = randInt(2, 5);
        const ans = isCube ? small * small * small : base * base;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Squares, Cubes & Roots',
          advice: 'Squaring multiplies a number by itself (n²); cubing multiplies three times (n³).',
          prompt: isCube ? `Calculate ${small}³:` : `Calculate ${base}²:`,
          correct: ans,
          distractors: isCube
            ? [small * 3, small * small, ans + small]
            : [base * 2, (base + 1) * (base + 1), ans - 1],
          explanation: isCube
            ? `${small}³ = ${small} × ${small} × ${small} = ${ans}.`
            : `${base}² = ${base} × ${base} = ${ans}.`,
        });
      },
      (diff = 'standard') => {
        const frac =
          diff === 'simple'
            ? pick([{ n: 1, d: 2 }, { n: 1, d: 4 }, { n: 1, d: 5 }])
            : diff === 'extension'
              ? pick([{ n: 3, d: 8 }, { n: 5, d: 8 }, { n: 7, d: 10 }])
              : pick([{ n: 2, d: 3 }, { n: 3, d: 4 }, { n: 3, d: 5 }]);
        const mult = diff === 'simple' ? randInt(3, 10) : randInt(4, 12);
        const whole = frac.d * mult;
        const ans = frac.n * mult;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Fraction of a Quantity',
          advice: 'Divide the whole by the denominator first to find 1 part, then multiply by the numerator.',
          prompt: `Find ${frac.n}/${frac.d} of ${whole}:`,
          correct: ans,
          distractors: [whole / frac.d, ans + mult, whole - ans],
          explanation: `${whole} ÷ ${frac.d} = ${mult}, then ${mult} × ${frac.n} = ${ans}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Rounding to Decimal Places',
          advice: 'Look at the digit immediately to the right of your rounding place: 5 or more rounds up.',
          prompt: 'Round 14.374 to 1 decimal place:',
          correct: '14.4',
          distractors: ['14.3', '14.37', '14.0'],
          explanation: 'The second decimal digit is 7 (≥ 5), so 14.3 rounds up to 14.4.',
        },
        {
          difficulty: 'standard',
          subtopic: 'Prime Factorisation',
          advice: 'Break composite numbers down with a factor tree until every factor is prime.',
          prompt: 'Write 60 as a product of prime factors:',
          correct: '2² × 3 × 5',
          distractors: ['2 × 3 × 10', '4 × 15', '2 × 3² × 5'],
          explanation: '60 = 4 × 15 = 2 × 2 × 3 × 5 = 2² × 3 × 5.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Direct Proportion & Unit Cost',
          advice: 'Find the cost of 1 unit first by dividing total cost by quantity, then scale to the target amount.',
          prompt: 'If 7 notebooks cost $24.50, how much do 11 notebooks cost?',
          correct: '$38.50',
          distractors: ['$35.00', '$39.50', '$28.50'],
          explanation: '1 notebook costs $24.50 ÷ 7 = $3.50. So 11 notebooks cost 11 × $3.50 = $38.50.',
        },
      ]),
    ],
    Algebra: [
      (diff = 'standard') => {
        const a = diff === 'simple' ? randInt(2, 6) : randInt(3, 10);
        const b = diff === 'simple' ? randInt(1, 5) : diff === 'extension' ? randInt(-6, -2) : randInt(2, 8);
        const c = diff === 'simple' ? randInt(1, 5) : randInt(2, 9);
        const coeff = a + b;
        const constTerm = diff === 'extension' ? c - 4 : c + 3;
        const prompt =
          diff === 'extension'
            ? `Simplify: ${a}x + ${c} − ${Math.abs(b)}x − 4`
            : `Simplify: ${a}x + ${b}x + ${c}`;
        const ans =
          diff === 'extension'
            ? `${coeff}x ${constTerm >= 0 ? `+ ${constTerm}` : `− ${Math.abs(constTerm)}`}`
            : `${coeff}x + ${c}`;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Collecting Like Terms',
          advice: 'Combine terms that share the exact same variable and power, keeping constants separate.',
          prompt,
          correct: ans,
          distractors: [
            `${a * Math.abs(b)}x + ${c}`,
            `${coeff + c}x`,
            `${a - b}x + ${c}`,
          ],
          explanation: `Combine x terms (${a} + ${b} = ${coeff}x) and keep constants separate.`,
        });
      },
      (diff = 'standard') => {
        const k = diff === 'simple' ? randInt(2, 5) : randInt(3, 9);
        const m = diff === 'simple' ? randInt(2, 6) : randInt(3, 10);
        const shift = diff === 'simple' ? randInt(1, 5) : randInt(4, 14);
        const ans = diff === 'extension' ? k * m * m - shift : k * m + shift;
        const prompt =
          diff === 'extension'
            ? `If x = ${m}, evaluate ${k}x² − ${shift}:`
            : `If x = ${m}, evaluate ${k}x + ${shift}:`;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Substituting into Expressions',
          advice: 'Replace the letter with brackets around the number, apply exponents first, then multiply and add.',
          prompt,
          correct: ans,
          distractors: [
            diff === 'extension' ? (k * m) * (k * m) - shift : k + m + shift,
            ans + k,
            ans - shift,
          ],
          explanation:
            diff === 'extension'
              ? `${k}(${m})² − ${shift} = ${k}(${m * m}) − ${shift} = ${ans}.`
              : `${k}(${m}) + ${shift} = ${k * m} + ${shift} = ${ans}.`,
        });
      },
      (diff = 'standard') => {
        const f = diff === 'simple' ? randInt(2, 5) : randInt(3, 8);
        const a = randInt(1, 4);
        const b = diff === 'extension' ? randInt(5, 9) : randInt(2, 6);
        const aa = a;
        const bb = gcd(a, b) === 1 ? b : b + 1;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Factorising Linear Expressions',
          advice: 'Find the Highest Common Factor (HCF) of all terms and place it outside brackets.',
          prompt: `Factorise completely: ${f * aa}x + ${f * bb}`,
          correct: `${f}(${aa === 1 ? '' : aa}x + ${bb})`,
          distractors: [
            `${f}(${aa === 1 ? '' : aa}x + ${f * bb})`,
            `${f * aa}(x + ${bb})`,
            `${aa}(${f}x + ${bb})`,
          ],
          explanation: `HCF of ${f * aa} and ${f * bb} is ${f}. Divide each term by ${f}: ${f}(${aa === 1 ? '' : aa}x + ${bb}).`,
        });
      },
      (diff = 'standard') => {
        const start = diff === 'simple' ? randInt(2, 8) : randInt(4, 15);
        const step = diff === 'simple' ? pick([2, 3, 5]) : diff === 'extension' ? randInt(6, 11) : randInt(4, 7);
        const n = diff === 'simple' ? 6 : diff === 'extension' ? 20 : 10;
        const t1 = start;
        const t2 = start + step;
        const t3 = start + 2 * step;
        const ans = start + (n - 1) * step;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Linear Pattern Rules',
          advice: 'Find the constant difference d, then use Tₙ = first term + (n − 1) × d.',
          prompt: `For the pattern ${t1}, ${t2}, ${t3}, ..., what is term ${n}?`,
          correct: ans,
          distractors: [start + n * step, ans - step, t3 + step],
          explanation: `Constant difference = +${step}. Term ${n} = ${t1} + (${n - 1} × ${step}) = ${ans}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Graphing Coordinates',
          advice: 'Read coordinates in order (x, y): horizontal distance first, vertical height second.',
          prompt: 'Which point lies on the y-axis?',
          correct: '(0, 7)',
          distractors: ['(7, 0)', '(7, 7)', '(1, 7)'],
          explanation: 'Every point on the y-axis has x-coordinate 0, so (0, 7) lies on it.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Linear Inequalities',
          advice: 'Solve inequalities like equations, remembering to reverse the sign if multiplying/dividing by a negative.',
          prompt: 'Solve for x: 4x − 5 > 19',
          correct: 'x > 6',
          distractors: ['x > 3.5', 'x < 6', 'x > 14'],
          explanation: 'Add 5 to both sides: 4x > 24, then divide by 4: x > 6.',
        },
      ]),
    ],
    Measurement: [
      (diff = 'standard') => {
        const b = diff === 'simple' ? randInt(4, 10) : randInt(6, 16);
        const h = diff === 'simple' ? randInt(3, 8) : diff === 'extension' ? randInt(7, 15) : randInt(4, 12);
        const baseClean = (b * h) % 2 === 0 ? b : b + 1;
        const area = (baseClean * h) / 2;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Area of a Triangle',
          advice: 'Area of a triangle = ½ × base × perpendicular height.',
          prompt: `Find the area of a triangle with base ${baseClean} cm and perpendicular height ${h} cm:`,
          correct: `${area} cm²`,
          distractors: [`${baseClean * h} cm²`, `${baseClean + h} cm²`, `${area + baseClean} cm²`],
          explanation: `Area = ½ × ${baseClean} × ${h} = ${area} cm².`,
        });
      },
      (diff = 'standard') => {
        const a = diff === 'simple' ? randInt(4, 8) : randInt(6, 14);
        const b = diff === 'simple' ? a + 2 : a + randInt(3, 8);
        const h = diff === 'simple' ? 4 : diff === 'extension' ? randInt(5, 11) : randInt(4, 8);
        const sumClean = (a + b) % 2 === 0 ? b : b + 1;
        const area = ((a + sumClean) * h) / 2;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Area of a Trapezium',
          advice: 'Average the two parallel sides and multiply by perpendicular height: A = ½(a + b)h.',
          prompt: `Find the area of a trapezium with parallel sides ${a} cm and ${sumClean} cm, and height ${h} cm:`,
          correct: `${area} cm²`,
          distractors: [`${(a + sumClean) * h} cm²`, `${a * sumClean * h} cm²`, `${area + h} cm²`],
          explanation: `A = ½(${a} + ${sumClean}) × ${h} = ${(a + sumClean) / 2} × ${h} = ${area} cm².`,
        });
      },
      (diff = 'standard') => {
        const conv =
          diff === 'simple'
            ? pick([
                { val: randInt(2, 9), from: 'km', to: 'm', mult: 1000 },
                { val: randInt(3, 12), from: 'm', to: 'cm', mult: 100 },
              ])
            : diff === 'extension'
              ? pick([
                  { val: roundTo(randInt(12, 48) / 10, 1), from: 'L', to: 'mL', mult: 1000 },
                  { val: roundTo(randInt(15, 75) / 10, 1), from: 't', to: 'kg', mult: 1000 },
                ])
              : pick([
                  { val: roundTo(randInt(15, 65) / 10, 1), from: 'kg', to: 'g', mult: 1000 },
                  { val: roundTo(randInt(12, 84) / 10, 1), from: 'cm', to: 'mm', mult: 10 },
                ]);
        const ans = roundTo(conv.val * conv.mult, 2);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Metric Unit Conversions',
          advice: 'Multiply when converting to smaller units (×10, ×100, ×1000); divide when converting to larger units.',
          prompt: `Convert ${conv.val} ${conv.from} to ${conv.to}:`,
          correct: `${ans} ${conv.to}`,
          distractors: [
            `${roundTo(conv.val * (conv.mult / 10), 3)} ${conv.to}`,
            `${roundTo(conv.val / conv.mult, 4)} ${conv.to}`,
            `${roundTo(ans * 10, 2)} ${conv.to}`,
          ],
          explanation: `1 ${conv.from} = ${conv.mult} ${conv.to}, so ${conv.val} × ${conv.mult} = ${ans} ${conv.to}.`,
        });
      },
      (diff = 'standard') => {
        const startH = diff === 'simple' ? randInt(8, 11) : randInt(7, 14);
        const durH = diff === 'simple' ? randInt(1, 3) : randInt(2, 4);
        const durM = diff === 'simple' ? 30 : diff === 'extension' ? pick([25, 35, 45, 50]) : pick([15, 30, 45]);
        const endH = startH + durH + (durM >= 60 ? 1 : 0);
        const endLabel = `${String(endH).padStart(2, '0')}:${String(durM).padStart(2, '0')}`;
        const ansMin = durH * 60 + durM;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Elapsed Time & 24-Hour Clock',
          advice: 'Count whole hours first, then add remaining minutes (1 hour = 60 minutes).',
          prompt: `How many total minutes are there from ${String(startH).padStart(2, '0')}:00 to ${endLabel}?`,
          correct: `${ansMin} min`,
          distractors: [
            `${durH * 100 + durM} min`,
            `${ansMin - 30} min`,
            `${ansMin + 60} min`,
          ],
          explanation: `${durH} hour(s) and ${durM} minutes = ${durH} × 60 + ${durM} = ${ansMin} minutes.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Perimeter of Rectangles',
          advice: 'Perimeter is the total distance around the outside: P = 2(length + width).',
          prompt: 'What is the perimeter of a rectangle 9 cm long and 4 cm wide?',
          correct: '26 cm',
          distractors: ['13 cm', '36 cm', '22 cm'],
          explanation: 'P = 2 × (9 + 4) = 2 × 13 = 26 cm.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Area of Compound Shapes',
          advice: 'Split L-shapes into two non-overlapping rectangles, find each area, then add.',
          prompt: 'A 10 cm × 8 cm rectangle has a 3 cm × 4 cm corner cut out. What is the remaining area?',
          correct: '68 cm²',
          distractors: ['80 cm²', '92 cm²', '64 cm²'],
          explanation: 'Full rectangle = 80 cm², cut-out = 12 cm², remaining = 80 − 12 = 68 cm².',
        },
      ]),
    ],
    Geometry: [
      (diff = 'standard') => {
        const a = diff === 'simple' ? randInt(35, 75) : randInt(28, 82);
        const b = diff === 'extension' ? randInt(32, 68) : randInt(40, 75);
        const isStraight = diff === 'simple' ? true : Math.random() < 0.5;
        if (isStraight) {
          const ans = 180 - a;
          return makeQuestion({
            difficulty: diff,
            subtopic: 'Angles on a Straight Line',
            advice: 'Adjacent angles on a straight line always add up to 180°.',
            prompt: `Two angles lie on a straight line. One angle is ${a}°. What is the other angle?`,
            correct: `${ans}°`,
            distractors: [`${90 - Math.min(a, 85)}°`, `${360 - a}°`, `${180 - a + 10}°`],
            explanation: `Angles on a straight line sum to 180°: 180° − ${a}° = ${ans}°.`,
          });
        }
        const ans = 180 - a - b;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Interior Angles of a Triangle',
          advice: 'The three interior angles of any triangle always sum to 180°.',
          prompt: `A triangle has angles of ${a}° and ${b}°. Find the third angle:`,
          correct: `${ans}°`,
          distractors: [`${360 - a - b}°`, `${a + b}°`, `${ans + 15}°`],
          explanation: `180° − (${a}° + ${b}°) = 180° − ${a + b}° = ${ans}°.`,
        });
      },
      (diff = 'standard') => {
        const a = diff === 'simple' ? pick([90, 120, 150]) : randInt(80, 145);
        const b = diff === 'simple' ? 110 : randInt(70, 130);
        const c = diff === 'extension' ? randInt(40, 70) : 0;
        const ans = diff === 'extension' ? 360 - a - b - c : 360 - a - b;
        const prompt =
          diff === 'extension'
            ? `Four angles meet at a point: ${a}°, ${b}°, ${c}°, and x°. Find x:`
            : `Three angles meet at a point: ${a}°, ${b}°, and x°. Find x:`;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Angles Around a Point',
          advice: 'Angles meeting around a full point always add up to 360°.',
          prompt,
          correct: `${ans}°`,
          distractors: [`${180 - (ans > 180 ? 120 : ans)}°`, `${ans + 20}°`, `${Math.abs(a - b)}°`],
          explanation: `Angles around a point sum to 360°: 360° − ${a + b + c}° = ${ans}°.`,
        });
      },
      (diff = 'standard') => {
        const sides =
          diff === 'simple'
            ? pick([4, 5])
            : diff === 'extension'
              ? pick([8, 9, 10, 12])
              : pick([5, 6, 7, 8]);
        const sum = (sides - 2) * 180;
        const ans = diff === 'extension' ? roundTo(sum / sides, 1) : sum;
        const prompt =
          diff === 'extension'
            ? `What is ONE interior angle of a regular ${sides}-sided polygon?`
            : `What is the sum of interior angles inside a ${sides}-sided polygon?`;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Polygon Angle Sums',
          advice: 'Sum of interior angles = (n − 2) × 180°. Divide by n for each angle of a regular polygon.',
          prompt,
          correct: `${ans}°`,
          distractors:
            diff === 'extension'
              ? [`${roundTo(360 / sides, 1)}°`, `${sum}°`, `${ans + 10}°`]
              : [`${sides * 180}°`, `${(sides - 1) * 180}°`, `${360}°`],
          explanation:
            diff === 'extension'
              ? `Interior sum = (${sides} − 2) × 180° = ${sum}°. Divide by ${sides} = ${ans}°.`
              : `(${sides} − 2) × 180° = ${sides - 2} × 180° = ${sum}°.`,
        });
      },
      (diff = 'standard') => {
        const x = randInt(-4, 6);
        const y = randInt(1, 7);
        const dx = diff === 'simple' ? randInt(2, 5) : randInt(-5, -2);
        const dy = diff === 'extension' ? randInt(-6, -2) : randInt(2, 5);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Translations on a Grid',
          advice: 'Add the horizontal shift to x (right +, left −) and vertical shift to y (up +, down −).',
          prompt: `Point P(${x}, ${y}) is translated by (${dx}, ${dy}). What are the new coordinates?`,
          correct: `(${x + dx}, ${y + dy})`,
          distractors: [`(${x - dx}, ${y - dy})`, `(${y + dy}, ${x + dx})`, `(${x + dy}, ${y + dx})`],
          explanation: `New x = ${x} + (${dx}) = ${x + dx}; new y = ${y} + (${dy}) = ${y + dy}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Parallel Line Angles',
          advice: 'Alternate interior (Z) angles and corresponding (F) angles between parallel lines are equal.',
          prompt: 'Which pair of angles between two parallel lines always add up to 180°?',
          correct: 'Co-interior (C) angles',
          distractors: ['Corresponding (F) angles', 'Alternate (Z) angles', 'Vertically opposite angles'],
          explanation: 'Co-interior (C) angles between parallel lines are supplementary (sum to 180°).',
        },
        {
          difficulty: 'extension',
          subtopic: 'Reflection Symmetry',
          advice: 'Reflecting (x, y) across the y-axis flips the sign of x to (−x, y); across x-axis gives (x, −y).',
          prompt: 'Reflect the point (−5, 3) across the x-axis. What is its image?',
          correct: '(−5, −3)',
          distractors: ['(5, 3)', '(5, −3)', '(3, −5)'],
          explanation: 'Reflecting over the x-axis keeps x = −5 unchanged and negates y = 3 to −3.',
        },
      ]),
    ],
    Statistics: [
      (diff = 'standard') => {
        const meanTarget = diff === 'simple' ? randInt(4, 9) : randInt(10, 20);
        const n = diff === 'simple' ? 4 : diff === 'extension' ? 6 : 5;
        const vals = Array.from({ length: n - 1 }, () => randInt(meanTarget - 3, meanTarget + 3));
        const missing = meanTarget * n - vals.reduce((s, v) => s + v, 0);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Finding a Missing Value from Mean',
          advice: 'Total sum = Mean × Number of values. Subtract the known values from the total sum.',
          prompt: `The mean of ${n} numbers (${vals.join(', ')}, x) is ${meanTarget}. Find x:`,
          correct: missing,
          distractors: [meanTarget, missing + n, missing - 2],
          explanation: `Total needed = ${n} × ${meanTarget} = ${meanTarget * n}. Known sum = ${vals.reduce((s, v) => s + v, 0)}, so x = ${missing}.`,
        });
      },
      (diff = 'standard') => {
        const count = diff === 'simple' ? 5 : 7;
        const arr = Array.from({ length: count }, () => randInt(3, diff === 'extension' ? 35 : 18)).sort((a, b) => a - b);
        const median = arr[Math.floor(arr.length / 2)];
        const shuffled = [...arr].sort(() => Math.random() - 0.5);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Finding the Median',
          advice: 'Always order the data from smallest to largest first before picking the middle value.',
          prompt: `Find the MEDIAN of: ${shuffled.join(', ')}`,
          correct: median,
          distractors: [arr[arr.length - 1] - arr[0], shuffled[Math.floor(count / 2)], arr[0]],
          explanation: `Ordered: ${arr.join(', ')}. The middle value is ${median}.`,
        });
      },
      (diff = 'standard') => {
        const totalSurvey = diff === 'simple' ? 36 : diff === 'extension' ? 180 : 90;
        const category = randInt(3, Math.floor(totalSurvey / 3));
        const angle = roundTo((category / totalSurvey) * 360, 1);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Pie Chart Sector Angles',
          advice: 'Sector angle = (Frequency ÷ Total) × 360°.',
          prompt: `In a survey of ${totalSurvey} students, ${category} chose cycling. What angle represents cycling on a pie chart?`,
          correct: `${angle}°`,
          distractors: [`${roundTo((category / totalSurvey) * 100, 1)}°`, `${roundTo(360 / category, 1)}°`, `${angle + 15}°`],
          explanation: `(${category} ÷ ${totalSurvey}) × 360° = ${angle}°.`,
        });
      },
      (diff = 'standard') => {
        const vals = Array.from({ length: 6 }, () => randInt(diff === 'simple' ? 2 : 10, diff === 'extension' ? 65 : 30));
        const mn = Math.min(...vals);
        const mx = Math.max(...vals);
        const rng = mx - mn;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Calculating Range',
          advice: 'Range measures spread: Range = Maximum − Minimum.',
          prompt: `Calculate the RANGE of these scores: ${vals.join(', ')}`,
          correct: rng,
          distractors: [mx + mn, mx, Math.max(1, rng - 3)],
          explanation: `Highest = ${mx}, Lowest = ${mn}. Range = ${mx} − ${mn} = ${rng}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Choosing Graph Types',
          advice: 'Use bar/column charts for categories, scatter/line graphs for numeric pairs/time, histograms for continuous ranges.',
          prompt: 'Which graph is best for showing changes in temperature over 12 months?',
          correct: 'Time-series / line graph',
          distractors: ['Pie chart', 'Stem-and-leaf plot', 'Dot plot'],
          explanation: 'A time-series line graph shows continuous change across ordered time intervals.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Effect of Outliers on Mean vs Median',
          advice: 'Extreme outliers pull the mean heavily toward them, while the median stays resistant.',
          prompt: 'In a set of 9 salaries, one person gets a huge raise. Which average changes the LEAST?',
          correct: 'Median',
          distractors: ['Mean', 'Range', 'Total sum'],
          explanation: 'The median depends only on middle position, making it resistant to extreme high outliers.',
        },
      ]),
    ],
    Probability: [
      (diff = 'standard') => {
        const total = diff === 'simple' ? pick([10, 20]) : diff === 'extension' ? pick([24, 36, 40]) : pick([12, 15, 20]);
        const win = randInt(2, total - 3);
        const lose = total - win;
        const g = gcd(lose, total);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Complementary Events (1 − P)',
          advice: 'P(not happening) = 1 − P(happening), and simplify fractions with the HCF.',
          prompt: `A bag has ${total} counters and ${win} are red. If you pick one at random, what is P(NOT red)?`,
          correct: `${lose / g}/${total / g}`,
          distractors: [`${win / gcd(win, total)}/${total / gcd(win, total)}`, `1/${lose}`, `${lose}/${total + 2}`],
          explanation: `Non-red counters = ${total} − ${win} = ${lose}. Probability = ${lose}/${total} = ${lose / g}/${total / g}.`,
        });
      },
      (diff = 'standard') => {
        const trials = diff === 'simple' ? pick([20, 40, 50]) : diff === 'extension' ? pick([120, 150, 240]) : pick([60, 80, 100]);
        const p = diff === 'simple' ? pick([0.2, 0.5]) : diff === 'extension' ? pick([0.15, 0.35, 0.65]) : pick([0.25, 0.3, 0.4]);
        const expected = Math.round(trials * p);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Expected Frequency',
          advice: 'Expected number of outcomes = Probability × Number of trials.',
          prompt: `A biased spinner lands on Blue with probability ${p}. How many times would you EXPECT Blue in ${trials} spins?`,
          correct: expected,
          distractors: [Math.round(trials / Math.max(0.1, p)), expected + 5, trials - expected],
          explanation: `Expected = ${p} × ${trials} = ${expected}.`,
        });
      },
      (diff = 'standard') => {
        const sides = diff === 'simple' ? 6 : pick([8, 10, 12]);
        const cutoff = randInt(2, sides - 2);
        const fav = sides - cutoff;
        const g = gcd(fav, sides);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Single-Event Sample Space',
          advice: 'Count strictly how many numbers satisfy the inequality (> excludes the boundary value).',
          prompt: `A fair ${sides}-sided die (numbered 1 to ${sides}) is rolled. What is P(number > ${cutoff})?`,
          correct: `${fav / g}/${sides / g}`,
          distractors: [`${(fav + 1) / gcd(fav + 1, sides)}/${sides / gcd(fav + 1, sides)}`, `${cutoff / gcd(cutoff, sides)}/${sides / gcd(cutoff, sides)}`, `1/${fav}`],
          explanation: `Numbers > ${cutoff} are ${cutoff + 1}..${sides} (${fav} numbers). P = ${fav}/${sides} = ${fav / g}/${sides / g}.`,
        });
      },
      (diff = 'standard') => {
        const coins = diff === 'simple' ? 2 : diff === 'extension' ? 4 : 3;
        const total = Math.pow(2, coins);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Combined Outcomes Counting',
          advice: 'Multiply the number of outcomes at each independent stage (e.g. 2ⁿ for n coin tosses).',
          prompt: `How many total possible outcomes are there when tossing ${coins} fair coins in order?`,
          correct: total,
          distractors: [coins * 2, total + 2, total / 2],
          explanation: `Each coin has 2 outcomes, so ${coins} coins give 2^${coins} = ${total} outcomes.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Impossible & Certain Events',
          advice: 'Probabilities always sit between 0 (impossible) and 1 (certain).',
          prompt: 'A spinner has only red and blue sectors. What is the probability of spinning green?',
          correct: '0',
          distractors: ['1', '0.5', '1/3'],
          explanation: 'Since there is no green sector, spinning green is impossible, so its probability is 0.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Experimental vs Theoretical Probability',
          advice: 'As the number of trials increases, experimental relative frequency gets closer to theoretical probability.',
          prompt: 'A fair coin lands Heads 36 times out of 60 tosses. What is the experimental probability of Heads?',
          correct: '0.6',
          distractors: ['0.5', '0.4', '0.36'],
          explanation: 'Experimental probability = 36 ÷ 60 = 0.6 (or 3/5).',
        },
      ]),
    ],
  },

  y10: {
    Number: [
      (diff = 'standard') => {
        const start = diff === 'simple' ? 100 : diff === 'extension' ? pick([250, 400, 600]) : 200;
        const r = diff === 'simple' ? 10 : diff === 'extension' ? pick([15, 25]) : 20;
        const years = 2;
        const multiplier = Math.pow(1 + r / 100, years);
        const ans = roundTo(start * multiplier, 2);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Compound Percentage Increase',
          advice: 'Multiply by (1 + r/100)ⁿ rather than adding simple percentages twice.',
          prompt: `$${start} grows by ${r}% each year for 2 years (compounded). What is the final value?`,
          correct: `$${ans}`,
          distractors: [
            `$${roundTo(start * (1 + (2 * r) / 100), 2)}`,
            `$${roundTo(ans + r, 2)}`,
            `$${roundTo(start * Math.pow(1 - r / 100, 2), 2)}`,
          ],
          explanation: `$${start} × ${(1 + r / 100).toFixed(2)}² = $${ans}.`,
        });
      },
      (diff = 'standard') => {
        const cost = diff === 'simple' ? pick([40, 50, 80]) : randInt(6, 15) * 10;
        const pct = diff === 'simple' ? pick([20, 25, 50]) : diff === 'extension' ? pick([15, 35]) : pick([10, 25, 30]);
        const sell = roundTo(cost * (1 + pct / 100), 2);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Percentage Profit & Loss',
          advice: 'Percentage profit = (Profit ÷ Original Cost) × 100%.',
          prompt: `A jacket bought wholesale for $${cost} sells for $${sell}. What is the percentage profit?`,
          correct: `${pct}%`,
          distractors: [`${roundTo(((sell - cost) / sell) * 100, 1)}%`, `${pct + 10}%`, `${100 - pct}%`],
          explanation: `Profit = $${roundTo(sell - cost, 2)}. Percentage profit = (${roundTo(sell - cost, 2)} ÷ ${cost}) × 100% = ${pct}%.`,
        });
      },
      (diff = 'standard') => {
        const base = diff === 'simple' ? pick([2, 3, 4]) : pick([2, 3, 5]);
        const p1 = diff === 'simple' ? randInt(2, 4) : randInt(3, 6);
        const p2 = diff === 'extension' ? randInt(-3, -1) : randInt(1, 3);
        const totalP = p1 + p2;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Index Laws (Multiplication & Negative Powers)',
          advice: 'When multiplying with the same base, add the exponents: aᵐ × aⁿ = aᵐ⁺ⁿ.',
          prompt: `Simplify ${base}^${p1} × ${base}^(${p2}) as a single power:`,
          correct: `${base}^${totalP}`,
          distractors: [`${base}^${p1 * p2}`, `${base * 2}^${totalP}`, `${base}^${p1 - p2}`],
          explanation: `Add powers on base ${base}: ${p1} + (${p2}) = ${totalP}, giving ${base}^${totalP}.`,
        });
      },
      (diff = 'standard') => {
        const preGst = diff === 'simple' ? pick([100, 200, 300]) : diff === 'extension' ? pick([160, 240, 320]) : pick([80, 120, 400]);
        const gstIncl = roundTo(preGst * 1.15, 2);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Reverse NZ GST (15%)',
          advice: 'To remove 15% GST, divide the GST-inclusive price by 1.15 (NOT multiply by 0.85).',
          prompt: `An item costs $${gstIncl} INCLUDING 15% NZ GST. What was the price BEFORE GST?`,
          correct: `$${preGst}`,
          distractors: [`$${roundTo(gstIncl * 0.85, 2)}`, `$${roundTo(gstIncl - 15, 2)}`, `$${roundTo(gstIncl * 1.15, 2)}`],
          explanation: `Divide by 1.15: $${gstIncl} ÷ 1.15 = $${preGst}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Standard Form Comparison',
          advice: 'Compare the power of 10 first; larger exponents represent larger numbers.',
          prompt: 'Which number in standard form is the LARGEST?',
          correct: '2.1 × 10⁵',
          distractors: ['9.8 × 10⁴', '6.4 × 10⁴', '8.9 × 10³'],
          explanation: '10⁵ = 100,000 is larger than any multiple of 10⁴ or 10³, so 2.1 × 10⁵ = 210,000 is largest.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Dividing in Standard Form',
          advice: 'Divide the front numbers and subtract the powers of 10.',
          prompt: 'Calculate (8.4 × 10⁶) ÷ (2.1 × 10²):',
          correct: '4 × 10⁴',
          distractors: ['4 × 10³', '6.3 × 10⁴', '4 × 10⁸'],
          explanation: '8.4 ÷ 2.1 = 4, and 10⁶ ÷ 10² = 10^(6−2) = 10⁴, giving 4 × 10⁴.',
        },
      ]),
    ],
    Algebra: [
      (diff = 'standard') => {
        const a = diff === 'simple' ? randInt(1, 5) : diff === 'extension' ? randInt(-7, -2) : randInt(2, 7);
        const b = diff === 'simple' ? randInt(1, 5) : randInt(2, 8);
        const mid = a + b;
        const c = a * b;
        const aStr = a >= 0 ? `+ ${a}` : `− ${Math.abs(a)}`;
        const midStr = mid === 0 ? '' : mid > 0 ? ` + ${mid === 1 ? '' : mid}x` : ` − ${Math.abs(mid) === 1 ? '' : Math.abs(mid)}x`;
        const cStr = c >= 0 ? ` + ${c}` : ` − ${Math.abs(c)}`;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Expanding Double Brackets',
          advice: 'Multiply every term in the first bracket by every term in the second (FOIL).',
          prompt: `Expand and simplify: (x ${aStr})(x + ${b})`,
          correct: `x²${midStr}${cStr}`,
          distractors: [
            `x²${cStr}`,
            `x² + ${Math.abs(a * b)}x + ${Math.abs(a + b)}`,
            `x²${mid > 0 ? ` − ${mid}x` : ` + ${Math.abs(mid)}x`}${cStr}`,
          ],
          explanation: `x² + (${a} + ${b})x + (${a})(${b}) = x²${midStr}${cStr}.`,
        });
      },
      (diff = 'standard') => {
        const xVal = diff === 'simple' ? randInt(2, 6) : randInt(3, 11);
        const a = diff === 'simple' ? randInt(4, 7) : randInt(5, 10);
        const b = randInt(2, a - 1);
        const c = diff === 'simple' ? randInt(1, 5) : randInt(3, 12);
        const d = (a - b) * xVal + c;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Equations with Variables on Both Sides',
          advice: 'Subtract the smaller x term from both sides first, then solve the remaining two-step equation.',
          prompt: `Solve for x: ${a}x + ${c} = ${b}x + ${d}`,
          correct: xVal,
          distractors: [xVal + 2, Math.max(1, xVal - 1), d - c],
          explanation: `Subtract ${b}x: ${a - b}x + ${c} = ${d} → ${a - b}x = ${d - c} → x = ${xVal}.`,
        });
      },
      (diff = 'standard') => {
        const p = diff === 'simple' ? randInt(1, 5) : randInt(2, 7);
        const q = diff === 'extension' ? randInt(5, 9) : randInt(2, 6);
        const sum = p + q;
        const prod = p * q;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Factorising Quadratics',
          advice: 'Find two numbers that multiply to c and add to b for x² + bx + c.',
          prompt: `Factorise: x² + ${sum}x + ${prod}`,
          correct: `(x + ${p})(x + ${q})`,
          distractors: [
            `(x + ${p + 1})(x + ${Math.max(1, q - 1)})`,
            `(x − ${p})(x − ${q})`,
            `(x + ${sum})(x + ${prod})`,
          ],
          explanation: `${p} + ${q} = ${sum} and ${p} × ${q} = ${prod}, so (x + ${p})(x + ${q}).`,
        });
      },
      (diff = 'standard') => {
        const m = diff === 'simple' ? randInt(2, 4) : diff === 'extension' ? -randInt(2, 5) : randInt(2, 6);
        const c = diff === 'simple' ? randInt(1, 6) : randInt(-5, 8);
        const mult = diff === 'extension' ? 2 : 1;
        const prompt =
          diff === 'extension'
            ? `Find the gradient of the line 2y = ${2 * m}x ${c >= 0 ? `+ ${2 * c}` : `− ${Math.abs(2 * c)}`}:`
            : `What is the gradient of y = ${m}x ${c >= 0 ? `+ ${c}` : `− ${Math.abs(c)}`}?`;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Gradient & y-Intercept',
          advice: 'Rearrange into y = mx + c first; m is always the gradient and c is the y-intercept.',
          prompt,
          correct: m,
          distractors: [c, -m, m * 2],
          explanation:
            diff === 'extension'
              ? `Divide by 2: y = ${m}x + ${c}, so the gradient is ${m}.`
              : `In y = mx + c, the coefficient of x is ${m}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Changing the Subject',
          advice: 'Undo operations in reverse BEDMAS order to isolate the target variable.',
          prompt: 'Make w the subject of P = 2l + 2w:',
          correct: 'w = (P − 2l) / 2',
          distractors: ['w = P − 2l', 'w = P / 2 − 2l', 'w = 2(P − l)'],
          explanation: 'Subtract 2l to get P − 2l = 2w, then divide by 2: w = (P − 2l) / 2.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Difference of Two Squares',
          advice: 'Any expression of the form a²x² − b² factorises to (ax + b)(ax − b).',
          prompt: 'Factorise completely: 9x² − 49',
          correct: '(3x + 7)(3x − 7)',
          distractors: ['(3x − 7)²', '(9x + 7)(x − 7)', '(3x + 49)(3x − 1)'],
          explanation: '9x² = (3x)² and 49 = 7², giving (3x + 7)(3x − 7).',
        },
      ]),
    ],
    Measurement: [
      (diff = 'standard') => {
        const r = diff === 'simple' ? randInt(3, 7) : diff === 'extension' ? randInt(8, 15) : randInt(5, 11);
        const wantArea = diff !== 'simple';
        const ans = wantArea ? `${r * r}π cm²` : `${2 * r}π cm`;
        return makeQuestion({
          difficulty: diff,
          subtopic: wantArea ? 'Area of a Circle' : 'Circumference of a Circle',
          advice: 'Circumference C = 2πr (or πd); Area A = πr².',
          prompt: wantArea
            ? `Find the exact AREA of a circle with radius ${r} cm (in terms of π):`
            : `Find the exact CIRCUMFERENCE of a circle with radius ${r} cm (in terms of π):`,
          correct: ans,
          distractors: wantArea
            ? [`${2 * r}π cm²`, `${r}π cm²`, `${4 * r * r}π cm²`]
            : [`${r * r}π cm`, `${r}π cm`, `${4 * r}π cm`],
          explanation: wantArea
            ? `A = πr² = π × ${r}² = ${r * r}π cm².`
            : `C = 2πr = 2 × π × ${r} = ${2 * r}π cm.`,
        });
      },
      (diff = 'standard') => {
        const triads =
          diff === 'simple'
            ? [[3, 4, 5], [6, 8, 10]]
            : diff === 'extension'
              ? [[8, 15, 17], [7, 24, 25], [9, 12, 15]]
              : [[5, 12, 13], [6, 8, 10], [9, 12, 15]];
        const [a, b, c] = pick(triads);
        const findLeg = diff === 'extension';
        return makeQuestion({
          difficulty: diff,
          subtopic: "Pythagoras' Theorem",
          advice: 'c² = a² + b² for the hypotenuse c; subtract a² from c² when finding a shorter side.',
          prompt: findLeg
            ? `A right triangle has hypotenuse ${c} cm and one leg ${a} cm. Find the other leg:`
            : `A right triangle has shorter sides ${a} cm and ${b} cm. Find the hypotenuse:`,
          correct: `${findLeg ? b : c} cm`,
          distractors: findLeg ? [`${c - a} cm`, `${a + c} cm`, `${b + 2} cm`] : [`${a + b} cm`, `${b - a} cm`, `${c + 2} cm`],
          explanation: findLeg
            ? `b = √(${c}² − ${a}²) = √(${c * c - a * a}) = ${b} cm.`
            : `c = √(${a}² + ${b}²) = √(${a * a + b * b}) = ${c} cm.`,
        });
      },
      (diff = 'standard') => {
        const b = diff === 'simple' ? randInt(4, 8) : randInt(6, 12);
        const h = diff === 'simple' ? 3 : randInt(4, 10);
        const len = randInt(5, 12);
        const bEven = (b * h) % 2 === 0 ? b : b + 1;
        const vol = ((bEven * h) / 2) * len;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Volume of Triangular Prisms',
          advice: 'Find the triangle cross-section area ½bh first, then multiply by prism length.',
          prompt: `Find the volume of a triangular prism with triangle base ${bEven} cm, triangle height ${h} cm, and length ${len} cm:`,
          correct: `${vol} cm³`,
          distractors: [`${bEven * h * len} cm³`, `${vol + len} cm³`, `${(bEven * h) / 2} cm³`],
          explanation: `Cross-section = ½ × ${bEven} × ${h} = ${(bEven * h) / 2} cm². Volume = ${(bEven * h) / 2} × ${len} = ${vol} cm³.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Speed, Distance & Time',
          advice: 'Use Speed = Distance ÷ Time, Distance = Speed × Time, Time = Distance ÷ Speed.',
          prompt: 'A car travels 210 km in 3 hours. What is its average speed?',
          correct: '70 km/h',
          distractors: ['630 km/h', '60 km/h', '75 km/h'],
          explanation: 'Speed = 210 km ÷ 3 h = 70 km/h.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Arc Length & Sectors',
          advice: 'A sector with angle θ is the fraction θ/360° of a full circle.',
          prompt: 'Find the exact area of a 90° sector in a circle of radius 8 cm (in terms of π):',
          correct: '16π cm²',
          distractors: ['64π cm²', '4π cm²', '32π cm²'],
          explanation: '90°/360° = ¼ of the circle. Area = ¼ × π × 8² = ¼ × 64π = 16π cm².',
        },
      ]),
    ],
    Geometry: [
      (diff = 'standard') => {
        const sides = diff === 'simple' ? pick([4, 6, 8]) : diff === 'extension' ? pick([9, 12, 15, 18]) : pick([5, 8, 10]);
        const ext = roundTo(360 / sides, 1);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Exterior Angles of Regular Polygons',
          advice: 'Exterior angles of ANY convex polygon sum to 360°, so each regular exterior angle = 360° ÷ n.',
          prompt: `What is the size of EACH exterior angle of a regular ${sides}-sided polygon?`,
          correct: `${ext}°`,
          distractors: [`${180 - ext}°`, `${roundTo(180 / sides, 1)}°`, `${ext + 12}°`],
          explanation: `360° ÷ ${sides} = ${ext}°.`,
        });
      },
      (diff = 'standard') => {
        const k = diff === 'simple' ? 2 : diff === 'extension' ? randInt(3, 5) : 3;
        const side1 = randInt(4, 9);
        const side2 = side1 * k;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Similar Triangles',
          advice: 'Corresponding sides in similar triangles share the same scale factor k.',
          prompt: `Two triangles are similar with length scale factor ${k}. If the smaller triangle has a side of ${side1} cm, how long is the matching side on the larger triangle?`,
          correct: `${side2} cm`,
          distractors: [`${side1 + k} cm`, `${side1 * k * k} cm`, `${roundTo(side1 / k, 2)} cm`],
          explanation: `Multiply by the length scale factor: ${side1} × ${k} = ${side2} cm.`,
        });
      },
      (diff = 'standard') => {
        const b1 = pick([40, 65, 115, 130, 215, 290]);
        const back = (b1 + 180) % 360;
        const pad3 = (n) => String(n).padStart(3, '0');
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Three-Figure Bearings',
          advice: 'Reverse bearings change by 180° (add 180° if < 180°, subtract 180° if ≥ 180°).',
          prompt: `The bearing from Town A to Town B is ${pad3(b1)}°T. What is the back bearing from Town B to Town A?`,
          correct: `${pad3(back)}°T`,
          distractors: [`${pad3((360 - b1) % 360)}°T`, `${pad3((b1 + 90) % 360)}°T`, `${pad3(b1)}°T`],
          explanation: `Reverse bearing = (${b1} ± 180)° = ${pad3(back)}°T.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'SOHCAHTOA Basics',
          advice: 'Label Opposite, Adjacent, and Hypotenuse relative to the given acute angle.',
          prompt: 'In a right-angled triangle, which ratio equals Opposite ÷ Hypotenuse?',
          correct: 'sin θ',
          distractors: ['cos θ', 'tan θ', '1 / sin θ'],
          explanation: 'SOH: sin θ = Opposite ÷ Hypotenuse.',
        },
        {
          difficulty: 'standard',
          subtopic: 'Thales Theorem (Semicircle)',
          advice: 'Any angle subtended at the circumference by a diameter of a circle is always 90°.',
          prompt: 'An angle on the circumference of a circle stands directly on its diameter. How big is that angle?',
          correct: '90°',
          distractors: ['60°', '45°', '180°'],
          explanation: 'The angle in a semicircle is always 90°.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Tangent to a Circle',
          advice: 'A tangent meets a circle radius at a 90° right angle at the point of contact.',
          prompt: 'A tangent touches a circle of radius 5 cm at P. Point Q on the tangent is 13 cm from the centre O. How long is PQ?',
          correct: '12 cm',
          distractors: ['8 cm', '18 cm', '10 cm'],
          explanation: 'OP ⟂ PQ forms a right triangle with hypotenuse 13 and leg 5: PQ = √(13² − 5²) = 12 cm.',
        },
      ]),
    ],
    Statistics: [
      (diff = 'standard') => {
        const lq = diff === 'simple' ? randInt(10, 20) : randInt(18, 35);
        const uq = lq + (diff === 'simple' ? randInt(6, 12) : randInt(10, 24));
        const med = Math.floor((lq + uq) / 2);
        const iqr = uq - lq;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Box Plots & Interquartile Range (IQR)',
          advice: 'IQR = Upper Quartile (UQ) − Lower Quartile (LQ); it measures the spread of the middle 50%.',
          prompt: `A box plot shows LQ = ${lq}, Median = ${med}, and UQ = ${uq}. What is the IQR?`,
          correct: iqr,
          distractors: [med - lq, uq + lq, uq],
          explanation: `IQR = UQ − LQ = ${uq} − ${lq} = ${iqr}.`,
        });
      },
      (diff = 'standard') => {
        const f1 = randInt(2, 4);
        const f2 = randInt(3, 5);
        const f3 = randInt(2, 4);
        const totFreq = f1 + f2 + f3;
        const mean = roundTo((1 * f1 + 2 * f2 + 3 * f3) / totFreq, 2);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Mean from a Frequency Table',
          advice: 'Multiply each value by its frequency, add those products, then divide by total frequency.',
          prompt: `Values 1, 2, 3 occur with frequencies ${f1}, ${f2}, ${f3}. Calculate the mean (to 2 d.p.):`,
          correct: mean,
          distractors: [2, roundTo((1 + 2 + 3) / totFreq, 2), roundTo(mean + 0.4, 2)],
          explanation: `Sum = 1(${f1}) + 2(${f2}) + 3(${f3}) = ${f1 + 2 * f2 + 3 * f3}. Divide by ${totFreq} = ${mean}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Scatter Plot Correlation',
          advice: 'Points rising left-to-right show positive correlation; falling show negative correlation.',
          prompt: 'As daily study time increases, test scores tend to increase. What type of association is this?',
          correct: 'Positive linear association',
          distractors: ['Negative linear association', 'Zero association', 'Inverse correlation'],
          explanation: 'When both variables increase together, the association is positive.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Skewness vs Mean & Median',
          advice: 'In right-skewed data, the tail pulls the mean above the median.',
          prompt: 'A dataset is strongly skewed to the right (high tail). How do the mean and median compare?',
          correct: 'Mean is greater than median',
          distractors: ['Median is greater than mean', 'Mean equals median', 'Range becomes negative'],
          explanation: 'High tail values pull the mean upwards above the median.',
        },
      ]),
    ],
    Probability: [
      (diff = 'standard') => {
        const pA = diff === 'simple' ? 0.5 : diff === 'extension' ? pick([0.35, 0.45, 0.65]) : pick([0.3, 0.4, 0.6]);
        const pB = diff === 'simple' ? 0.4 : diff === 'extension' ? pick([0.25, 0.55]) : pick([0.2, 0.5]);
        const ans = roundTo(pA * pB, 3);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Two-Stage Tree Diagrams (Independent)',
          advice: 'Along branches of a probability tree for independent events, multiply probabilities.',
          prompt: `Two independent events have P(A) = ${pA} and P(B) = ${pB}. Find P(both A and B occur):`,
          correct: ans,
          distractors: [roundTo(pA + pB, 2), roundTo(Math.abs(pA - pB), 2), roundTo(ans * 2, 3)],
          explanation: `Multiply along branches: ${pA} × ${pB} = ${ans}.`,
        });
      },
      (diff = 'standard') => {
        const r = diff === 'simple' ? 3 : randInt(4, 6);
        const b = diff === 'simple' ? 2 : randInt(3, 5);
        const tot = r + b;
        const num = r * (r - 1);
        const den = tot * (tot - 1);
        const g = gcd(num, den);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Without Replacement Draws',
          advice: 'Reduce both the numerator and total denominator by 1 on the second draw without replacement.',
          prompt: `A bag holds ${r} red and ${b} blue balls. Two are drawn WITHOUT replacement. What is P(both red)?`,
          correct: `${num / g}/${den / g}`,
          distractors: [`${(r * r) / gcd(r * r, tot * tot)}/${(tot * tot) / gcd(r * r, tot * tot)}`, `${r}/${tot}`, `${(r - 1)}/${tot - 1}`],
          explanation: `First red = ${r}/${tot}, second red = ${r - 1}/${tot - 1}. Multiply = ${num}/${den} = ${num / g}/${den / g}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Venn Diagrams & Unions',
          advice: 'Remember P(A or B) = P(A) + P(B) − P(A and B) so the overlap is not counted twice.',
          prompt: 'In a class of 30, 18 play sport, 12 play music, and 5 do both. How many do AT LEAST ONE?',
          correct: '25',
          distractors: ['30', '20', '35'],
          explanation: '18 + 12 − 5 = 25 students.',
        },
        {
          difficulty: 'extension',
          subtopic: 'At Least One Complement',
          advice: 'P(at least one) = 1 − P(none).',
          prompt: 'If P(rain each day) = 0.2 independently for two days, what is P(rain on AT LEAST ONE day)?',
          correct: '0.36',
          distractors: ['0.4', '0.04', '0.64'],
          explanation: 'P(no rain both days) = 0.8 × 0.8 = 0.64. So P(at least one rain) = 1 − 0.64 = 0.36.',
        },
      ]),
    ],
  },

  y11: {
    Number: [
      (diff = 'standard') => {
        const val = diff === 'simple' ? 42.68 : diff === 'extension' ? 0.04729 : 384.7;
        const sf = diff === 'extension' ? 2 : 3;
        const ans =
          val === 42.68 ? '42.7' : val === 0.04729 ? '0.047' : '385';
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Significant Figures',
          advice: 'Leading zeros (like 0.0...) are NOT significant; start counting from the first non-zero digit.',
          prompt: `Round ${val} to ${sf} significant figures:`,
          correct: ans,
          distractors:
            val === 0.04729
              ? ['0.05', '0.048', '0.0473']
              : val === 42.68
                ? ['42.6', '43', '42.68']
                : ['380', '384', '390'],
          explanation: `Counting ${sf} significant digits from the first non-zero digit gives ${ans}.`,
        });
      },
      (diff = 'standard') => {
        const k = diff === 'simple' ? randInt(2, 3) : randInt(2, 5);
        const p = pick([2, 3, 5]);
        const inside = k * k * p;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Simplifying Surds',
          advice: 'Factor out the largest perfect square from inside the square root: √(k²p) = k√p.',
          prompt: `Simplify √${inside} into simplest surd form:`,
          correct: `${k}√${p}`,
          distractors: [`${p}√${k}`, `${k * k}√${p}`, `${k + 1}√${p}`],
          explanation: `√${inside} = √(${k * k} × ${p}) = ${k}√${p}.`,
        });
      },
      (diff = 'standard') => {
        const kmh = diff === 'simple' ? 36 : diff === 'extension' ? pick([54, 90, 108]) : 72;
        const ms = roundTo(kmh / 3.6, 2);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Compound Rate Conversions',
          advice: 'To convert km/h to m/s, divide by 3.6; multiply by 3.6 to go from m/s to km/h.',
          prompt: `Convert a speed of ${kmh} km/h into m/s:`,
          correct: `${ms} m/s`,
          distractors: [`${roundTo(kmh * 3.6, 1)} m/s`, `${kmh / 6} m/s`, `${ms + 5} m/s`],
          explanation: `${kmh} ÷ 3.6 = ${ms} m/s.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Growth & Decay Factors',
          advice: 'A decrease of r% multiplies by (1 − r/100); an increase of r% multiplies by (1 + r/100).',
          prompt: 'Which single multiplier decreases an amount by 18%?',
          correct: '0.82',
          distractors: ['1.18', '0.18', '0.92'],
          explanation: '1 − 0.18 = 0.82.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Repeated Depreciation',
          advice: 'Apply V = V₀(1 − r)ⁿ using the decimal decay multiplier.',
          prompt: 'A $10,000 car loses 20% of its value each year. What is it worth after 3 years?',
          correct: '$5,120',
          distractors: ['$4,000', '$6,000', '$6,400'],
          explanation: '$10,000 × 0.8³ = $10,000 × 0.512 = $5,120.',
        },
      ]),
    ],
    Algebra: [
      (diff = 'standard') => {
        const x = diff === 'simple' ? randInt(3, 8) : randInt(4, 12);
        const y = diff === 'simple' ? randInt(1, x - 1) : randInt(2, 9);
        const sum = x + y;
        const difference = x - y;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Simultaneous Linear Equations',
          advice: 'Add the two equations together to eliminate y immediately: (x + y) + (x − y) = 2x.',
          prompt: `Solve simultaneously: x + y = ${sum} and x − y = ${difference}. What is x?`,
          correct: x,
          distractors: [y, sum, Math.max(1, x - 2)],
          explanation: `Adding both equations gives 2x = ${sum + difference}, so x = ${x}.`,
        });
      },
      (diff = 'standard') => {
        const r1 = diff === 'simple' ? randInt(1, 5) : -randInt(2, 5);
        let r2 = diff === 'simple' ? randInt(2, 6) : randInt(2, 8);
        if (r2 === r1 || r2 === -r1) r2 += 1;
        const b = -(r1 + r2);
        const c = r1 * r2;
        const bStr = b === 0 ? '' : b > 0 ? ` + ${b}x` : ` − ${Math.abs(b)}x`;
        const cStr = c >= 0 ? ` + ${c}` : ` − ${Math.abs(c)}`;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Solving Quadratics by Factorising',
          advice: 'Factorise into (x − r₁)(x − r₂) = 0; each root makes its bracket equal zero.',
          prompt: `Solve: x²${bStr}${cStr} = 0`,
          correct: `x = ${r1} or x = ${r2}`,
          distractors: [`x = ${-r1} or x = ${-r2}`, `x = ${r1 + r2} or x = 0`, `x = ${c} or x = 1`],
          explanation: `Factorises as (x ${-r1 >= 0 ? `+ ${-r1}` : `− ${r1}`})(x ${-r2 >= 0 ? `+ ${-r2}` : `− ${r2}`}) = 0, so x = ${r1} or ${r2}.`,
        });
      },
      (diff = 'standard') => {
        const m = diff === 'simple' ? 2 : diff === 'extension' ? pick([-4, -3, 3, 5]) : randInt(2, 4);
        const ans = m > 0 ? `-1/${m}` : `1/${Math.abs(m)}`;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Perpendicular Line Gradients',
          advice: 'Perpendicular gradients are negative reciprocals: m₁ × m₂ = −1.',
          prompt: `Line L has gradient ${m}. What is the gradient of a line PERPENDICULAR to L?`,
          correct: ans,
          distractors: [`${m > 0 ? `1/${m}` : `-1/${Math.abs(m)}`}`, `${-m}`, `${m}`],
          explanation: `Negative reciprocal of ${m} is ${ans} (since ${m} × (${ans}) = −1).`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Parabola Vertex Form',
          advice: 'In y = (x − h)² + k, the turning point (vertex) is at (h, k).',
          prompt: 'What are the vertex coordinates of y = (x − 4)² + 7?',
          correct: '(4, 7)',
          distractors: ['(−4, 7)', '(4, −7)', '(7, 4)'],
          explanation: 'Comparing with y = (x − h)² + k gives h = 4 and k = 7 → (4, 7).',
        },
        {
          difficulty: 'extension',
          subtopic: 'Algebraic Fractions',
          advice: 'Factorise numerators/denominators first before cancelling common bracket factors.',
          prompt: 'Simplify (x² − 16) / (x + 4) for x ≠ −4:',
          correct: 'x − 4',
          distractors: ['x + 4', 'x² − 4', 'x − 16'],
          explanation: 'x² − 16 = (x + 4)(x − 4). Cancelling (x + 4) leaves x − 4.',
        },
      ]),
    ],
    'Measurement and Geometry': [
      (diff = 'standard') => {
        const r = diff === 'simple' ? 3 : diff === 'extension' ? 6 : 3;
        const h = diff === 'simple' ? 4 : diff === 'extension' ? 7 : 5;
        const vol = Math.round((r * r * h) / 3);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Volume of a Cone',
          advice: 'Volume of a cone is one-third of a cylinder: V = ⅓πr²h.',
          prompt: `Find the exact volume of a cone with radius ${r} cm and perpendicular height ${h} cm (in terms of π):`,
          correct: `${vol}π cm³`,
          distractors: [`${r * r * h}π cm³`, `${2 * vol}π cm³`, `${r * h}π cm³`],
          explanation: `V = ⅓π(${r}²)(${h}) = ⅓ × ${r * r * h}π = ${vol}π cm³.`,
        });
      },
      (diff = 'standard') => {
        const a = diff === 'simple' ? 6 : randInt(6, 12);
        const b = diff === 'simple' ? 8 : randInt(8, 14);
        const bEven = (a * b) % 4 === 0 ? b : b + (4 - ((a * b) % 4));
        const area = (a * bEven) / 4; // since sin 30° = 0.5, 1/2 * a * b * 0.5 = ab/4
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Area of Non-Right Triangles',
          advice: 'Use Area = ½ab sin C when two sides and the included angle are known (sin 30° = 0.5).',
          prompt: `Find the area of a triangle with sides ${a} cm and ${bEven} cm and an included angle of 30°:`,
          correct: `${area} cm²`,
          distractors: [`${(a * bEven) / 2} cm²`, `${a * bEven} cm²`, `${area + 6} cm²`],
          explanation: `Area = ½ × ${a} × ${bEven} × sin(30°) = ${(a * bEven) / 2} × 0.5 = ${area} cm².`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Circle Theorems (Angle at Centre)',
          advice: 'The angle at the centre of a circle is always twice the angle at the circumference.',
          prompt: 'An arc subtends an angle of 38° at the circumference. What angle does it subtend at the centre?',
          correct: '76°',
          distractors: ['19°', '38°', '142°'],
          explanation: 'Angle at centre = 2 × angle at circumference = 2 × 38° = 76°.',
        },
        {
          difficulty: 'standard',
          subtopic: 'Cyclic Quadrilaterals',
          advice: 'Opposite angles of a cyclic quadrilateral always sum to 180°.',
          prompt: 'All four vertices of quadrilateral ABCD lie on a circle. If ∠A = 108°, what is ∠C?',
          correct: '72°',
          distractors: ['108°', '252°', '54°'],
          explanation: 'Opposite angles of a cyclic quadrilateral sum to 180°: 180° − 108° = 72°.',
        },
        {
          difficulty: 'extension',
          subtopic: '3D Box Diagonal',
          advice: 'Apply 3D Pythagoras: space diagonal d = √(l² + w² + h²).',
          prompt: 'Find the longest internal diagonal of a cuboid measuring 2 cm × 3 cm × 6 cm:',
          correct: '7 cm',
          distractors: ['11 cm', '√36 cm', '6.5 cm'],
          explanation: 'd = √(2² + 3² + 6²) = √(4 + 9 + 36) = √49 = 7 cm.',
        },
      ]),
    ],
    Statistics: [
      (diff = 'standard') => {
        const n1 = diff === 'simple' ? 10 : randInt(10, 20);
        const m1 = diff === 'simple' ? 60 : randInt(50, 75);
        const n2 = diff === 'simple' ? 10 : randInt(15, 25);
        const m2 = m1 + (diff === 'extension' ? 12 : 10);
        const combined = roundTo((n1 * m1 + n2 * m2) / (n1 + n2), 1);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Weighted Combined Mean',
          advice: 'Never average two means directly unless sample sizes are equal: use total sum ÷ total count.',
          prompt: `Group A (${n1} students) has mean score ${m1}. Group B (${n2} students) has mean ${m2}. What is the combined mean?`,
          correct: combined,
          distractors: [roundTo((m1 + m2) / 2, 1), combined + 2, roundTo(combined - 3, 1)],
          explanation: `Total = (${n1}×${m1}) + (${n2}×${m2}) = ${n1 * m1 + n2 * m2}. Divide by ${n1 + n2} = ${combined}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Sampling Bias',
          advice: 'Samples must represent the whole target population rather than one convenient subgroup.',
          prompt: 'Surveying only students at the gym about school-wide sports interest introduces:',
          correct: 'Selection bias',
          distractors: ['Exact census accuracy', 'Zero margin of error', 'Stratified randomness'],
          explanation: 'Gym visitors are more likely to be sports-focused, creating selection bias.',
        },
        {
          difficulty: 'standard',
          subtopic: 'Box Plot Overlap Comparison',
          advice: 'Compare medians relative to IQR boxes when making an inference between two groups.',
          prompt: 'If Group A’s median sits above Group B’s Upper Quartile, what can we infer?',
          correct: 'Evidence that Group A tends to score higher than Group B',
          distractors: ['Group A has lower spread', 'Every person in Group A beats everyone in Group B', 'The data cannot be compared'],
          explanation: 'When one median exceeds the other group’s upper quartile, over 75% of B lies below 50% of A.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Line of Best Fit Extrapolation',
          advice: 'Predictions inside the observed data range (interpolation) are reliable; far outside (extrapolation) are risky.',
          prompt: 'Using a height-vs-age regression line from ages 5–15 to predict height at age 70 is risky because of:',
          correct: 'Extrapolation beyond the data range',
          distractors: ['Rounding error', 'Symmetry bias', 'Standard deviation'],
          explanation: 'Extrapolating assumes the linear growth trend continues indefinitely outside observed ages.',
        },
      ]),
    ],
    Probability: [
      (diff = 'standard') => {
        const aBoth = diff === 'simple' ? 12 : randInt(8, 18);
        const aOnly = randInt(6, 14);
        const totA = aBoth + aOnly;
        const g = gcd(aBoth, totA);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Two-Way Tables & Conditional Probability',
          advice: 'Restrict the denominator ONLY to the given condition group.',
          prompt: `Of ${totA} students who play sport, ${aBoth} also take music and ${aOnly} do not. Given a student plays sport, what is P(music)?`,
          correct: `${aBoth / g}/${totA / g}`,
          distractors: [`${aOnly / gcd(aOnly, totA)}/${totA / gcd(aOnly, totA)}`, `${aBoth}/${aOnly}`, `1/${totA}`],
          explanation: `Condition restricts denominator to ${totA} sport players: ${aBoth}/${totA} = ${aBoth / g}/${totA / g}.`,
        });
      },
      (diff = 'standard') => {
        const n = diff === 'simple' ? 4 : diff === 'extension' ? 6 : 5;
        const fact = n === 4 ? 24 : n === 5 ? 120 : 720;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Permutations & Arrangements',
          advice: 'n distinct items can be arranged in a line in n! = n × (n − 1) × ... × 1 ways.',
          prompt: `In how many different orders can ${n} runners finish a race (no ties)?`,
          correct: fact,
          distractors: [n * n, fact / 2, n * (n - 1)],
          explanation: `${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(' × ')} = ${fact}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Mutually Exclusive Events',
          advice: 'Mutually exclusive events cannot happen at the same time: P(A and B) = 0.',
          prompt: 'Which pair of events on a single roll of a 6-sided die are MUTUALLY EXCLUSIVE?',
          correct: 'Rolling a 2 and rolling an odd number',
          distractors: ['Rolling an even number and rolling > 3', 'Rolling a 5 and rolling > 4', 'Rolling a prime number and rolling even'],
          explanation: '2 is even, so you cannot simultaneously roll 2 and an odd number.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Testing Independence',
          advice: 'Events A and B are independent if and only if P(A ∩ B) = P(A) × P(B).',
          prompt: 'If P(A) = 0.5, P(B) = 0.4, and P(A ∩ B) = 0.2, are A and B independent?',
          correct: 'Yes, because 0.5 × 0.4 = 0.2',
          distractors: ['No, because 0.5 + 0.4 ≠ 0.2', 'No, because P(A ∩ B) ≠ 0', 'Cannot tell without sample size'],
          explanation: 'Since P(A) × P(B) = 0.5 × 0.4 = 0.2 = P(A ∩ B), A and B are independent.',
        },
      ]),
    ],
  },

  y12: {
    Mathematics: [
      (diff = 'standard') => {
        const a = diff === 'simple' ? randInt(2, 4) : randInt(2, 6);
        const p = diff === 'simple' ? 2 : diff === 'extension' ? 4 : 3;
        const b = randInt(2, 7);
        const x0 = diff === 'simple' ? 1 : diff === 'extension' ? 2 : randInt(1, 3);
        const grad = a * p * Math.pow(x0, p - 1) - b;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Differentiation & Gradient at a Point',
          advice: 'Differentiate f(x) term by term using d/dx(axⁿ) = anxⁿ⁻¹, then substitute x.',
          prompt: `Find the gradient of f(x) = ${a}x^${p} − ${b}x + 5 at x = ${x0}:`,
          correct: grad,
          distractors: [a * Math.pow(x0, p) - b * x0 + 5, grad + b, grad - a],
          explanation: `f'(x) = ${a * p}x^${p - 1} − ${b}. At x = ${x0}: ${a * p}(${Math.pow(x0, p - 1)}) − ${b} = ${grad}.`,
        });
      },
      (diff = 'standard') => {
        const k = diff === 'simple' ? 2 : randInt(2, 5);
        const c = diff === 'extension' ? randInt(3, 9) : 0;
        const upper = diff === 'simple' ? 2 : 3;
        const ans = k * Math.pow(upper, 3) / 3 + c * upper;
        const coeff = k * 3; // Make 3k x² so integral is nice integer k x³!
        const cleanAns = k * Math.pow(upper, 3);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Definite Integrals',
          advice: 'Integrate axⁿ to axⁿ⁺¹ / (n + 1), then calculate F(upper) − F(lower).',
          prompt: `Evaluate the definite integral ∫₀^${upper} ${coeff}x² dx:`,
          correct: cleanAns,
          distractors: [coeff * Math.pow(upper, 2), k * Math.pow(upper, 2), cleanAns + coeff],
          explanation: `Antiderivative is ${k}x³. Evaluate [${k}(${upper})³ − 0] = ${cleanAns}.`,
        });
      },
      (diff = 'standard') => {
        const b = diff === 'simple' ? 2 : pick([2, 3, 5]);
        const p = diff === 'simple' ? randInt(2, 4) : diff === 'extension' ? -2 : randInt(2, 4);
        const val = p >= 0 ? Math.pow(b, p) : `1/${Math.pow(b, Math.abs(p))}`;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Logarithm Evaluation',
          advice: 'log_b(y) = x means the exact same thing as bˣ = y.',
          prompt: `Evaluate log_${b}(${val}):`,
          correct: p,
          distractors: [-p, p + 1, b],
          explanation: `Since ${b}^(${p}) = ${val}, log_${b}(${val}) = ${p}.`,
        });
      },
      (diff = 'standard') => {
        const a = 1;
        const b = diff === 'simple' ? 4 : randInt(3, 8);
        const c = diff === 'extension' ? randInt(10, 20) : diff === 'simple' ? 4 : randInt(1, 3);
        const disc = b * b - 4 * a * c;
        const nature =
          disc > 0 ? '2 distinct real roots' : disc === 0 ? '1 repeated real root' : 'No real roots';
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Quadratic Discriminant (Δ = b² − 4ac)',
          advice: 'Δ > 0 gives 2 real roots, Δ = 0 gives 1 repeated root, Δ < 0 gives no real roots.',
          prompt: `How many real roots does x² + ${b}x + ${c} = 0 have?`,
          correct: nature,
          distractors: [
            nature === '2 distinct real roots' ? '1 repeated real root' : '2 distinct real roots',
            nature === 'No real roots' ? '1 repeated real root' : 'No real roots',
            'Infinitely many roots',
          ],
          explanation: `Δ = ${b}² − 4(1)(${c}) = ${disc}, which means ${nature}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Stationary Points (f\'(x) = 0)',
          advice: 'Stationary points (local maxima or minima) occur where f\'(x) = 0.',
          prompt: 'Find the x-coordinate of the turning point of y = x² − 10x + 4:',
          correct: 'x = 5',
          distractors: ['x = −5', 'x = 10', 'x = 4'],
          explanation: 'dy/dx = 2x − 10 = 0 → 2x = 10 → x = 5.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Geometric Series Sum to Infinity',
          advice: 'For |r| < 1, S_∞ = a / (1 − r).',
          prompt: 'Find the sum to infinity of the geometric series 12 + 4 + 4/3 + ...',
          correct: '18',
          distractors: ['16', '24', '36'],
          explanation: 'a = 12 and r = ⅓. S_∞ = 12 / (1 − ⅓) = 12 / (⅔) = 18.',
        },
      ]),
    ],
    Statistics: [
      (diff = 'standard') => {
        const mean = diff === 'simple' ? 50 : randInt(60, 120);
        const sd = diff === 'simple' ? 5 : pick([4, 8, 10]);
        const z = diff === 'simple' ? 2 : diff === 'extension' ? -1.5 : pick([-1, 1.5, 2]);
        const x = mean + z * sd;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Normal Distribution z-Scores',
          advice: 'Use z = (x − μ) / σ to measure how many standard deviations a value lies from the mean.',
          prompt: `Scores follow N(${mean}, ${sd}²). Find the z-score for x = ${x}:`,
          correct: z,
          distractors: [-z, z + 1, roundTo(x / sd, 1)],
          explanation: `z = (${x} − ${mean}) / ${sd} = ${z * sd} / ${sd} = ${z}.`,
        });
      },
      (diff = 'standard') => {
        const e1 = randInt(1, 3);
        const p1 = diff === 'simple' ? 0.5 : 0.4;
        const e2 = randInt(4, 8);
        const p2 = roundTo(1 - p1, 1);
        const ev = roundTo(e1 * p1 + e2 * p2, 2);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Expected Value E(X)',
          advice: 'Expected value E(X) = Σ x · P(X = x).',
          prompt: `A discrete random variable X takes value ${e1} (prob ${p1}) and ${e2} (prob ${p2}). Find E(X):`,
          correct: ev,
          distractors: [roundTo((e1 + e2) / 2, 1), roundTo(ev + 1, 2), e2],
          explanation: `E(X) = (${e1} × ${p1}) + (${e2} × ${p2}) = ${roundTo(e1 * p1, 2)} + ${roundTo(e2 * p2, 2)} = ${ev}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Empirical Rule (68–95–99.7)',
          advice: 'In a Normal distribution, ~68% lies within ±1σ, ~95% within ±2σ, and ~99.7% within ±3σ.',
          prompt: 'Roughly what percentage of a Normal distribution lies within 1 standard deviation of the mean?',
          correct: '68%',
          distractors: ['50%', '95%', '99.7%'],
          explanation: 'By the Empirical Rule, ~68% of data lies in μ ± 1σ.',
        },
        {
          difficulty: 'standard',
          subtopic: 'Normal Symmetry Tails',
          advice: 'Normal curves are symmetric: P(X > μ + 2σ) ≈ (1 − 0.95) / 2 = 2.5%.',
          prompt: 'IQ scores have mean 100 and SD 15. Roughly what % of people score ABOVE 130 (μ + 2σ)?',
          correct: '2.5%',
          distractors: ['5%', '16%', '95%'],
          explanation: '95% lie in [70, 130], leaving 5% split equally across both tails → 2.5% above 130.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Scaling Variance Var(aX + b)',
          advice: 'Adding a constant b does not affect variance, while multiplying by a scales variance by a².',
          prompt: 'If Var(X) = 9, what is Var(2X + 5)?',
          correct: '36',
          distractors: ['18', '23', '41'],
          explanation: 'Var(aX + b) = a² · Var(X) = 2² × 9 = 4 × 9 = 36.',
        },
      ]),
    ],
  },

  y13: {
    Mathematics: [
      (diff = 'standard') => {
        const k = diff === 'simple' ? randInt(2, 4) : randInt(3, 8);
        const a = diff === 'extension' ? randInt(2, 5) : 1;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Differentiating Exponentials (Chain Rule)',
          advice: 'd/dx[a · e^(kx)] = a · k · e^(kx).',
          prompt: `Differentiate y = ${a === 1 ? '' : a}e^(${k}x) with respect to x:`,
          correct: `${a * k}e^(${k}x)`,
          distractors: [
            `${a === 1 ? '' : a}e^(${k}x)`,
            `${a * k}xe^(${k - 1}x)`,
            `(${a}/${k})e^(${k}x)`,
          ],
          explanation: `Multiply by the inner derivative ${k}: dy/dx = ${a * k}e^(${k}x).`,
        });
      },
      (diff = 'standard') => {
        const k = diff === 'simple' ? 2 : randInt(3, 7);
        const wantCos = diff === 'extension';
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Trigonometric Differentiation',
          advice: 'd/dx[sin(kx)] = k cos(kx), and d/dx[cos(kx)] = −k sin(kx).',
          prompt: wantCos ? `Differentiate y = cos(${k}x):` : `Differentiate y = sin(${k}x):`,
          correct: wantCos ? `−${k} sin(${k}x)` : `${k} cos(${k}x)`,
          distractors: wantCos
            ? [`${k} sin(${k}x)`, `−sin(${k}x)`, `${k} cos(${k}x)`]
            : [`cos(${k}x)`, `−${k} cos(${k}x)`, `${k} sin(${k}x)`],
          explanation: wantCos
            ? `Derivative of cos is −sin; chain rule multiplies by ${k} → −${k} sin(${k}x).`
            : `Derivative of sin is cos; chain rule multiplies by ${k} → ${k} cos(${k}x).`,
        });
      },
      (diff = 'standard') => {
        const a = diff === 'simple' ? 3 : randInt(2, 5);
        const b = diff === 'simple' ? 4 : diff === 'extension' ? 12 : 4;
        const c = a === 3 && b === 4 ? 5 : a === 5 && b === 12 ? 13 : a;
        const triplets = [[3, 4, 5], [6, 8, 10], [5, 12, 13]];
        const [re, im, mod] = diff === 'simple' ? [3, 4, 5] : pick(triplets);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Modulus of Complex Numbers',
          advice: '|a + bi| = √(a² + b²) — notice the imaginary unit i is NOT squared inside the modulus.',
          prompt: `Find the modulus |z| of the complex number z = ${re} + ${im}i:`,
          correct: mod,
          distractors: [re + im, mod * mod, Math.abs(re - im)],
          explanation: `|${re} + ${im}i| = √(${re}² + ${im}²) = √(${re * re + im * im}) = ${mod}.`,
        });
      },
      (diff = 'standard') => {
        const c1 = randInt(2, 4);
        const c2 = randInt(1, 3);
        const ans = c1 * c1 + c2 * c2;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Complex Conjugates',
          advice: 'For z = a + bi, z·z̄ = (a + bi)(a − bi) = a² + b² (since i² = −1).',
          prompt: `If z = ${c1} + ${c2}i and z̄ is its conjugate, evaluate z · z̄:`,
          correct: ans,
          distractors: [c1 * c1 - c2 * c2, `${ans}i`, c1 * 2],
          explanation: `(${c1} + ${c2}i)(${c1} − ${c2}i) = ${c1}² − (${c2}i)² = ${c1 * c1} + ${c2 * c2} = ${ans}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Integrating 1/x',
          advice: 'The antiderivative of 1/x is ln|x| + C (not x⁰/0).',
          prompt: 'Find ∫ (5/x) dx:',
          correct: '5 ln|x| + C',
          distractors: ['−5/x² + C', '5x + C', 'ln(5x) + C'],
          explanation: '∫ (1/x) dx = ln|x| + C, so ∫ (5/x) dx = 5 ln|x| + C.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Product Rule',
          advice: 'd/dx[u · v] = u\'v + uv\'.',
          prompt: 'Differentiate y = x · eˣ using the product rule:',
          correct: '(x + 1)eˣ',
          distractors: ['eˣ', 'xeˣ', '(x − 1)eˣ'],
          explanation: 'u = x (u\' = 1), v = eˣ (v\' = eˣ). y\' = 1·eˣ + x·eˣ = (x + 1)eˣ.',
        },
      ]),
    ],
    Statistics: [
      (diff = 'standard') => {
        const n = diff === 'simple' ? 20 : diff === 'extension' ? 80 : 40;
        const p = diff === 'simple' ? 0.5 : diff === 'extension' ? 0.25 : 0.3;
        const wantVar = diff === 'extension';
        const mean = roundTo(n * p, 2);
        const variance = roundTo(n * p * (1 - p), 2);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Binomial Mean & Variance',
          advice: 'For X ~ B(n, p): Mean E(X) = np and Variance Var(X) = np(1 − p).',
          prompt: wantVar
            ? `For X ~ B(${n}, ${p}), find the VARIANCE Var(X):`
            : `For X ~ B(${n}, ${p}), find the MEAN E(X):`,
          correct: wantVar ? variance : mean,
          distractors: wantVar ? [mean, roundTo(variance * 2, 2), n] : [variance, n, roundTo(mean + 4, 2)],
          explanation: wantVar
            ? `Var(X) = ${n} × ${p} × ${roundTo(1 - p, 2)} = ${variance}.`
            : `E(X) = ${n} × ${p} = ${mean}.`,
        });
      },
      (diff = 'standard') => {
        const sx = diff === 'simple' ? 3 : 6;
        const sy = diff === 'simple' ? 4 : 8;
        const sdSum = Math.sqrt(sx * sx + sy * sy);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Combining Independent Random Variables',
          advice: 'Variances ALWAYS ADD for independent X ± Y: SD(X − Y) = √(SD(X)² + SD(Y)²).',
          prompt: `Independent variables X and Y have SD(X) = ${sx} and SD(Y) = ${sy}. Find SD(X − Y):`,
          correct: sdSum,
          distractors: [Math.abs(sx - sy), sx + sy, sdSum * sdSum],
          explanation: `Variances add even when subtracting: √(${sx}² + ${sy}²) = √(${sx * sx + sy * sy}) = ${sdSum}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Poisson Distribution Properties',
          advice: 'For a Poisson distribution X ~ Po(λ), both the mean and the variance equal λ.',
          prompt: 'If X ~ Po(7), what is the variance Var(X)?',
          correct: '7',
          distractors: ['√7', '49', '3.5'],
          explanation: 'A defining property of Po(λ) is E(X) = Var(X) = λ = 7.',
        },
        {
          difficulty: 'standard',
          subtopic: 'Margin of Error Approximation',
          advice: 'For a poll of size n, approximate 95% margin of error is 1 / √n.',
          prompt: 'A random poll surveys 400 people. Approximately what is its 95% margin of error?',
          correct: '5%',
          distractors: ['2%', '10%', '0.25%'],
          explanation: '1 / √400 = 1 / 20 = 0.05 = 5%.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Confidence Interval Width',
          advice: 'Halving the margin of error requires multiplying the sample size by 2² = 4.',
          prompt: 'To cut a 95% confidence interval’s width in HALF, how many times larger must the sample size n be?',
          correct: '4 times larger',
          distractors: ['2 times larger', '√2 times larger', '8 times larger'],
          explanation: 'Since MOE ∝ 1/√n, reducing MOE by ½ requires √n to double, so n increases 2² = 4 times.',
        },
      ]),
    ],
  },
};
