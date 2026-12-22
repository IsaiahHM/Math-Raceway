/**
 * Expanded question generators & difficulty-tagged banks for
 * Australia — NSW Education Standards Authority (NESA) Years 7–10.
 */

import {
  randInt,
  pick,
  roundTo,
  gcd,
  makeQuestion,
  fromBank,
} from './question_helpers.js';

export const AU_EXTRA_POOLS = {
  'au-y7': {
    'Number & Percentages': [
      (diff = 'standard') => {
        const a = diff === 'simple' ? -randInt(3, 9) : -randInt(6, 18);
        const b = diff === 'simple' ? randInt(4, 10) : diff === 'extension' ? -randInt(5, 16) : randInt(5, 15);
        const ans = diff === 'extension' ? a - b : a + b;
        const prompt =
          diff === 'extension'
            ? `Evaluate: (${a}) − (${b})`
            : `Evaluate: (${a}) + (${b})`;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Directed Numbers & Integers (MA4-INT-C-01)',
          advice: 'Subtracting a negative is the same as adding a positive: a − (−b) = a + b.',
          prompt,
          correct: ans,
          distractors: [diff === 'extension' ? a + b : a - b, -ans, ans + 2],
          explanation:
            diff === 'extension'
              ? `(${a}) − (${b}) = ${a} + ${Math.abs(b)} = ${ans}.`
              : `Start at ${a} and move ${b} right → ${ans}.`,
        });
      },
      (diff = 'standard') => {
        const d1 = diff === 'simple' ? 2 : pick([3, 4, 5]);
        const d2 = d1 === 2 ? pick([3, 5]) : 2;
        const n1 = randInt(1, d1 - 1);
        const n2 = 1;
        const num = n1 * d2 + n2 * d1;
        const den = d1 * d2;
        const g = gcd(num, den);
        const sNum = num / g;
        const sDen = den / g;
        const fracStr = sDen === 1 ? `${sNum}` : `${sNum}/${sDen}`;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Adding Fractions (MA4-FRC-C-01)',
          advice: 'Find a common denominator before adding numerators (do not add denominators).',
          prompt: `Calculate ${n1}/${d1} + ${n2}/${d2} in simplest form:`,
          correct: fracStr,
          distractors: [`${n1 + n2}/${d1 + d2}`, `${sNum}/${sDen + 1}`, `${n1 + n2}/${den}`],
          explanation: `Common denominator ${den}: ${n1 * d2}/${den} + ${n2 * d1}/${den} = ${num}/${den} = ${fracStr}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Decimals to Percentages (MA4-FRC-C-01)',
          advice: 'Multiply a decimal by 100 (move the decimal point 2 places right) to write it as a percentage.',
          prompt: 'Write 0.35 as a percentage:',
          correct: '35%',
          distractors: ['3.5%', '0.35%', '65%'],
          explanation: '0.35 × 100 = 35%.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Order of Operations with Powers (MA4-INT-C-01)',
          advice: 'Compute exponents before multiplying or adding.',
          prompt: 'Evaluate: 5 + 3 × 2²',
          correct: '17',
          distractors: ['32', '22', '41'],
          explanation: '2² = 4, then 3 × 4 = 12, then 5 + 12 = 17.',
        },
      ]),
    ],
    'Ratios & Rates': [
      (diff = 'standard') => {
        const n = diff === 'simple' ? 3 : randInt(4, 8);
        const unitCost = diff === 'simple' ? pick([2, 3, 4]) : roundTo(randInt(25, 65) / 10, 1);
        const total = roundTo(n * unitCost, 2);
        const target = n + (diff === 'extension' ? 4 : 2);
        const ans = roundTo(target * unitCost, 2);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Unitary Method Pricing (MA4-RAT-C-01)',
          advice: 'Find the cost of 1 item first, then multiply by the requested quantity.',
          prompt: `If ${n} pens cost $${total}, how much do ${target} pens cost?`,
          correct: `$${ans}`,
          distractors: [`$${unitCost}`, `$${roundTo(ans + unitCost, 2)}`, `$${roundTo(total + target, 2)}`],
          explanation: `1 pen = $${total} ÷ ${n} = $${unitCost}. ${target} pens = ${target} × $${unitCost} = $${ans}.`,
        });
      },
      (diff = 'standard') => {
        const dist = diff === 'simple' ? 120 : randInt(15, 36) * 10;
        const hrs = diff === 'simple' ? 2 : diff === 'extension' ? 4 : 3;
        const rate = roundTo(dist / hrs, 1);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Average Speed Rates (MA4-RAT-C-01)',
          advice: 'Rate = Total Quantity ÷ Total Time.',
          prompt: `A train travels ${dist} km in ${hrs} hours. What is its speed in km/h?`,
          correct: `${rate} km/h`,
          distractors: [`${dist * hrs} km/h`, `${rate + 10} km/h`, `${roundTo(rate / 2, 1)} km/h`],
          explanation: `${dist} km ÷ ${hrs} h = ${rate} km/h.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Writing Equivalent Ratios (MA4-RAT-C-01)',
          advice: 'Multiply or divide both sides of a ratio by the exact same non-zero number.',
          prompt: 'Find the missing value in the equivalent ratio 2 : 5 = 8 : ___',
          correct: '20',
          distractors: ['10', '13', '16'],
          explanation: '2 × 4 = 8, so multiply 5 × 4 = 20.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Three-Part Ratio Division (MA4-RAT-C-01)',
          advice: 'Sum all 3 ratio parts first to find 1 share.',
          prompt: 'Share $90 in the ratio 2 : 3 : 4. What is the LARGEST share?',
          correct: '$40',
          distractors: ['$30', '$45', '$20'],
          explanation: 'Total parts = 2 + 3 + 4 = 9. 1 part = $90 ÷ 9 = $10. Largest share = 4 × $10 = $40.',
        },
      ]),
    ],
    'Algebra, Indices & Equations': [
      (diff = 'standard') => {
        const x = diff === 'simple' ? randInt(3, 9) : randInt(4, 14);
        const k = diff === 'simple' ? randInt(2, 4) : randInt(3, 8);
        const shift = diff === 'extension' ? randInt(4, 12) : randInt(1, 6);
        const rhs = k * x + shift;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Solving Two-Step Equations (MA4-EQU-C-01)',
          advice: 'Undo addition/subtraction first, then divide by the coefficient of x.',
          prompt: `Solve for x: ${k}x + ${shift} = ${rhs}`,
          correct: x,
          distractors: [x + 1, Math.max(1, x - 2), rhs - shift],
          explanation: `${k}x = ${rhs} − ${shift} = ${rhs - shift}, so x = ${rhs - shift} ÷ ${k} = ${x}.`,
        });
      },
      (diff = 'standard') => {
        const a = randInt(2, 5);
        const b = diff === 'simple' ? randInt(1, 5) : diff === 'extension' ? randInt(-6, -2) : randInt(2, 7);
        const mult = randInt(2, 5);
        const bText = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
        const expB = mult * b;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Expanding Single Brackets (MA4-ALG-C-01)',
          advice: 'Multiply the term outside the bracket by EVERY term inside.',
          prompt: `Expand: ${mult}(${a}x ${bText})`,
          correct: `${mult * a}x ${expB >= 0 ? `+ ${expB}` : `− ${Math.abs(expB)}`}`,
          distractors: [
            `${mult * a}x ${bText}`,
            `${mult + a}x ${expB >= 0 ? `+ ${expB}` : `− ${Math.abs(expB)}`}`,
            `${mult * a}x ${expB >= 0 ? `− ${expB}` : `+ ${Math.abs(expB)}`}`,
          ],
          explanation: `${mult} × ${a}x = ${mult * a}x, and ${mult} × (${b}) = ${expB}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Algebraic Notation (MA4-ALG-C-01)',
          advice: 'In algebra, multiplication signs are omitted and numbers come before letters.',
          prompt: 'How do you write "5 more than twice n" in algebra?',
          correct: '2n + 5',
          distractors: ['5n + 2', '2(n + 5)', 'n² + 5'],
          explanation: 'Twice n is 2n, and 5 more gives 2n + 5.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Index Form Simplification (MA4-IND-C-01)',
          advice: 'Multiply coefficients normally and add indices on identical bases.',
          prompt: 'Simplify 3x² × 4x⁵:',
          correct: '12x⁷',
          distractors: ['7x⁷', '12x¹⁰', '7x¹⁰'],
          explanation: '3 × 4 = 12 and x² × x⁵ = x^(2+5) = x⁷ → 12x⁷.',
        },
      ]),
    ],
    'Length, Area & Volume': [
      (diff = 'standard') => {
        const l = diff === 'simple' ? randInt(3, 6) : randInt(5, 11);
        const w = diff === 'simple' ? randInt(2, 5) : randInt(3, 8);
        const h = diff === 'simple' ? 2 : diff === 'extension' ? randInt(4, 9) : randInt(3, 6);
        const vol = l * w * h;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Volume of Rectangular Prisms (MA4-VOL-C-01)',
          advice: 'Volume of a rectangular prism = length × width × height (units cubed).',
          prompt: `Find the volume of a rectangular prism measuring ${l} cm × ${w} cm × ${h} cm:`,
          correct: `${vol} cm³`,
          distractors: [`${l * w} cm³`, `${2 * (l + w + h)} cm³`, `${vol + l * w} cm³`],
          explanation: `V = ${l} × ${w} × ${h} = ${vol} cm³.`,
        });
      },
      (diff = 'standard') => {
        const b = diff === 'simple' ? randInt(4, 9) : randInt(6, 15);
        const h = diff === 'simple' ? randInt(3, 6) : randInt(5, 12);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Area of Parallelograms (MA4-ARE-C-01)',
          advice: 'Area of a parallelogram = base × perpendicular height (NOT slanted side).',
          prompt: `A parallelogram has base ${b} m and perpendicular height ${h} m. What is its area?`,
          correct: `${b * h} m²`,
          distractors: [`${(b * h) / 2} m²`, `${2 * (b + h)} m²`, `${b * h + b} m²`],
          explanation: `Area = ${b} × ${h} = ${b * h} m².`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Metric Length Conversions (MA4-LEN-C-01)',
          advice: '1 m = 100 cm and 1 cm = 10 mm.',
          prompt: 'Convert 4.5 m into centimetres:',
          correct: '450 cm',
          distractors: ['45 cm', '4,500 cm', '0.45 cm'],
          explanation: '4.5 × 100 = 450 cm.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Area & Perimeter Link (MA4-ARE-C-01)',
          advice: 'Side length of a square = √Area; perimeter = 4 × side.',
          prompt: 'A square has an area of 64 cm². What is its perimeter?',
          correct: '32 cm',
          distractors: ['16 cm', '64 cm', '24 cm'],
          explanation: 'Side length = √64 = 8 cm, so Perimeter = 4 × 8 = 32 cm.',
        },
      ]),
    ],
    'Pythagoras & Geometry': [
      (diff = 'standard') => {
        const a = diff === 'simple' ? pick([35, 45, 50, 60]) : randInt(25, 80);
        const ans = 90 - a;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Complementary & Supplementary Angles (MA4-ANG-C-01)',
          advice: 'Complementary angles sum to 90°; supplementary angles sum to 180°.',
          prompt: `Two angles are COMPLEMENTARY. If one is ${a}°, what is the other?`,
          correct: `${ans}°`,
          distractors: [`${180 - a}°`, `${a}°`, `${ans + 10}°`],
          explanation: `90° − ${a}° = ${ans}°.`,
        });
      },
      (diff = 'standard') => {
        const x = diff === 'simple' ? randInt(40, 75) : randInt(35, 82);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Parallel Lines & Transversals (MA4-ANG-C-01)',
          advice: 'Corresponding angles sit in matching corners at parallel intersections and are equal.',
          prompt: `A transversal crosses two parallel lines making a corresponding angle of ${x}°. What is the matching co-interior angle?`,
          correct: `${180 - x}°`,
          distractors: [`${x}°`, `${90 - Math.min(x, 85)}°`, `${360 - x}°`],
          explanation: `Co-interior angles between parallel lines are supplementary: 180° − ${x}° = ${180 - x}°.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Triangle Types (MA4-GEO-C-01)',
          advice: 'Equilateral = 3 equal sides/angles (60°); Isosceles = 2 equal sides/angles; Scalene = all different.',
          prompt: 'Each interior angle of an equilateral triangle is:',
          correct: '60°',
          distractors: ['45°', '90°', '120°'],
          explanation: '180° ÷ 3 equal angles = 60°.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Isosceles Triangle Angles (MA4-ANG-C-01)',
          advice: 'Base angles opposite equal sides are equal: (180° − apex) ÷ 2.',
          prompt: 'An isosceles triangle has a top apex angle of 48°. Find each base angle:',
          correct: '66°',
          distractors: ['48°', '132°', '72°'],
          explanation: '(180° − 48°) ÷ 2 = 132° ÷ 2 = 66°.',
        },
      ]),
    ],
    'Data & Probability': [
      (diff = 'standard') => {
        const base = diff === 'simple' ? randInt(2, 8) : randInt(10, 20);
        const vals = [base - 2, base, base + 1, base + 5];
        const sum = vals.reduce((s, v) => s + v, 0);
        const mean = roundTo(sum / 4, 2);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Mean, Median & Range (MA4-DAT-C-01)',
          advice: 'Mean = sum of all values ÷ number of values.',
          prompt: `Calculate the MEAN of: ${vals.join(', ')}`,
          correct: mean,
          distractors: [base + 1, vals[3] - vals[0], roundTo(mean + 2, 2)],
          explanation: `Sum = ${sum}. Mean = ${sum} ÷ 4 = ${mean}.`,
        });
      },
      (diff = 'standard') => {
        const letters = diff === 'simple' ? 'MATHS' : 'SYLLABUS';
        const target = letters === 'MATHS' ? 'M' : 'L';
        const fav = letters.split('').filter((ch) => ch === target).length;
        const tot = letters.length;
        const g = gcd(fav, tot);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Sample Space Probability (MA4-PRO-C-01)',
          advice: 'Count every repeated letter in the word separately when calculating letter probability.',
          prompt: `A letter is chosen at random from "${letters}". What is P(${target})?`,
          correct: `${fav / g}/${tot / g}`,
          distractors: [`1/${tot + 1}`, `${(tot - fav) / gcd(tot - fav, tot)}/${tot / gcd(tot - fav, tot)}`, `${fav}/${tot - fav}`],
          explanation: `"${letters}" has ${tot} letters with ${fav} '${target}'(s) → ${fav}/${tot} = ${fav / g}/${tot / g}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Probability Scale (MA4-PRO-C-01)',
          advice: 'An even chance sits halfway at 0.5 or 50%.',
          prompt: 'Which probability value describes an "even chance"?',
          correct: '0.5',
          distractors: ['0.25', '1.0', '0.1'],
          explanation: 'An equally likely 50/50 event has probability 0.5.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Complement Percentage (MA4-PRO-C-01)',
          advice: 'Event + complement always add to 100% (or 1).',
          prompt: 'If the chance of catching the bus is 78%, what is the probability of MISSING the bus?',
          correct: '0.22',
          distractors: ['0.78', '0.32', '2.2'],
          explanation: '100% − 78% = 22% = 0.22.',
        },
      ]),
    ],
  },

  'au-y8': {
    'Number & Percentages': [
      (diff = 'standard') => {
        const orig = diff === 'simple' ? pick([50, 80, 100]) : randInt(6, 20) * 10;
        const pct = diff === 'simple' ? pick([10, 20, 50]) : diff === 'extension' ? pick([15, 35]) : pick([20, 25, 30]);
        const isInc = diff !== 'simple';
        const ans = roundTo(orig * (isInc ? 1 + pct / 100 : 1 - pct / 100), 2);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Percentage Increase & Decrease (MA4-FRC-C-01)',
          advice: 'Increase by p%: multiply by (1 + p/100). Decrease by p%: multiply by (1 − p/100).',
          prompt: `${isInc ? 'Increase' : 'Decrease'} $${orig} by ${pct}%:`,
          correct: `$${ans}`,
          distractors: [
            `$${roundTo(orig * (pct / 100), 2)}`,
            `$${roundTo(orig * (isInc ? 1 - pct / 100 : 1 + pct / 100), 2)}`,
            `$${orig + (isInc ? pct : -pct)}`,
          ],
          explanation: `$${orig} × ${isInc ? (1 + pct / 100).toFixed(2) : (1 - pct / 100).toFixed(2)} = $${ans}.`,
        });
      },
      (diff = 'standard') => {
        const a = randInt(-9, -2);
        const b = diff === 'simple' ? randInt(2, 6) : -randInt(2, 7);
        const ans = a * b;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Integer Multiplication & Division (MA4-INT-C-01)',
          advice: 'Same signs (+ × + or − × −) give positive; opposite signs give negative.',
          prompt: `Evaluate: (${a}) × (${b})`,
          correct: ans,
          distractors: [-ans, a + b, ans + 2],
          explanation: `(${a}) × (${b}) = ${ans}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Terminating vs Recurring (MA4-FRC-C-01)',
          advice: 'Fractions over 2, 4, 5, 8, 10, 20 terminate; 3, 6, 7, 9, 11 usually recur.',
          prompt: 'Which decimal is equivalent to 2/3?',
          correct: '0.666... (0.6̇)',
          distractors: ['0.6', '0.67', '0.23'],
          explanation: '2 ÷ 3 = 0.6666... recurring.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Reverse Percentage (Unitary) (MA4-FRC-C-01)',
          advice: 'If a sale takes 20% off, the sale price equals 80% of the original price.',
          prompt: 'After a 20% discount, a hoodie costs $48. What was the ORIGINAL price?',
          correct: '$60',
          distractors: ['$57.60', '$58', '$68'],
          explanation: '80% = $48 → 1% = $0.60 → 100% = $60.',
        },
      ]),
    ],
    'Ratios & Rates': [
      (diff = 'standard') => {
        const scale = diff === 'simple' ? 10000 : diff === 'extension' ? 50000 : 25000;
        const mapCm = diff === 'simple' ? randInt(2, 6) : randInt(3, 8);
        const realKm = roundTo((mapCm * scale) / 100000, 2);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Map Scales (MA4-RAT-C-01)',
          advice: 'Convert cm to m (÷100) then m to km (÷1,000), i.e., ÷100,000 overall.',
          prompt: `On a 1 : ${scale.toLocaleString()} map, two towns are ${mapCm} cm apart. What is the real distance in km?`,
          correct: `${realKm} km`,
          distractors: [`${roundTo(realKm * 10, 2)} km`, `${roundTo(realKm / 10, 3)} km`, `${mapCm * 2} km`],
          explanation: `${mapCm} × ${scale.toLocaleString()} = ${(mapCm * scale).toLocaleString()} cm = ${realKm} km.`,
        });
      },
      (diff = 'standard') => {
        const liters = diff === 'simple' ? 40 : randInt(30, 60);
        const dist = diff === 'simple' ? 400 : liters * randInt(8, 14);
        const rate = roundTo((liters / dist) * 100, 1);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Fuel Consumption Rates (MA4-RAT-C-01)',
          advice: 'L/100 km = (Litres used ÷ km driven) × 100.',
          prompt: `A car uses ${liters} L of fuel to drive ${dist} km. What is its consumption in L / 100 km?`,
          correct: `${rate} L/100 km`,
          distractors: [`${roundTo(dist / liters, 1)} L/100 km`, `${roundTo(rate * 2, 1)} L/100 km`, `${roundTo(rate / 2, 2)} L/100 km`],
          explanation: `(${liters} ÷ ${dist}) × 100 = ${rate} L/100 km.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Simplifying Mixed-Unit Ratios (MA4-RAT-C-01)',
          advice: 'Always convert both parts to the SAME unit before simplifying a ratio.',
          prompt: 'Simplify the ratio 40 cm : 2 m:',
          correct: '1 : 5',
          distractors: ['20 : 1', '4 : 2', '2 : 10'],
          explanation: '2 m = 200 cm. 40 : 200 simplifies (÷40) to 1 : 5.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Combined Work / Speed Ratio (MA4-RAT-C-01)',
          advice: 'Convert all units consistently before comparing rates.',
          prompt: 'Which speed is FASTEST?',
          correct: '15 m/s',
          distractors: ['45 km/h', '50 km/h', '800 m/min'],
          explanation: '15 m/s × 3.6 = 54 km/h, which beats 45 km/h, 50 km/h, and 48 km/h (800 m/min).',
        },
      ]),
    ],
    'Algebra, Indices & Equations': [
      (diff = 'standard') => {
        const a = randInt(2, 5);
        const p1 = diff === 'simple' ? randInt(4, 7) : randInt(5, 9);
        const p2 = randInt(1, 3);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Index Laws Division (MA4-IND-C-01)',
          advice: 'When dividing powers of the same base, subtract the exponents: xᵃ ÷ xᵇ = xᵃ⁻ᵇ.',
          prompt: `Simplify (${a * 4}x^${p1}) ÷ (${a}x^${p2}):`,
          correct: `4x^${p1 - p2}`,
          distractors: [`4x^${p1 + p2}`, `${a * 4 - a}x^${p1 - p2}`, `4x^${Math.round(p1 / p2)}`],
          explanation: `${a * 4} ÷ ${a} = 4, and x^${p1} ÷ x^${p2} = x^(${p1}−${p2}) = x^${p1 - p2}.`,
        });
      },
      (diff = 'standard') => {
        const m = diff === 'simple' ? 2 : diff === 'extension' ? 4 : 3;
        const p = randInt(2, 5);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Power of a Power Law (MA4-IND-C-01)',
          advice: 'For (aⁿ)ᵐ, multiply the powers AND apply the outer power to any number inside brackets.',
          prompt: `Simplify (${m}x^${p})²:`,
          correct: `${m * m}x^${p * 2}`,
          distractors: [`${m}x^${p * 2}`, `${m * 2}x^${p * 2}`, `${m * m}x^${p + 2}`],
          explanation: `Square ${m} to get ${m * m}, and multiply powers ${p} × 2 = ${p * 2} → ${m * m}x^${p * 2}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Zero Index Law (MA4-IND-C-01)',
          advice: 'Any non-zero base raised to the power of 0 equals 1.',
          prompt: 'Evaluate 7 × 5⁰:',
          correct: '7',
          distractors: ['0', '35', '1'],
          explanation: '5⁰ = 1, so 7 × 1 = 7.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Equations with Fractions (MA4-EQU-C-01)',
          advice: 'Multiply both sides by the denominator first to clear fractions cleanly.',
          prompt: 'Solve for x: (2x + 4) / 3 = 6',
          correct: 'x = 7',
          distractors: ['x = 5', 'x = 11', 'x = 9'],
          explanation: 'Multiply by 3: 2x + 4 = 18 → 2x = 14 → x = 7.',
        },
      ]),
    ],
    'Length, Area & Volume': [
      (diff = 'standard') => {
        const d = diff === 'simple' ? randInt(4, 10) * 2 : randInt(3, 9) * 2;
        const r = d / 2;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Circles from Diameter (MA4-LEN-C-01 / MA4-ARE-C-01)',
          advice: 'Halve the diameter FIRST to get radius r = d ÷ 2 before using A = πr².',
          prompt: `A circle has DIAMETER ${d} cm. Find its exact AREA (in terms of π):`,
          correct: `${r * r}π cm²`,
          distractors: [`${d * d}π cm²`, `${d}π cm²`, `${2 * r}π cm²`],
          explanation: `Radius r = ${d} ÷ 2 = ${r} cm. Area = πr² = π(${r}²) = ${r * r}π cm².`,
        });
      },
      (diff = 'standard') => {
        const r = diff === 'simple' ? randInt(2, 4) : randInt(3, 6);
        const h = diff === 'simple' ? randInt(4, 7) : randInt(5, 11);
        const vol = r * r * h;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Volume of Cylinders (MA4-VOL-C-01)',
          advice: 'Cylinder volume V = πr²h.',
          prompt: `Find the exact volume of a cylinder with radius ${r} cm and height ${h} cm (in terms of π):`,
          correct: `${vol}π cm³`,
          distractors: [`${(r + 1) * r * h}π cm³`, `${r * h}π cm³`, `${2 * vol}π cm³`],
          explanation: `V = π × ${r}² × ${h} = ${vol}π cm³.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Area of Kites & Rhombuses (MA4-ARE-C-01)',
          advice: 'Area of a kite or rhombus = ½ × diagonal₁ × diagonal₂.',
          prompt: 'A rhombus has diagonals of length 10 cm and 6 cm. What is its area?',
          correct: '30 cm²',
          distractors: ['60 cm²', '16 cm²', '32 cm²'],
          explanation: 'A = ½ × 10 × 6 = 30 cm².',
        },
        {
          difficulty: 'extension',
          subtopic: 'Area Unit Conversion (MA4-ARE-C-01)',
          advice: 'To convert m² to cm², multiply by 100² = 10,000.',
          prompt: 'Convert 2.5 m² into cm²:',
          correct: '25,000 cm²',
          distractors: ['250 cm²', '2,500 cm²', '250,000 cm²'],
          explanation: '1 m² = 100 cm × 100 cm = 10,000 cm². So 2.5 × 10,000 = 25,000 cm².',
        },
      ]),
    ],
    'Pythagoras & Geometry': [
      (diff = 'standard') => {
        const triads = diff === 'simple' ? [[3, 4, 5], [6, 8, 10]] : diff === 'extension' ? [[7, 24, 25], [8, 15, 17]] : [[5, 12, 13], [9, 12, 15]];
        const [a, b, c] = pick(triads);
        return makeQuestion({
          difficulty: diff,
          subtopic: "Pythagoras' Theorem (MA4-PYT-C-01)",
          advice: 'For shorter leg b, subtract squares: b = √(c² − a²).',
          prompt: `A right-angled triangle has hypotenuse ${c} cm and one side ${a} cm. Find the missing shorter side:`,
          correct: `${b} cm`,
          distractors: [`${c - a} cm`, `${a + c} cm`, `${b + 2} cm`],
          explanation: `√(${c}² − ${a}²) = √(${c * c - a * a}) = ${b} cm.`,
        });
      },
      (diff = 'standard') => {
        const ext = diff === 'simple' ? 110 : randInt(100, 145);
        const a = randInt(40, 75);
        const b = ext - a;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Exterior Angle of a Triangle (MA4-GEO-C-01)',
          advice: 'The exterior angle of a triangle equals the SUM of the two opposite interior angles.',
          prompt: `An exterior angle of a triangle is ${ext}°. One opposite interior angle is ${a}°. Find the other opposite interior angle:`,
          correct: `${b}°`,
          distractors: [`${180 - ext}°`, `${ext + a}°`, `${b + 12}°`],
          explanation: `Opposite interior angles add to ${ext}°: ${ext}° − ${a}° = ${b}°.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Congruence Tests (MA4-GEO-C-01)',
          advice: 'Valid triangle congruence tests are SSS, SAS, AAS/ASA, and RHS (NOT AAA).',
          prompt: 'Which combination does NOT prove two triangles are congruent?',
          correct: 'AAA (three equal angles)',
          distractors: ['SSS (three equal sides)', 'SAS (included angle)', 'RHS (right-angle, hypotenuse, side)'],
          explanation: 'AAA proves triangles are SIMILAR (same shape), not congruent (same size).',
        },
        {
          difficulty: 'extension',
          subtopic: 'Quadrilateral Angle Sum (MA4-GEO-C-01)',
          advice: 'Interior angles of every quadrilateral add up to 360°.',
          prompt: 'A quadrilateral has angles 2x°, 3x°, 3x°, and 4x°. Find x:',
          correct: '30',
          distractors: ['15', '45', '36'],
          explanation: '2x + 3x + 3x + 4x = 12x = 360 → x = 30.',
        },
      ]),
    ],
    'Data & Probability': [
      (diff = 'standard') => {
        const likeBoth = diff === 'simple' ? 6 : randInt(5, 12);
        const onlyA = randInt(7, 14);
        const onlyB = randInt(5, 12);
        const neither = randInt(3, 8);
        const total = likeBoth + onlyA + onlyB + neither;
        const g = gcd(likeBoth, total);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Venn Diagrams & Two-Way Tables (MA4-PRO-C-01)',
          advice: 'Add all four disjoint regions to verify the total number of people.',
          prompt: `In a class of ${total}, ${onlyA} like only Rugby, ${onlyB} like only Netball, ${likeBoth} like both, and ${neither} like neither. Find P(likes BOTH):`,
          correct: `${likeBoth / g}/${total / g}`,
          distractors: [`${(likeBoth + onlyA) / gcd(likeBoth + onlyA, total)}/${total / gcd(likeBoth + onlyA, total)}`, `${neither}/${total}`, `1/${likeBoth}`],
          explanation: `${likeBoth} out of ${total} like both → ${likeBoth}/${total} = ${likeBoth / g}/${total / g}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Census vs Sample (MA4-DAT-C-01)',
          advice: 'A census surveys every member of a population; a sample surveys a subset.',
          prompt: 'Collecting data from EVERY student in a school is an example of a:',
          correct: 'Census',
          distractors: ['Random sample', 'Stratified sample', 'Convenience sample'],
          explanation: 'Surveying the entire target population is a census.',
        },
        {
          difficulty: 'standard',
          subtopic: 'Discrete vs Continuous Data (MA4-DAT-C-01)',
          advice: 'Discrete data comes from counting whole numbers; continuous data comes from measuring.',
          prompt: 'Which variable produces CONTINUOUS numerical data?',
          correct: 'Time taken to run 100 metres',
          distractors: ['Number of pets at home', 'Shoe size', 'Favourite colour'],
          explanation: 'Time is measured on a continuous scale and can take any decimal value.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Outliers & Skewed Data (MA4-DAT-C-01)',
          advice: 'Median and IQR are resistant to outliers, unlike mean and range.',
          prompt: 'Which measure of SPREAD is least distorted by an extreme outlier?',
          correct: 'Interquartile Range (IQR)',
          distractors: ['Range', 'Mean', 'Maximum value'],
          explanation: 'IQR focuses on the middle 50% (Q3 − Q1), ignoring extreme outliers.',
        },
      ]),
    ],
  },

  'au-y9': {
    'Financial Maths & Magnitude': [
      (diff = 'standard') => {
        const hrs = diff === 'simple' ? 10 : randInt(12, 24);
        const rate = diff === 'simple' ? 20 : randInt(22, 34);
        const otHrs = diff === 'extension' ? 4 : 2;
        const mult = diff === 'extension' ? 2 : 1.5;
        const pay = hrs * rate + otHrs * rate * mult;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Wages & Overtime Pay (MA5-FIN-C-01)',
          advice: 'Multiply overtime hours by the overtime multiplier (1.5 for time-and-a-half, 2 for double time).',
          prompt: `Sam earns $${rate}/h for ${hrs} normal hours plus ${otHrs} hours at ${mult === 1.5 ? 'time-and-a-half (1.5×)' : 'double time (2×)'}. What is Sam’s total pay?`,
          correct: `$${pay}`,
          distractors: [`$${(hrs + otHrs) * rate}`, `$${hrs * rate}`, `$${pay + rate}`],
          explanation: `Normal = $${hrs * rate}; Overtime = ${otHrs} × ${rate} × ${mult} = $${otHrs * rate * mult}. Total = $${pay}.`,
        });
      },
      (diff = 'standard') => {
        const sales = diff === 'simple' ? 2000 : randInt(3, 8) * 1000;
        const comm = diff === 'simple' ? 5 : pick([4, 6, 8]);
        const retainer = diff === 'extension' ? 400 : 0;
        const earn = (sales * comm) / 100 + retainer;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Commission & Retainer (MA5-FIN-C-01)',
          advice: 'Total earnings = Retainer (fixed pay) + (Commission % × Total Sales).',
          prompt:
            retainer > 0
              ? `A salesperson earns a $${retainer} retainer plus ${comm}% commission on $${sales.toLocaleString()} sales. Total pay?`
              : `Calculate ${comm}% commission earned on $${sales.toLocaleString()} of sales:`,
          correct: `$${earn}`,
          distractors: [`$${earn + 100}`, `$${(sales * (comm + 2)) / 100}`, `$${roundTo(sales / comm, 2)}`],
          explanation:
            retainer > 0
              ? `$${retainer} + ${comm}% of $${sales} = $${retainer} + $${(sales * comm) / 100} = $${earn}.`
              : `${comm}% of $${sales} = $${earn}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Simple Interest Formula (MA5-FIN-C-01)',
          advice: 'I = P × r × n, where r is annual rate as a decimal and n is years.',
          prompt: 'Find the simple interest earned on $2,000 at 5% p.a. for 3 years:',
          correct: '$300',
          distractors: ['$100', '$2,300', '$600'],
          explanation: 'I = 2,000 × 0.05 × 3 = $300.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Scientific Notation Small Numbers (MA5-MAG-C-01)',
          advice: 'Numbers between 0 and 1 have negative powers of 10 in scientific notation.',
          prompt: 'Write 0.00048 in scientific notation:',
          correct: '4.8 × 10⁻⁴',
          distractors: ['4.8 × 10⁴', '48 × 10⁻⁵', '4.8 × 10⁻³'],
          explanation: 'Move the decimal point 4 places right to get 4.8 → 4.8 × 10⁻⁴.',
        },
      ]),
    ],
    'Algebra, Indices & Equations': [
      (diff = 'standard') => {
        const p = randInt(2, 5);
        const neg = diff === 'extension' ? -p : p;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Negative Indices (MA5-IND-C-01)',
          advice: 'a⁻ⁿ = 1 / aⁿ — negative powers represent reciprocals, NOT negative numbers.',
          prompt: `Write ${diff === 'extension' ? '3' : '1'} × x^(${neg < 0 ? neg : -neg}) without negative indices:`,
          correct: diff === 'extension' ? `3 / x^${p}` : `1 / x^${p}`,
          distractors: [`−x^${p}`, `x^${p}`, diff === 'extension' ? `1 / (3x^${p})` : `−1 / x^${p}`],
          explanation: `A negative index flips the base to the denominator: x^(−${p}) = 1 / x^${p}.`,
        });
      },
      (diff = 'standard') => {
        const a = randInt(2, 5);
        const b = diff === 'simple' ? randInt(1, 4) : randInt(2, 6);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Expanding Binomial Products (MA5-ALG-C-01)',
          advice: 'Remember the middle term of (x + a)(x + b) is (a + b)x, not 0!',
          prompt: `Expand (x + ${a})(x + ${b}):`,
          correct: `x² + ${a + b}x + ${a * b}`,
          distractors: [`x² + ${a * b}`, `x² + ${a * b}x + ${a + b}`, `x² − ${a + b}x + ${a * b}`],
          explanation: `x² + (${a} + ${b})x + (${a}×${b}) = x² + ${a + b}x + ${a * b}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Distributive Law Expansion (MA5-ALG-C-01)',
          advice: 'Watch negative signs when multiplying a negative term across brackets.',
          prompt: 'Expand and simplify: −3(2x − 5)',
          correct: '−6x + 15',
          distractors: ['−6x − 15', '−6x − 5', '6x − 15'],
          explanation: '−3 × 2x = −6x, and −3 × (−5) = +15 → −6x + 15.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Perfect Square Expansion (MA5-ALG-C-01)',
          advice: '(a − b)² = a² − 2ab + b² (never drop the −2ab middle term!).',
          prompt: 'Expand (2x − 3)²:',
          correct: '4x² − 12x + 9',
          distractors: ['4x² + 9', '4x² − 9', '4x² − 6x + 9'],
          explanation: '(2x)² − 2(2x)(3) + 3² = 4x² − 12x + 9.',
        },
      ]),
    ],
    'Linear & Non-Linear Relationships': [
      (diff = 'standard') => {
        const x1 = randInt(1, 4);
        const y1 = randInt(2, 6);
        const x2 = x1 + (diff === 'simple' ? 2 : randInt(2, 6));
        const y2 = y1 + (diff === 'extension' ? -randInt(2, 6) * 2 : randInt(2, 6) * 2);
        const mx = roundTo((x1 + x2) / 2, 1);
        const my = roundTo((y1 + y2) / 2, 1);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Midpoint of an Interval (MA5-LIN-C-01)',
          advice: 'Midpoint M = ((x₁ + x₂)/2, (y₁ + y₂)/2) — average the x values and average the y values.',
          prompt: `Find the midpoint between A(${x1}, ${y1}) and B(${x2}, ${y2}):`,
          correct: `(${mx}, ${my})`,
          distractors: [`(${x2 - x1}, ${y2 - y1})`, `(${my}, ${mx})`, `(${mx + 1}, ${my})`],
          explanation: `M = ((${x1}+${x2})/2, (${y1}+${y2})/2) = (${mx}, ${my}).`,
        });
      },
      (diff = 'standard') => {
        const triads = [[3, 4, 5], [6, 8, 10], [5, 12, 13]];
        const [dx, dy, dist] = diff === 'simple' ? [3, 4, 5] : pick(triads);
        const x1 = randInt(1, 4);
        const y1 = randInt(1, 4);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Distance Between Two Points (MA5-LIN-C-01)',
          advice: 'Distance formula uses Pythagoras: d = √((x₂ − x₁)² + (y₂ − y₁)²).',
          prompt: `Find the distance between (${x1}, ${y1}) and (${x1 + dx}, ${y1 + dy}):`,
          correct: dist,
          distractors: [dx + dy, dist * dist, Math.abs(dy - dx) || 2],
          explanation: `√(${dx}² + ${dy}²) = √(${dx * dx + dy * dy}) = ${dist}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Identifying Linear Equations (MA5-LIN-C-01)',
          advice: 'Linear graphs have variables only to power 1 (no x², 1/x, or xy).',
          prompt: 'Which equation produces a STRAIGHT LINE graph?',
          correct: 'y = 3x − 7',
          distractors: ['y = x² − 7', 'y = 7 / x', 'y = 2ˣ'],
          explanation: 'y = 3x − 7 fits y = mx + c, which is always linear.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Parallel Lines (MA5-LIN-C-02)',
          advice: 'Parallel lines always share the exact same gradient m.',
          prompt: 'Which line is parallel to 2y − 6x = 8?',
          correct: 'y = 3x − 5',
          distractors: ['y = −3x + 4', 'y = 6x + 8', 'y = −⅓x + 2'],
          explanation: 'Rearranging 2y − 6x = 8 gives y = 3x + 4 (gradient = 3), so y = 3x − 5 is parallel.',
        },
      ]),
    ],
    Trigonometry: [
      (diff = 'standard') => {
        const adj = diff === 'simple' ? 10 : randInt(6, 15);
        // tan(45°) = 1 so opp = adj! Or cos(60°) = 0.5!
        const use60 = diff !== 'simple';
        const hyp = adj * 2;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Exact Trig Side Lengths (MA5-TRG-C-01)',
          advice: 'Use cos θ = Adjacent ÷ Hypotenuse (and remember cos 60° = 0.5).',
          prompt: use60
            ? `In a right triangle, the hypotenuse is ${hyp} cm and angle θ = 60°. Find the ADJACENT side:`
            : `In a right triangle, the adjacent side is ${adj} cm and angle θ = 45°. Find the OPPOSITE side:`,
          correct: `${adj} cm`,
          distractors: [use60 ? `${hyp} cm` : `${adj * 2} cm`, `${adj + 4} cm`, `${Math.round(adj / 2)} cm`],
          explanation: use60
            ? `Adjacent = ${hyp} × cos(60°) = ${hyp} × 0.5 = ${adj} cm.`
            : `Opposite = ${adj} × tan(45°) = ${adj} × 1 = ${adj} cm.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Naming Triangle Sides (MA5-TRG-C-01)',
          advice: 'The hypotenuse is always opposite the 90° right angle; Opposite is across from θ.',
          prompt: 'In any right-angled triangle, the longest side opposite the 90° angle is called the:',
          correct: 'Hypotenuse',
          distractors: ['Adjacent', 'Opposite', 'Tangent'],
          explanation: 'The side opposite the right angle is always the hypotenuse.',
        },
        {
          difficulty: 'standard',
          subtopic: 'Angles of Elevation & Depression (MA5-TRG-C-01)',
          advice: 'By alternate angles between horizontal sightlines, angle of elevation equals angle of depression.',
          prompt: 'From a cliff top, the angle of depression to a boat is 34°. What is the boat’s angle of elevation to the cliff top?',
          correct: '34°',
          distractors: ['56°', '146°', '68°'],
          explanation: 'Horizontal lines are parallel, so alternate interior angles make both angles equal (34°).',
        },
        {
          difficulty: 'extension',
          subtopic: 'Inverse Trig Ratios (MA5-TRG-C-01)',
          advice: 'Use sin⁻¹(O/H), cos⁻¹(A/H), or tan⁻¹(O/A) to find an unknown angle.',
          prompt: 'In a right triangle, Opposite = 5 cm and Hypotenuse = 10 cm. Find angle θ:',
          correct: '30°',
          distractors: ['60°', '45°', '50°'],
          explanation: 'sin θ = 5/10 = 0.5 → θ = sin⁻¹(0.5) = 30°.',
        },
      ]),
    ],
    'Area, Surface Area & Volume': [
      (diff = 'standard') => {
        const s = diff === 'simple' ? randInt(3, 7) : randInt(5, 11);
        const sa = 6 * s * s;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Surface Area of Cubes (MA5-ARE-C-01)',
          advice: 'A cube has 6 congruent square faces, so SA = 6s².',
          prompt: `Find the total surface area of a cube with side length ${s} cm:`,
          correct: `${sa} cm²`,
          distractors: [`${s * s * s} cm³`, `${4 * s * s} cm²`, `${s * s} cm²`],
          explanation: `SA = 6 × ${s}² = 6 × ${s * s} = ${sa} cm².`,
        });
      },
      (diff = 'standard') => {
        const bArea = diff === 'simple' ? randInt(4, 10) * 3 : randInt(6, 15) * 3;
        const h = randInt(4, 10);
        const vol = Math.round((bArea * h) / 3);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Volume of Pyramids (MA5-VOL-C-01)',
          advice: 'Volume of ANY pyramid = ⅓ × Base Area × perpendicular height.',
          prompt: `A pyramid has base area ${bArea} cm² and perpendicular height ${h} cm. Find its volume:`,
          correct: `${vol} cm³`,
          distractors: [`${bArea * h} cm³`, `${vol * 2} cm³`, `${bArea + h} cm³`],
          explanation: `V = ⅓ × ${bArea} × ${h} = ${vol} cm³.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Composite Perimeter (MA5-ARE-C-01)',
          advice: 'Add all straight edges and curved semicircular arcs (½πd) around the outer boundary.',
          prompt: 'A semicircle has diameter 10 cm. What is its curved arc length alone (in terms of π)?',
          correct: '5π cm',
          distractors: ['10π cm', '25π cm', '12.5π cm'],
          explanation: 'Full circumference = 10π cm, so half = 5π cm.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Cylinder Curved Surface Area (MA5-ARE-C-01)',
          advice: 'An open cylinder unrolls into a rectangle of width 2πr and height h (SA_curved = 2πrh).',
          prompt: 'Find the CURVED surface area of an open cylinder (no ends) of radius 4 cm and height 9 cm (in terms of π):',
          correct: '72π cm²',
          distractors: ['144π cm²', '36π cm²', '104π cm²'],
          explanation: 'Curved SA = 2πrh = 2 × π × 4 × 9 = 72π cm².',
        },
      ]),
    ],
    'Geometry, Circles & Networks': [
      (diff = 'standard') => {
        const v = diff === 'simple' ? randInt(4, 7) : randInt(5, 12);
        const e = v + randInt(2, 8);
        return makeQuestion({
          difficulty: diff,
          subtopic: "Networks: Euler’s Formula / Handshaking (MA5-NET-P-01)",
          advice: 'Every edge contributes 2 to the sum of vertex degrees: Σ degrees = 2 × Edges.',
          prompt: `A network graph has ${e} edges. What is the SUM of the degrees of all its vertices?`,
          correct: 2 * e,
          distractors: [e, e + v, 2 * e - 2],
          explanation: `By the Handshaking Lemma, sum of degrees = 2 × ${e} = ${2 * e}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Parts of a Circle (MA5-CIR-P-01)',
          advice: 'A chord connects two points on a circle; a diameter is the longest chord passing through the centre.',
          prompt: 'A straight line joining two points on a circle without necessarily passing through the centre is called a:',
          correct: 'Chord',
          distractors: ['Tangent', 'Radius', 'Secant'],
          explanation: 'A chord joins any two points on the circumference.',
        },
        {
          difficulty: 'standard',
          subtopic: 'Traversable Networks (Euler Paths) (MA5-NET-P-01)',
          advice: 'A connected network is traversable if it has 0 or 2 vertices of odd degree.',
          prompt: 'When can a connected network be drawn without lifting your pen or repeating any edge?',
          correct: 'When it has 0 or 2 odd-degree vertices',
          distractors: ['Only when every vertex has odd degree', 'When edges equal vertices', 'When it has at least 4 odd vertices'],
          explanation: 'Euler’s traversability theorem requires 0 (circuit) or 2 (trail) odd-degree vertices.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Similar Area Scaling (MA5-GEO-C-01)',
          advice: 'If linear lengths scale by k, all surface areas scale by k².',
          prompt: 'Two similar pentagons have side lengths in ratio 2 : 5. What is the ratio of their AREAS?',
          correct: '4 : 25',
          distractors: ['2 : 5', '8 : 125', '2 : 25'],
          explanation: 'Square the length ratio: 2² : 5² = 4 : 25.',
        },
      ]),
    ],
    'Data Analysis & Probability': [
      (diff = 'standard') => {
        const a = randInt(2, 5);
        const b = randInt(2, 5);
        const tot = a + b;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Relative Risk & Proportions (MA5-DAT-C-01)',
          advice: 'Express experimental probability as a decimal or percentage for comparing two groups cleanly.',
          prompt: `In a trial of ${tot * 10} patients, ${a * 10} improved. What percentage improved?`,
          correct: `${roundTo((a / tot) * 100, 1)}%`,
          distractors: [`${roundTo((b / tot) * 100, 1)}%`, `${a * 10}%`, `${tot * 10}%`],
          explanation: `${a * 10} ÷ ${tot * 10} = ${roundTo(a / tot, 3)} = ${roundTo((a / tot) * 100, 1)}%.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Five-Number Summary (MA5-DAT-C-01)',
          advice: 'The 5-number summary is: Min, Q1 (LQ), Median (Q2), Q3 (UQ), Max.',
          prompt: 'Which value is NOT part of a 5-number summary?',
          correct: 'Mean',
          distractors: ['Minimum', 'Lower Quartile (Q1)', 'Median'],
          explanation: 'A 5-number summary consists of Min, Q1, Median, Q3, and Max.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Standard Deviation Meaning (MA5-DAT-C-02)',
          advice: 'Smaller standard deviation means values cluster more tightly around the mean.',
          prompt: 'Class A has mean 72 (SD = 4) and Class B has mean 72 (SD = 14). Which class is more CONSISTENT?',
          correct: 'Class A',
          distractors: ['Class B', 'Both are identical', 'Cannot tell from SD'],
          explanation: 'Class A’s lower standard deviation (4 < 14) shows scores are tighter around the mean.',
        },
      ]),
    ],
  },

  'au-y10': {
    'Financial Maths & Magnitude': [
      (diff = 'standard') => {
        const p = diff === 'simple' ? 1000 : randInt(2, 5) * 1000;
        const r = diff === 'simple' ? 10 : pick([5, 8, 10]);
        const n = diff === 'extension' ? 3 : 2;
        const total = roundTo(p * Math.pow(1 + r / 100, n), 2);
        const interest = roundTo(total - p, 2);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Compound Interest Earned (MA5-FIN-C-02)',
          advice: 'Compound Interest I = Final Amount A − Principal P, where A = P(1 + r)ⁿ.',
          prompt: `Find the COMPOUND INTEREST earned on $${p.toLocaleString()} at ${r}% p.a. compounded annually for ${n} years:`,
          correct: `$${interest}`,
          distractors: [`$${total}`, `$${roundTo((p * r * n) / 100, 2)}`, `$${roundTo(interest + 50, 2)}`],
          explanation: `A = ${p}×${(1 + r / 100).toFixed(2)}^${n} = $${total}. Interest = $${total} − $${p} = $${interest}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Compound vs Simple Growth (MA5-FIN-C-02)',
          advice: 'Compound interest calculates interest on previous interest as well as principal.',
          prompt: 'Over 5 years at the same annual interest rate, which pays MORE interest?',
          correct: 'Compound interest',
          distractors: ['Simple interest', 'Both pay identical amounts', 'Simple interest if rate > 5%'],
          explanation: 'Compounding adds earned interest onto the principal each period, accelerating growth.',
        },
        {
          difficulty: 'standard',
          subtopic: 'Compounding Periods (MA5-FIN-C-02)',
          advice: 'For monthly compounding, divide annual rate by 12 and multiply years by 12.',
          prompt: '$4,000 is invested at 6% p.a. compounded MONTHLY for 2 years. What rate r and periods n are used in A = P(1 + r)ⁿ?',
          correct: 'r = 0.5% (0.005), n = 24',
          distractors: ['r = 6% (0.06), n = 2', 'r = 0.5% (0.005), n = 2', 'r = 6% (0.06), n = 24'],
          explanation: '6% ÷ 12 = 0.5% per month, and 2 × 12 = 24 monthly periods.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Absolute & Percentage Error (MA5-MAG-C-01)',
          advice: 'Absolute error = ½ × smallest scale division.',
          prompt: 'A length is measured to the nearest centimetre as 20 cm. What is the percentage error?',
          correct: '±2.5%',
          distractors: ['±5%', '±1%', '±0.5%'],
          explanation: 'Absolute error = 0.5 cm. Percentage error = (0.5 ÷ 20) × 100% = 2.5%.',
        },
      ]),
    ],
    'Algebra, Indices & Equations': [
      (diff = 'standard') => {
        const a = randInt(2, 5);
        const k = randInt(2, 4);
        const ans = Math.pow(a, k);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Exponential Equations (MA5-EQU-P-01)',
          advice: 'Rewrite the right-hand side as a power of the same base, then equate exponents.',
          prompt: `Solve for x: ${a}ˣ = ${ans}`,
          correct: k,
          distractors: [Math.round(ans / a), k + 1, k * 2],
          explanation: `Since ${ans} = ${a}^${k}, equating exponents gives x = ${k}.`,
        });
      },
      (diff = 'standard') => {
        const b = diff === 'simple' ? 9 : pick([4, 9, 16, 25]);
        const c = diff === 'extension' ? pick([8, 27]) : b;
        const isCube = diff === 'extension';
        const ans = isCube ? Math.cbrt(c) : Math.sqrt(b);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Fractional Indices (MA5-IND-P-01)',
          advice: 'x^(1/2) = √x and x^(1/3) = ∛x.',
          prompt: isCube ? `Evaluate ${c}^(1/3):` : `Evaluate ${b}^(1/2):`,
          correct: ans,
          distractors: [isCube ? roundTo(c / 3, 2) : roundTo(b / 2, 2), ans * ans, ans + 2],
          explanation: isCube ? `${c}^(1/3) = ∛${c} = ${ans}.` : `${b}^(1/2) = √${b} = ${ans}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Rationalising Surds / Multiplying Surds (MA5-IND-P-01)',
          advice: '√a × √b = √(ab) and √a × √a = a.',
          prompt: 'Simplify √5 × √20:',
          correct: '10',
          distractors: ['√25', '25', '5√20'],
          explanation: '√(5 × 20) = √100 = 10.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Quadratic Formula Discriminant (MA5-EQU-P-02)',
          advice: 'A quadratic has x = [−b ± √(b² − 4ac)] / (2a).',
          prompt: 'If a quadratic equation has Δ = b² − 4ac = −7, what does this tell you about its graph y = ax² + bx + c?',
          correct: 'It never touches or crosses the x-axis',
          distractors: ['It touches the x-axis once', 'It crosses the x-axis twice', 'Its y-intercept is −7'],
          explanation: 'Δ < 0 means no real solutions, so the parabola does not intersect the x-axis.',
        },
      ]),
    ],
    'Linear, Non-Linear & Functions': [
      (diff = 'standard') => {
        const r = diff === 'simple' ? randInt(2, 6) : randInt(3, 10);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Circle Equation (MA5-NLI-P-01)',
          advice: 'A circle centred at (0, 0) with radius r has equation x² + y² = r².',
          prompt: `What is the RADIUS of the circle x² + y² = ${r * r}?`,
          correct: r,
          distractors: [r * r, r * 2, roundTo(r / 2, 1)],
          explanation: `Comparing to x² + y² = r² gives r² = ${r * r}, so r = ${r}.`,
        });
      },
      (diff = 'standard') => {
        const x = randInt(2, 6);
        const a = randInt(1, 3);
        const shift = randInt(2, 8);
        const val = a * x * x + shift;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Function Notation f(x) (MA5-FNC-P-01)',
          advice: 'Substitute the input value inside f(...) wherever x appears in the rule.',
          prompt: `If f(x) = ${a === 1 ? '' : a}x² + ${shift}, find f(${x}):`,
          correct: val,
          distractors: [a * x + shift, (a * x) * (a * x) + shift, val + x],
          explanation: `f(${x}) = ${a === 1 ? '' : `${a}×`}(${x}²) + ${shift} = ${a * x * x} + ${shift} = ${val}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Hyperbola Asymptotes (MA5-NLI-C-01)',
          advice: 'In y = k/x, division by 0 is undefined and y never reaches 0.',
          prompt: 'Which x-value is NOT in the domain of y = 6 / (x − 2)?',
          correct: 'x = 2',
          distractors: ['x = 0', 'x = −2', 'x = 6'],
          explanation: 'At x = 2 the denominator x − 2 equals 0, which is undefined.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Axis of Symmetry of a Parabola (MA5-NLI-C-02)',
          advice: 'For y = ax² + bx + c, axis of symmetry is x = −b / (2a).',
          prompt: 'Find the axis of symmetry of y = 2x² − 12x + 7:',
          correct: 'x = 3',
          distractors: ['x = −3', 'x = 6', 'x = −6'],
          explanation: 'x = −(−12) / (2 × 2) = 12 / 4 = 3.',
        },
      ]),
    ],
    Trigonometry: [
      (diff = 'standard') => {
        const exact = pick([
          { q: 'sin(30°)', a: '1/2', d: ['√3/2', '1/√2', '1/√3'] },
          { q: 'cos(60°)', a: '1/2', d: ['√3/2', '1', '0'] },
          { q: 'tan(45°)', a: '1', d: ['0', '√3', '1/2'] },
          { q: 'sin(60°)', a: '√3/2', d: ['1/2', '√2/2', '√3'] },
          { q: 'cos(30°)', a: '√3/2', d: ['1/2', '1/√3', '1'] },
        ]);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Exact Trigonometric Values (MA5-TRG-P-02)',
          advice: 'Memorise the 30°–60°–90° (sides 1, √3, 2) and 45°–45°–90° (sides 1, 1, √2) triangles.',
          prompt: `What is the exact value of ${exact.q}?`,
          correct: exact.a,
          distractors: exact.d,
          explanation: `From standard exact triangles, ${exact.q} = ${exact.a}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Unit Circle Quadrants (MA5-TRG-P-02)',
          advice: 'Use ASTC (All Students Take Calculus) for positive trig signs across quadrants 1–4.',
          prompt: 'In Quadrant 2 (90° < θ < 180°), which primary trig ratio is POSITIVE?',
          correct: 'sin θ only',
          distractors: ['cos θ only', 'tan θ only', 'All three'],
          explanation: 'By ASTC, only sine is positive in Quadrant 2.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Sine Rule Ratio (MA5-TRG-P-01)',
          advice: 'Sine rule links opposite pairs: a / sin A = b / sin B.',
          prompt: 'In triangle ABC, a = 10 cm, ∠A = 30°, and ∠B = 90°. Find side b:',
          correct: '20 cm',
          distractors: ['5 cm', '10√2 cm', '15 cm'],
          explanation: 'b / sin(90°) = 10 / sin(30°) → b / 1 = 10 / 0.5 = 20 cm.',
        },
      ]),
    ],
    'Surface Area & Volume': [
      (diff = 'standard') => {
        const r = diff === 'simple' ? 3 : randInt(4, 7);
        const l = randInt(r + 2, r + 8);
        const sa = r * (r + l); // πr² + πrl = πr(r + l)
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Surface Area of a Cone (MA5-ARE-P-01)',
          advice: 'Total SA of a closed cone = base πr² + curved πrl = πr(r + l), where l is slant height.',
          prompt: `Find the exact total surface area of a closed cone with radius ${r} cm and slant height ${l} cm (in terms of π):`,
          correct: `${sa}π cm²`,
          distractors: [`${r * l}π cm²`, `${r * r}π cm²`, `${2 * sa}π cm²`],
          explanation: `SA = πr(r + l) = π × ${r} × (${r} + ${l}) = ${sa}π cm².`,
        });
      },
      (diff = 'standard') => {
        const r = diff === 'simple' ? 3 : diff === 'extension' ? 6 : pick([3, 6]);
        const vol = (4 / 3) * r * r * r;
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Volume of a Sphere (MA5-VOL-P-01)',
          advice: 'Sphere volume V = (4/3)πr³, and Surface Area = 4πr².',
          prompt: `Find the exact VOLUME of a sphere with radius ${r} cm (in terms of π):`,
          correct: `${vol}π cm³`,
          distractors: [`${4 * r * r}π cm³`, `${r * r * r}π cm³`, `${vol / 2}π cm³`],
          explanation: `V = (4/3) × π × ${r}³ = (4/3) × ${r * r * r}π = ${vol}π cm³.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Surface Area of a Sphere (MA5-ARE-P-01)',
          advice: 'SA of a sphere = 4πr² (equal to 4 times the area of its cross-section circle!).',
          prompt: 'Find the exact surface area of a sphere with radius 5 cm (in terms of π):',
          correct: '100π cm²',
          distractors: ['25π cm²', '50π cm²', '125π cm²'],
          explanation: 'SA = 4πr² = 4 × π × 5² = 100π cm².',
        },
        {
          difficulty: 'extension',
          subtopic: 'Similar Solids Volume Scale (MA5-GEO-P-01)',
          advice: 'If lengths scale by k, volumes scale by k³.',
          prompt: 'A model statue is built at a 1 : 3 length scale. How many times larger is the REAL statue’s volume?',
          correct: '27 times',
          distractors: ['3 times', '9 times', '6 times'],
          explanation: 'Volume scales by k³ = 3³ = 27 times.',
        },
      ]),
    ],
    'Geometry, Circles & Networks': [
      (diff = 'standard') => {
        const degs = [2, 3, 2, 1];
        const total = degs.reduce((s, d) => s + d, 0);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Network Edge Count (MA5-NET-P-01)',
          advice: 'Number of edges = (Sum of all vertex degrees) ÷ 2.',
          prompt: `A network has 4 vertices with degrees ${degs.join(', ')}. How many edges does it have?`,
          correct: total / 2,
          distractors: [total, total / 2 + 1, degs.length],
          explanation: `Sum of degrees = ${total}. Number of edges = ${total} ÷ 2 = ${total / 2}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Alternate Segment / Angle Theorems (MA5-CIR-P-01)',
          advice: 'Angles subtended by the same arc at the circumference are equal.',
          prompt: 'Two inscribed angles on a circle stand on the exact same minor arc AB. If one is 42°, what is the other?',
          correct: '42°',
          distractors: ['84°', '21°', '138°'],
          explanation: 'Angles at the circumference standing on the same arc are equal (42°).',
        },
        {
          difficulty: 'extension',
          subtopic: 'Minimum Spanning Tree (Kruskal / Prim) (MA5-NET-P-01)',
          advice: 'A spanning tree on V vertices ALWAYS connects all V vertices using exactly V − 1 edges and zero cycles.',
          prompt: 'How many edges must a Minimum Spanning Tree have to connect 12 towns?',
          correct: '11',
          distractors: ['12', '10', '66'],
          explanation: 'Any tree on V vertices has exactly V − 1 = 12 − 1 = 11 edges.',
        },
      ]),
    ],
    'Data Analysis & Probability': [
      (diff = 'standard') => {
        const pBoth = diff === 'simple' ? 0.2 : pick([0.12, 0.18, 0.24]);
        const pB = diff === 'simple' ? 0.5 : 0.4;
        const pA_given_B = roundTo(pBoth / pB, 2);
        return makeQuestion({
          difficulty: diff,
          subtopic: 'Conditional Probability Formula (MA5-PRO-P-01)',
          advice: 'P(A | B) = P(A ∩ B) ÷ P(B).',
          prompt: `Given P(A ∩ B) = ${pBoth} and P(B) = ${pB}, calculate P(A | B):`,
          correct: pA_given_B,
          distractors: [roundTo(pBoth * pB, 3), roundTo(pB / pBoth, 2), pBoth],
          explanation: `P(A | B) = ${pBoth} ÷ ${pB} = ${pA_given_B}.`,
        });
      },
      ...fromBank([
        {
          difficulty: 'simple',
          subtopic: 'Line of Best Fit Interpretation (MA5-DAT-C-02)',
          advice: 'The gradient of a line of best fit shows how much y changes for each +1 increase in x.',
          prompt: 'A line of best fit relating Score (y) to Hours Practised (x) is y = 6x + 35. What does the 6 mean?',
          correct: 'Each extra hour predicts +6 points in score',
          distractors: ['The starting score at 0 hours is 6', 'You need 6 hours to score 35', '6% of points are random'],
          explanation: 'The gradient 6 is the predicted increase in y per 1-unit increase in x.',
        },
        {
          difficulty: 'extension',
          subtopic: 'Quartiles & Skewness (MA5-DAT-C-01)',
          advice: 'Compare Q2 − Q1 with Q3 − Q2 on a box plot to check symmetry vs skew.',
          prompt: 'In a box plot with Min=10, Q1=20, Median=24, Q3=45, Max=60, how is the data skewed?',
          correct: 'Positively (right) skewed',
          distractors: ['Negatively (left) skewed', 'Perfectly symmetric', 'Bimodal'],
          explanation: 'Q3 − Median (21) is much larger than Median − Q1 (4), creating a long right tail.',
        },
      ]),
    ],
  },
};
