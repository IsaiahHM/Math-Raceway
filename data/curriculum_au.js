/**
 * Australia — NSW Education Standards Authority (NESA)
 * Mathematics K–10 (2022) Syllabus: Years 7–10 (Stage 4 & Stage 5 Core–Paths).
 */

import {
  randInt,
  pick,
  roundTo,
  makeQuestion,
  fromBank,
} from './question_helpers.js';

export const AU_YEARS = [
  {
    id: 'au-y7',
    label: 'Year 7',
    phase: 'Stage 4',
    subtitle: 'Core Foundations',
    topics: [
      'Number & Percentages',
      'Ratios & Rates',
      'Algebra, Indices & Equations',
      'Length, Area & Volume',
      'Pythagoras & Geometry',
      'Data & Probability',
    ],
  },
  {
    id: 'au-y8',
    label: 'Year 8',
    phase: 'Stage 4',
    subtitle: 'Core Consolidation',
    topics: [
      'Number & Percentages',
      'Ratios & Rates',
      'Algebra, Indices & Equations',
      'Length, Area & Volume',
      'Pythagoras & Geometry',
      'Data & Probability',
    ],
  },
  {
    id: 'au-y9',
    label: 'Year 9',
    phase: 'Stage 5',
    subtitle: 'Core & Paths (Stn/Adv)',
    topics: [
      'Financial Maths & Magnitude',
      'Algebra, Indices & Equations',
      'Linear & Non-Linear Relationships',
      'Trigonometry',
      'Area, Surface Area & Volume',
      'Geometry, Circles & Networks',
      'Data Analysis & Probability',
    ],
  },
  {
    id: 'au-y10',
    label: 'Year 10',
    phase: 'Stage 5',
    subtitle: 'Core & Paths (Adv/Ext)',
    topics: [
      'Financial Maths & Magnitude',
      'Algebra, Indices & Equations',
      'Linear, Non-Linear & Functions',
      'Trigonometry',
      'Surface Area & Volume',
      'Geometry, Circles & Networks',
      'Data Analysis & Probability',
    ],
  },
];

export const AU_TOPIC_ICONS = {
  'Number & Percentages': '🔢',
  'Ratios & Rates': '⚖️',
  'Algebra, Indices & Equations': '📐',
  'Length, Area & Volume': '📏',
  'Pythagoras & Geometry': '🔷',
  'Data & Probability': '📊',
  'Financial Maths & Magnitude': '💰',
  'Linear & Non-Linear Relationships': '📈',
  'Linear, Non-Linear & Functions': '📈',
  Trigonometry: '📐',
  'Area, Surface Area & Volume': '🧊',
  'Surface Area & Volume': '🧊',
  'Geometry, Circles & Networks': '🕸️',
  'Data Analysis & Probability': '📊',
};

export const AU_TOPIC_DESCRIPTIONS = {
  'au-y7': {
    'Number & Percentages': 'Integers, BEDMAS, fractions, decimals, percentages & HCF',
    'Ratios & Rates': 'Simplifying ratios, sharing quantities, speed & best buys',
    'Algebra, Indices & Equations': 'Substitution, like terms, expanding brackets & 2-step equations',
    'Length, Area & Volume': 'Perimeter, area of triangles/circles, prisms & unit conversions',
    'Pythagoras & Geometry': 'Angle rules, parallel lines, triangle types & intro Pythagoras',
    'Data & Probability': 'Mean, median, range, data types & simple probability',
  },
  'au-y8': {
    'Number & Percentages': 'Integers, decimal operations, profit/loss, GST & rationals',
    'Ratios & Rates': 'Rate conversions, unitary method, map scales & fuel rates',
    'Algebra, Indices & Equations': 'Expanding brackets, index laws, equations & simple quadratics',
    'Length, Area & Volume': 'Rhombuses, kites, trapeziums, sectors & cylinder volume',
    'Pythagoras & Geometry': 'Pythagoras, triads, congruence tests & polygon angle sums',
    'Data & Probability': 'Venn diagrams, two-way tables, outliers, bias & frequency',
  },
  'au-y9': {
    'Financial Maths & Magnitude': 'Wages, overtime, simple interest, scientific notation & error',
    'Algebra, Indices & Equations': 'Binomial expansion, negative/fractional indices & surds',
    'Linear & Non-Linear Relationships': 'Midpoints, gradients, distance, parallel lines & variation',
    Trigonometry: 'SOHCAHTOA, elevation/depression angles, bearings & 3D trig',
    'Area, Surface Area & Volume': 'Composite perimeter, cylinders, pyramids, cones & spheres',
    'Geometry, Circles & Networks': 'Similar figures, congruence, circle parts & Euler networks',
    'Data Analysis & Probability': '5-number summary, IQR, scatter plots & multistage chance',
  },
  'au-y10': {
    'Financial Maths & Magnitude': 'Compound interest, depreciation, sig figs & percentage error',
    'Algebra, Indices & Equations': 'Logs, polynomials, surds, fractional indices & simultaneous eqs',
    'Linear, Non-Linear & Functions': 'Functions f(x), parabolas, hyperbolas, exponentials & circles',
    Trigonometry: 'Sine & cosine rules, area rule, unit circle & exact values',
    'Surface Area & Volume': 'Surface area & volume of cones, spheres & similar solids',
    'Geometry, Circles & Networks': 'Circle angle theorems, tangents & minimum spanning trees',
    'Data Analysis & Probability': 'Quartiles, skewness, line of best fit, Venn & conditional chance',
  },
};

export const AU_DIFFICULTIES = [
  {
    id: 'simple',
    label: 'Simple',
    icon: '🌱',
    desc: 'Smaller numbers & direct 1-step questions',
  },
  {
    id: 'standard',
    label: 'Standard',
    icon: '⚡',
    desc: 'Core year-level values & 2-step problems',
  },
  {
    id: 'extension',
    label: 'Extension',
    icon: '🚀',
    desc: 'Larger values, negatives & multi-step reasoning',
  },
  {
    id: 'mixed',
    label: 'Mixed',
    icon: '🎲',
    desc: 'Balanced mix of Simple, Standard & Extension',
  },
  {
    id: 'dynamic',
    label: 'Dynamic',
    icon: '📈',
    desc: 'Adapts difficulty of questions',
  },
];

// ============================================================================
// STAGE 4: YEAR 7 (NSW Mathematics K–10, Pages 24–41)
// ============================================================================
const AU_Y7 = {
  'Number & Percentages': [
    (diff = 'standard') => {
      const a = diff === 'simple' ? -randInt(2, 9) : diff === 'extension' ? -randInt(14, 35) : -randInt(6, 18);
      const b = diff === 'simple' ? randInt(3, 12) : diff === 'extension' ? -randInt(8, 24) : randInt(5, 22);
      const ans = a + b;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Computation with Integers (MA4-INT-C-01)',
        advice: 'Use a number line to add/subtract directed integers; adding a negative moves left.',
        prompt: `Evaluate: (${a}) + (${b})`,
        correct: ans,
        distractors: [a - b, -ans, ans + 2],
        explanation: `(${a}) + (${b}) = ${ans}.`,
      });
    },
    (diff = 'standard') => {
      const a = diff === 'simple' ? randInt(2, 6) : randInt(3, 9);
      const b = diff === 'simple' ? -randInt(2, 5) : -randInt(3, 8);
      const c = diff === 'extension' ? randInt(4, 10) : randInt(1, 5);
      const ans = diff === 'extension' ? a * b - Math.pow(c, 2) : a + b * c;
      const prompt = diff === 'extension' ? `Evaluate: ${a} × (${b}) − ${c}²` : `Evaluate: ${a} + (${b}) × ${c}`;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Integer Order of Operations (MA4-INT-C-01)',
        advice: 'Apply order of operations to integers: indices and multiplication before addition/subtraction.',
        prompt,
        correct: ans,
        distractors: [ans + 4, diff === 'extension' ? a * b + c * c : (a + b) * c, -ans],
        explanation: diff === 'extension'
          ? `${a} × (${b}) = ${a * b}, and ${c}² = ${c * c}. ${a * b} − ${c * c} = ${ans}.`
          : `Multiply first: (${b}) × ${c} = ${b * c}. Then ${a} + (${b * c}) = ${ans}.`,
      });
    },
    (diff = 'standard') => {
      const f = diff === 'simple'
        ? pick([{ n: 1, d: 2, p: '50%' }, { n: 1, d: 4, p: '25%' }, { n: 3, d: 4, p: '75%' }, { n: 1, d: 5, p: '20%' }])
        : diff === 'extension'
          ? pick([{ n: 3, d: 8, p: '37.5%' }, { n: 5, d: 8, p: '62.5%' }, { n: 7, d: 20, p: '35%' }, { n: 9, d: 25, p: '36%' }])
          : pick([{ n: 2, d: 5, p: '40%' }, { n: 3, d: 5, p: '60%' }, { n: 3, d: 10, p: '30%' }, { n: 9, d: 20, p: '45%' }]);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Fractions, Decimals & Percentages (MA4-FRC-C-01)',
        advice: 'Convert fractions to percentages by scaling the denominator to 100 or dividing numerator by denominator × 100%.',
        prompt: `Express ${f.n}/${f.d} as a percentage:`,
        correct: f.p,
        distractors: [`${f.n * 10}%`, `${100 - parseFloat(f.p)}%`, `${roundTo(parseFloat(f.p) / 2, 1)}%`],
        explanation: `${f.n} ÷ ${f.d} = ${roundTo(f.n / f.d, 3)}, which equals ${f.p}.`,
      });
    },
    (diff = 'standard') => {
      const pct = diff === 'simple' ? pick([10, 20, 50]) : diff === 'extension' ? pick([15, 35, 45]) : pick([10, 20, 25, 30]);
      const base = diff === 'simple' ? pick([40, 60, 100]) : diff === 'extension' ? pick([120, 160, 240]) : pick([50, 80, 120, 200]);
      const val = roundTo((pct / 100) * base, 2);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Percentages of Quantities (MA4-FRC-C-01)',
        advice: 'Find 10% (÷10) or 1% (÷100) first, or multiply by the decimal equivalent.',
        prompt: `Calculate ${pct}% of $${base}:`,
        correct: `$${val}`,
        distractors: [`$${roundTo(base / pct, 2)}`, `$${base - val}`, `$${roundTo(val * 2, 2)}`],
        explanation: `${pct}% of $${base} = (${pct}/100) × ${base} = $${val}.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'simple',
        subtopic: 'Highest Common Factor (MA4-FRC-C-01)',
        advice: 'Find the largest whole number that divides evenly into both numerator and denominator to simplify fractions.',
        prompt: 'Simplify 18/24 to its simplest form using the HCF:',
        correct: '3/4',
        distractors: ['9/12', '6/8', '2/3'],
        explanation: 'The HCF of 18 and 24 is 6: 18÷6 = 3 and 24÷6 = 4, giving 3/4.',
      },
      {
        difficulty: 'extension',
        subtopic: 'Terminating vs Recurring Decimals (MA4-FRC-C-01)',
        advice: 'A simplified fraction terminates only if its denominator has prime factors of 2 and/or 5 only.',
        prompt: 'Which fraction produces a RECURRING decimal?',
        correct: '5/6',
        distractors: ['3/8', '7/20', '9/25'],
        explanation: '5/6 = 0.8333... (recurring) because denominator 6 has prime factor 3.',
      },
    ]),
  ],
  'Ratios & Rates': [
    (diff = 'standard') => {
      const k = diff === 'simple' ? randInt(2, 4) : diff === 'extension' ? randInt(5, 9) : randInt(3, 6);
      const a = randInt(2, 5);
      const b = randInt(3, 7);
      const g = a === b ? 2 : 1;
      const aa = a;
      const bb = a === b ? b + 1 : b;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Simplifying Ratios (MA4-RAT-C-01)',
        advice: 'Divide all parts of a ratio by their Highest Common Factor (HCF).',
        prompt: `Simplify the ratio ${aa * k} : ${bb * k}`,
        correct: `${aa} : ${bb}`,
        distractors: [`${aa * 2} : ${bb * 2}`, `${bb} : ${aa}`, `${aa} : ${bb * k}`],
        explanation: `Divide both parts by ${k}: ${aa * k} ÷ ${k} = ${aa} and ${bb * k} ÷ ${k} = ${bb}.`,
      });
    },
    (diff = 'standard') => {
      const r1 = randInt(2, 4);
      const r2 = randInt(3, 5);
      const mult = diff === 'simple' ? randInt(2, 5) : diff === 'extension' ? randInt(7, 12) : randInt(4, 8);
      const total = (r1 + r2) * mult;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Dividing a Quantity in a Ratio (MA4-RAT-C-01)',
        advice: 'Add the ratio parts, divide the total by the sum of parts to find 1 share, then multiply.',
        prompt: `Divide $${total} in the ratio ${r1} : ${r2}. What is the SMALLER share?`,
        correct: `$${Math.min(r1, r2) * mult}`,
        distractors: [`$${Math.max(r1, r2) * mult}`, `$${mult}`, `$${total / 2}`],
        explanation: `Total parts = ${r1 + r2}. 1 part = $${total} ÷ ${r1 + r2} = $${mult}. Smaller share = ${Math.min(r1, r2)} × $${mult} = $${Math.min(r1, r2) * mult}.`,
      });
    },
    (diff = 'standard') => {
      const hrs = diff === 'simple' ? 2 : diff === 'extension' ? 2.5 : randInt(3, 5);
      const spd = diff === 'simple' ? pick([40, 50, 60]) : pick([60, 70, 80, 90]);
      const dist = hrs * spd;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Speed & Distance–Time Graphs (MA4-RAT-C-01)',
        advice: 'Average speed = Distance ÷ Time (rise ÷ run on a distance–time graph).',
        prompt: `On a distance–time graph, a straight segment rises ${dist} km over ${hrs} hours. What is the speed?`,
        correct: `${spd} km/h`,
        distractors: [`${dist * hrs} km/h`, `${spd + 10} km/h`, `${roundTo(spd / 2, 1)} km/h`],
        explanation: `Speed = ${dist} km ÷ ${hrs} h = ${spd} km/h.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'standard',
        subtopic: 'Best Buys & Unit Rates (MA4-RAT-C-01)',
        advice: 'Convert both options to the same unit quantity (e.g. cost per 100 g or per 1 item) to compare fairly.',
        prompt: 'Pack A: 400 g for $6.00. Pack B: 500 g for $7.00. Which is the better buy?',
        correct: 'Pack B ($1.40 per 100 g vs $1.50 per 100 g)',
        distractors: ['Pack A ($1.40 per 100 g)', 'They cost the same per gram', 'Pack A because $6.00 < $7.00'],
        explanation: 'Pack A = $6.00 ÷ 4 = $1.50 per 100 g; Pack B = $7.00 ÷ 5 = $1.40 per 100 g.',
      },
    ]),
  ],
  'Algebra, Indices & Equations': [
    (diff = 'standard') => {
      const a = randInt(2, 7);
      const b = randInt(2, 6);
      const x = randInt(2, 5);
      const y = randInt(1, 4);
      const val = diff === 'extension' ? a * x * x - b * y : a * x + b * y;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Algebraic Substitution (MA4-ALG-C-01)',
        advice: 'Replace each pronumeral with its given number and follow order of operations.',
        prompt: diff === 'extension'
          ? `Evaluate ${a}x² − ${b}y when x = ${x} and y = ${y}:`
          : `Evaluate ${a}x + ${b}y when x = ${x} and y = ${y}:`,
        correct: val,
        distractors: [val + a, a + x + b + y, val - 2],
        explanation: diff === 'extension'
          ? `${a}(${x})² − ${b}(${y}) = ${a * x * x} − ${b * y} = ${val}.`
          : `${a}(${x}) + ${b}(${y}) = ${a * x} + ${b * y} = ${val}.`,
      });
    },
    (diff = 'standard') => {
      const a = diff === 'simple' ? randInt(2, 5) : randInt(3, 9);
      const b = randInt(2, 6);
      const c = diff === 'simple' ? randInt(1, 3) : randInt(2, 6);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Collecting Like Terms (MA4-ALG-C-01)',
        advice: 'Combine like terms (terms with identical pronumerals and powers) carefully.',
        prompt: `Simplify: ${a}m + ${b}n + ${c}m − n`,
        correct: `${a + c}m + ${b - 1}n`,
        distractors: [`${a + c + b - 1}mn`, `${a + c}m + ${b + 1}n`, `${a * c}m + ${b - 1}n`],
        explanation: `(${a}m + ${c}m) + (${b}n − 1n) = ${a + c}m + ${b - 1}n.`,
      });
    },
    (diff = 'standard') => {
      const a = diff === 'simple' ? 1 : randInt(2, 5);
      const x = randInt(2, 9);
      const b = randInt(2, 9);
      const rhs = a * x + b;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Linear Equations up to 2 Steps (MA4-EQU-C-01)',
        advice: 'Undo addition/subtraction first, then undo multiplication/division on both sides.',
        prompt: a === 1 ? `Solve for x: x + ${b} = ${rhs}` : `Solve for x: ${a}x + ${b} = ${rhs}`,
        correct: x,
        distractors: [x + 1, rhs + b, Math.max(1, x - 2)],
        explanation: a === 1
          ? `Subtract ${b}: x = ${rhs} − ${b} = ${x}.`
          : `Subtract ${b}: ${a}x = ${rhs - b}. Divide by ${a}: x = ${x}.`,
      });
    },
    (diff = 'standard') => {
      const base = pick([2, 3, 5]);
      const p1 = randInt(2, 4);
      const p2 = randInt(2, 5);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Index Notation & Index Laws (MA4-IND-C-01)',
        advice: 'When multiplying powers with the same base, keep the base and ADD the indices.',
        prompt: `Simplify in index form: ${base}^${p1} × ${base}^${p2}`,
        correct: `${base}^${p1 + p2}`,
        distractors: [`${base}^${p1 * p2}`, `${base * 2}^${p1 + p2}`, `${base}^${Math.abs(p2 - p1) || 1}`],
        explanation: `Same base ${base}: add indices ${p1} + ${p2} = ${p1 + p2} → ${base}^${p1 + p2}.`,
      });
    },
  ],
  'Length, Area & Volume': [
    (diff = 'standard') => {
      const l = diff === 'simple' ? randInt(3, 8) : randInt(5, 14);
      const w = diff === 'simple' ? randInt(2, 6) : randInt(4, 10);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Perimeter & Area of Plane Shapes (MA4-LEN-C-01 / MA4-ARE-C-01)',
        advice: 'Area of a triangle = ½ × base × height; perimeter sums all outer edges.',
        prompt: `Find the area of a triangle with base ${l} cm and perpendicular height ${w} cm:`,
        correct: `${(l * w) / 2} cm²`,
        distractors: [`${l * w} cm²`, `${l + w} cm²`, `${2 * (l + w)} cm²`],
        explanation: `A = ½ × ${l} × ${w} = ${(l * w) / 2} cm².`,
      });
    },
    (diff = 'standard') => {
      const l = randInt(3, 8);
      const w = randInt(2, 6);
      const h = diff === 'simple' ? 2 : randInt(3, 6);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Volume of Right Prisms (MA4-VOL-C-01)',
        advice: 'Volume of any right prism = Base Area × height (V = Ah).',
        prompt: `A rectangular prism has base area ${l * w} cm² and height ${h} cm. What is its volume?`,
        correct: `${l * w * h} cm³`,
        distractors: [`${l * w + h} cm³`, `${l * w * 2} cm³`, `${roundTo((l * w * h) / 2, 1)} cm³`],
        explanation: `V = A × h = ${l * w} × ${h} = ${l * w * h} cm³.`,
      });
    },
    (diff = 'standard') => {
      const r = randInt(3, 9);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Circumference & Area of Circles (MA4-LEN-C-01 / MA4-ARE-C-01)',
        advice: 'Circumference C = 2πr (or πd) and Area A = πr².',
        prompt: `Find the exact CIRCUMFERENCE of a circle with radius ${r} cm (in terms of π):`,
        correct: `${2 * r}π cm`,
        distractors: [`${r * r}π cm`, `${r}π cm`, `${4 * r}π cm`],
        explanation: `C = 2πr = 2 × π × ${r} = ${2 * r}π cm.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'standard',
        subtopic: 'Metric Area & Volume Conversions (MA4-ARE-C-01 / MA4-VOL-C-01)',
        advice: '1 cm² = 100 mm², 1 m² = 10,000 cm², 1 ha = 10,000 m², and 1 cm³ = 1 mL.',
        prompt: 'Convert 3.5 litres (L) into cubic centimetres (cm³):',
        correct: '3,500 cm³',
        distractors: ['350 cm³', '35,000 cm³', '3.5 cm³'],
        explanation: '1 L = 1,000 mL and 1 mL = 1 cm³, so 3.5 L = 3,500 cm³.',
      },
    ]),
  ],
  'Pythagoras & Geometry': [
    (diff = 'standard') => {
      const a = randInt(25, 70);
      const type = diff === 'simple' ? 'complementary' : 'supplementary';
      const total = type === 'complementary' ? 90 : 180;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Angle Relationships (MA4-ANG-C-01)',
        advice: 'Complementary angles sum to 90°; supplementary angles sum to 180°.',
        prompt: `Two angles are ${type}. If one angle is ${a}°, what is the other angle?`,
        correct: `${total - a}°`,
        distractors: [`${total === 90 ? 180 - a : 90 - a > 0 ? 90 - a : a + 20}°`, `${360 - a}°`, `${a}°`],
        explanation: `${type === 'complementary' ? '90°' : '180°'} − ${a}° = ${total - a}°.`,
      });
    },
    (diff = 'standard') => {
      const a = randInt(40, 80);
      const b = randInt(35, 70);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Properties of Triangles & Quadrilaterals (MA4-GEO-C-01)',
        advice: 'The interior angle sum of any triangle is 180°; exterior angle equals sum of the two opposite interior angles.',
        prompt: diff === 'extension'
          ? `A triangle has interior angles ${a}° and ${b}°. What is the EXTERIOR angle at the third vertex?`
          : `A triangle has two angles measuring ${a}° and ${b}°. Find the third interior angle:`,
        correct: diff === 'extension' ? `${a + b}°` : `${180 - a - b}°`,
        distractors: diff === 'extension'
          ? [`${180 - a - b}°`, `${360 - a - b}°`, `${Math.abs(a - b)}°`]
          : [`${a + b}°`, `${360 - a - b}°`, `${180 - a}°`],
        explanation: diff === 'extension'
          ? `Exterior angle of a triangle equals the sum of the 2 opposite interior angles: ${a}° + ${b}° = ${a + b}°.`
          : `180° − (${a}° + ${b}°) = ${180 - a - b}°.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'standard',
        subtopic: 'Transversals & Parallel Lines (MA4-ANG-C-01)',
        advice: 'On parallel lines: corresponding and alternate angles are equal; co-interior angles are supplementary (180°).',
        prompt: 'A transversal crosses two parallel lines. Two CO-INTERIOR angles are 74° and x. Find x:',
        correct: '106°',
        distractors: ['74°', '16°', '286°'],
        explanation: 'Co-interior angles between parallel lines are supplementary: 180° − 74° = 106°.',
      },
      {
        difficulty: 'standard',
        subtopic: "Pythagoras' Theorem Intro (MA4-PYT-C-01)",
        advice: 'In a right-angled triangle, the longest side opposite the right angle is the hypotenuse (c² = a² + b²).',
        prompt: 'In a right-angled triangle with legs 3 cm and 4 cm, what is the length of the hypotenuse?',
        correct: '5 cm',
        distractors: ['7 cm', '12 cm', '25 cm'],
        explanation: 'c² = 3² + 4² = 9 + 16 = 25, so c = √25 = 5 cm.',
      },
    ]),
  ],
  'Data & Probability': [
    (diff = 'standard') => {
      const nums = [3, 5, 7, 9, 11].map((v) => v + randInt(0, 4));
      const rem = nums.reduce((s, x) => s + x, 0) % 5;
      if (rem !== 0) nums[4] += 5 - rem;
      const sum = nums.reduce((s, x) => s + x, 0);
      const mean = sum / 5;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Measures of Centre & Spread (MA4-DAT-C-02)',
        advice: 'Mean = sum ÷ count; Median = middle ordered value; Mode = most frequent; Range = max − min.',
        prompt: `Find the MEAN of the dataset: ${nums.join(', ')}`,
        correct: mean,
        distractors: [nums[2], nums[4] - nums[0], sum],
        explanation: `Sum = ${sum}. Mean = ${sum} ÷ 5 = ${mean}.`,
      });
    },
    (diff = 'standard') => {
      const fav = randInt(2, 5);
      const other = randInt(3, 8);
      const total = fav + other;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Simple & Complementary Probability (MA4-PRO-C-01)',
        advice: 'P(event) = favourable ÷ total, and P(not event) = 1 − P(event).',
        prompt: diff === 'extension'
          ? `A bag has ${fav} green and ${other} purple counters. What is the probability of NOT drawing green?`
          : `A bag has ${fav} green and ${other} purple counters. What is P(green)?`,
        correct: diff === 'extension' ? `${other}/${total}` : `${fav}/${total}`,
        distractors: [`${fav}/${other}`, diff === 'extension' ? `${fav}/${total}` : `${other}/${total}`, `1/${total}`],
        explanation: diff === 'extension'
          ? `Not green means purple (${other} out of ${total}) → ${other}/${total}.`
          : `${fav} green out of ${total} total → ${fav}/${total}.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'simple',
        subtopic: 'Data Classification (MA4-DAT-C-01)',
        advice: 'Numerical data is counted (discrete) or measured (continuous); categorical data is grouped (nominal or ordinal).',
        prompt: 'Which variable is NUMERICAL CONTINUOUS?',
        correct: 'Height of Year 7 students (in cm)',
        distractors: ['Number of siblings', 'Favourite colour', 'Shoe size category (S/M/L)'],
        explanation: 'Height is measured on a continuous scale and can take decimal values.',
      },
      {
        difficulty: 'standard',
        subtopic: 'Complementary Events (MA4-PRO-C-01)',
        advice: 'The probability of an event and its complement always add up to 1.',
        prompt: 'If P(winning a raffle) = 0.08, what is P(not winning)?',
        correct: '0.92',
        distractors: ['0.08', '0.82', '1.08'],
        explanation: '1 − 0.08 = 0.92.',
      },
    ]),
  ],
};

// ============================================================================
// STAGE 4: YEAR 8 (NSW Mathematics K–10, Pages 24–41)
// ============================================================================
const AU_Y8 = {
  'Number & Percentages': [
    (diff = 'standard') => {
      const a = -randInt(6, 18);
      const b = diff === 'simple' ? randInt(2, 5) : -randInt(2, 7);
      const prod = a * b;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Operations with Integers (MA4-INT-C-01)',
        advice: 'Multiplying/dividing integers with the same sign gives positive; opposite signs give negative.',
        prompt: `Calculate: (${prod}) ÷ (${b})`,
        correct: a,
        distractors: [-a, a + 2, prod - b],
        explanation: `Since (${b}) × (${a}) = ${prod}, (${prod}) ÷ (${b}) = ${a}.`,
      });
    },
    (diff = 'standard') => {
      const cost = pick([40, 50, 80, 100, 120]);
      const pct = diff === 'simple' ? pick([10, 25, 50]) : pick([15, 20, 30, 40]);
      const sell = roundTo(cost * (1 + pct / 100), 2);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Percentage Profit, Loss & GST (MA4-FRC-C-01)',
        advice: 'Percentage profit/loss is calculated as (Profit or Loss ÷ Cost Price) × 100%.',
        prompt: `A bike bought for $${cost} is sold for $${sell}. What is the percentage profit?`,
        correct: `${pct}%`,
        distractors: [`$${roundTo(sell - cost, 2)}%`, `${roundTo(((sell - cost) / sell) * 100, 0)}%`, `${pct + 10}%`],
        explanation: `Profit = $${roundTo(sell - cost, 2)}. (${roundTo(sell - cost, 2)} ÷ ${cost}) × 100% = ${pct}%.`,
      });
    },
    (diff = 'standard') => {
      const x = roundTo(randInt(12, 88) / 10, 1);
      const y = pick([0.2, 0.4, 0.5]);
      const ans = diff === 'extension' ? roundTo(x / y, 2) : roundTo(x * y, 2);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Multiplying & Dividing Decimals (MA4-FRC-C-01)',
        advice: 'Remember: dividing by a number between 0 and 1 makes the result LARGER; multiplying makes it SMALLER.',
        prompt: diff === 'extension' ? `Calculate: ${x} ÷ ${y}` : `Calculate: ${x} × ${y}`,
        correct: ans,
        distractors: [diff === 'extension' ? roundTo(x * y, 2) : roundTo(x / y, 2), roundTo(ans * 10, 2), roundTo(ans / 10, 3)],
        explanation: diff === 'extension'
          ? `${x} ÷ ${y} = ${ans} (dividing by a number < 1 increases the value).`
          : `${x} × ${y} = ${ans}.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'standard',
        subtopic: 'Rational vs Irrational Numbers (MA4-FRC-C-01)',
        advice: 'Rational numbers can be written as a/b (integers, b ≠ 0); irrational numbers like √2 or π cannot.',
        prompt: 'Which number is IRRATIONAL?',
        correct: '√10',
        distractors: ['0.4444...', '−5/8', '√25'],
        explanation: '10 is not a square number, so √10 cannot be written as a fraction a/b.',
      },
    ]),
  ],
  'Ratios & Rates': [
    (diff = 'standard') => {
      const kmh = pick([36, 54, 72, 90, 108]);
      const ms = kmh / 3.6;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Converting Units for Rates (MA4-RAT-C-01)',
        advice: 'To convert km/h to m/s, multiply by 1,000 and divide by 3,600 (divide by 3.6).',
        prompt: `Convert ${kmh} km/h into metres per second (m/s):`,
        correct: `${ms} m/s`,
        distractors: [`${kmh * 3.6} m/s`, `${kmh / 10} m/s`, `${ms * 2} m/s`],
        explanation: `${kmh} × 1000 ÷ 3600 = ${kmh} ÷ 3.6 = ${ms} m/s.`,
      });
    },
    (diff = 'standard') => {
      const units = randInt(3, 7);
      const cost = units * randInt(4, 9);
      const target = randInt(5, 11);
      const ans = (cost / units) * target;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Unitary Method for Ratios & Rates (MA4-RAT-C-01)',
        advice: 'Find the value of 1 unit first (divide), then multiply by the required number of units.',
        prompt: `${units} notebooks cost $${cost}. Using the unitary method, how much do ${target} notebooks cost?`,
        correct: `$${ans}`,
        distractors: [`$${cost + target}`, `$${(cost / units) * (target + 1)}`, `$${cost * target}`],
        explanation: `1 notebook = $${cost} ÷ ${units} = $${cost / units}. ${target} notebooks = ${target} × $${cost / units} = $${ans}.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'standard',
        subtopic: 'Ratios vs Rates (MA4-RAT-C-01)',
        advice: 'Ratios compare quantities with the SAME units (no units written); rates compare DIFFERENT units (e.g. km/h).',
        prompt: 'Which comparison is a RATE rather than a ratio?',
        correct: '65 kilometres per hour',
        distractors: ['3 cups of flour to 2 cups of sugar', '4 : 5 boys to girls', '1 : 500 map scale'],
        explanation: 'Kilometres and hours are different units, making 65 km/h a rate.',
      },
    ]),
  ],
  'Algebra, Indices & Equations': [
    (diff = 'standard') => {
      const a = randInt(2, 6);
      const b = randInt(2, 7);
      const c = diff === 'extension' ? -randInt(2, 5) : randInt(2, 5);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Distributive Law Expansion (MA4-ALG-C-01)',
        advice: 'Multiply the term outside the brackets by EVERY term inside, watching negative signs.',
        prompt: diff === 'extension' ? `Expand: ${c}(${a}x − ${b})` : `Expand: ${a}(x + ${b})`,
        correct: diff === 'extension' ? `${c * a}x + ${Math.abs(c * b)}` : `${a}x + ${a * b}`,
        distractors: diff === 'extension'
          ? [`${c * a}x − ${Math.abs(c * b)}`, `${c * a}x − ${b}`, `${a}x + ${Math.abs(c * b)}`]
          : [`${a}x + ${b}`, `${a + b}x`, `${a}x + ${a + b}`],
        explanation: diff === 'extension'
          ? `${c} × ${a}x = ${c * a}x and ${c} × (−${b}) = +${Math.abs(c * b)}.`
          : `${a} × x + ${a} × ${b} = ${a}x + ${a * b}.`,
      });
    },
    (diff = 'standard') => {
      const a = randInt(3, 6);
      const x = randInt(2, 8);
      const b = randInt(2, 7);
      const rhs = (a - 1) * x + b;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Equations with Pronumerals on Both Sides (MA4-EQU-C-01)',
        advice: 'Collect pronumerals on one side and constants on the other, then verify by substitution.',
        prompt: `Solve: ${a}x + ${b} = x + ${rhs}`,
        correct: x,
        distractors: [x + 1, x - 1, Math.round((rhs + b) / a)],
        explanation: `Subtract x: ${a - 1}x + ${b} = ${rhs}. Subtract ${b}: ${a - 1}x = ${rhs - b}. Divide by ${a - 1}: x = ${x}.`,
      });
    },
    (diff = 'standard') => {
      const a = pick([2, 3, 4]);
      const x = randInt(2, 6);
      const c = a * x * x;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Quadratic Equations ax² = c (MA4-EQU-C-01)',
        advice: 'Divide by a first, then remember x² = k (k > 0) has TWO solutions: +√k and −√k!',
        prompt: `Solve: ${a}x² = ${c}`,
        correct: `x = ±${x}`,
        distractors: [`x = ${x} only`, `x = ±${x * x}`, `x = ${c / 2}`],
        explanation: `x² = ${c} ÷ ${a} = ${x * x}, so x = ${x} or x = −${x} (±${x}).`,
      });
    },
    ...fromBank([
      {
        difficulty: 'standard',
        subtopic: 'Zero Index Law (MA4-IND-C-01)',
        advice: 'Any non-zero base raised to the power of 0 equals 1 (a⁰ = 1).',
        prompt: 'Evaluate: 5 × 3⁰ + 7⁰',
        correct: '6',
        distractors: ['1', '0', '16'],
        explanation: '3⁰ = 1 and 7⁰ = 1, so 5 × 1 + 1 = 6.',
      },
    ]),
  ],
  'Length, Area & Volume': [
    (diff = 'standard') => {
      const d1 = randInt(4, 10) * 2;
      const d2 = randInt(3, 9);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Area of Kites, Rhombuses & Trapeziums (MA4-ARE-C-01)',
        advice: 'Area of kite or rhombus = ½ × x × y (half the product of the two diagonals).',
        prompt: `A rhombus has diagonals measuring ${d1} cm and ${d2} cm. What is its area?`,
        correct: `${(d1 * d2) / 2} cm²`,
        distractors: [`${d1 * d2} cm²`, `${d1 + d2} cm²`, `${2 * (d1 + d2)} cm²`],
        explanation: `A = ½ × ${d1} × ${d2} = ${(d1 * d2) / 2} cm².`,
      });
    },
    (diff = 'standard') => {
      const r = randInt(2, 6);
      const h = randInt(4, 10);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Volume of Cylinders (MA4-VOL-C-01)',
        advice: 'Volume of a cylinder = πr²h.',
        prompt: `Find the exact volume of a cylinder with radius ${r} cm and height ${h} cm (in terms of π):`,
        correct: `${r * r * h}π cm³`,
        distractors: [`${2 * r * h}π cm³`, `${r * h}π cm³`, `${2 * r * r * h}π cm³`],
        explanation: `V = π × ${r}² × ${h} = ${r * r * h}π cm³.`,
      });
    },
    (diff = 'standard') => {
      const r = pick([4, 6, 8, 10]);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Area of Sectors & Quadrants (MA4-ARE-C-01)',
        advice: 'Area of sector = (θ / 360) × πr². A quadrant has θ = 90° (¼ of a circle).',
        prompt: `What is the exact area of a QUADRANT (90° sector) of a circle with radius ${r} cm?`,
        correct: `${(r * r) / 4}π cm²`,
        distractors: [`${r * r}π cm²`, `${(r * r) / 2}π cm²`, `${2 * r}π cm²`],
        explanation: `A = (90/360) × πr² = ¼ × π × ${r}² = ${(r * r) / 4}π cm².`,
      });
    },
  ],
  'Pythagoras & Geometry': [
    (diff = 'standard') => {
      const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
      const [a, b, c] = pick(triples);
      return makeQuestion({
        difficulty: diff,
        subtopic: "Pythagoras' Theorem (MA4-PYT-C-01)",
        advice: 'When finding a shorter leg, subtract: a² = c² − b².',
        prompt: `A right-angled triangle has hypotenuse ${c} cm and one leg ${a} cm. Find the other leg:`,
        correct: `${b} cm`,
        distractors: [`${c - a} cm`, `${b + 2} cm`, `${c + a} cm`],
        explanation: `b² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}, so b = ${b} cm.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'standard',
        subtopic: 'Converse of Pythagoras & Triads (MA4-PYT-C-01)',
        advice: 'Check whether a² + b² = c² holds for the largest side c to test if a triangle is right-angled.',
        prompt: 'Which set of side lengths forms a Pythagorean triad (right-angled triangle)?',
        correct: '6, 8, 10',
        distractors: ['4, 5, 6', '5, 6, 8', '7, 8, 11'],
        explanation: '6² + 8² = 36 + 64 = 100 = 10², so (6, 8, 10) is a Pythagorean triad.',
      },
      {
        difficulty: 'standard',
        subtopic: 'Special Quadrilaterals (MA4-GEO-C-01)',
        advice: 'Revise properties of parallelograms, rectangles, rhombuses, squares, trapeziums, and kites.',
        prompt: 'Which quadrilateral ALWAYS has 4 equal sides AND diagonals intersecting at 90°, without requiring 90° corner angles?',
        correct: 'Rhombus',
        distractors: ['Rectangle', 'Trapezium', 'Parallelogram'],
        explanation: 'A rhombus has 4 equal sides and perpendicular bisecting diagonals (a square is a special rhombus with 90° corners).',
      },
      {
        difficulty: 'extension',
        subtopic: 'Angle Reasoning with Parallel Lines (MA4-ANG-C-01)',
        advice: 'Identify alternate, corresponding, or co-interior pairs to justify angle equality or parallel lines.',
        prompt: 'Two lines are cut by a transversal. Alternate interior angles measure 58° and 62°. Are the two lines parallel?',
        correct: 'No, because alternate interior angles must be equal for parallel lines',
        distractors: ['Yes, because 58° + 62° = 120°', 'Yes, because alternate angles can differ', 'Only if co-interior angles are equal'],
        explanation: 'For parallel lines, alternate interior angles must be equal (58° ≠ 62°).',
      },
    ]),
  ],
  'Data & Probability': [
    (diff = 'standard') => {
      const vals = [12, 14, 15, 16, 100];
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Effect of Outliers & Skewness (MA4-DAT-C-02)',
        advice: 'Outliers pull the MEAN strongly toward the extreme value, while the MEDIAN stays resistant.',
        prompt: `In the dataset ${vals.join(', ')}, which measure of centre is LEAST affected by the outlier 100?`,
        correct: 'Median (15)',
        distractors: ['Mean (31.4)', 'Range (88)', 'Sum (157)'],
        explanation: 'The median stays at 15, whereas the outlier 100 inflates the mean to 31.4.',
      });
    },
    (diff = 'standard') => {
      const trials = pick([50, 100, 200]);
      const hits = randInt(15, trials - 15);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Observed Relative Frequency (MA4-PRO-C-01)',
        advice: 'Observed (experimental) probability = number of successful outcomes ÷ total trials.',
        prompt: `A biased spinner lands on Blue ${hits} times in ${trials} spins. What is the observed relative frequency?`,
        correct: `${roundTo(hits / trials, 2).toFixed(2)}`,
        distractors: [`${roundTo(1 - hits / trials, 2).toFixed(2)}`, `${roundTo(trials / hits, 2)}`, `${hits}%`],
        explanation: `${hits} ÷ ${trials} = ${roundTo(hits / trials, 2).toFixed(2)}.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'standard',
        subtopic: 'Census vs Sample & Skewness (MA4-DAT-C-02)',
        advice: 'A long right tail means positively skewed; a long left tail means negatively skewed.',
        prompt: 'A histogram has most data clustered on the LEFT and a long tail stretching to the RIGHT. Its shape is:',
        correct: 'Positively skewed',
        distractors: ['Negatively skewed', 'Symmetrical', 'Uniform'],
        explanation: 'Skewness is named by the direction of the tail—a right tail is positively skewed.',
      },
    ]),
  ],
};

// ============================================================================
// STAGE 5: YEAR 9 (NSW Core & Paths, Pages 42–84)
// ============================================================================
const AU_Y9 = {
  'Financial Maths & Magnitude': [
    (diff = 'standard') => {
      const p = diff === 'simple' ? 1000 : pick([1500, 2000, 4000]);
      const r = pick([4, 5, 6]);
      const n = diff === 'extension' ? 4 : randInt(2, 3);
      const interest = p * (r / 100) * n;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Simple Interest I = Prn (MA5-FIN-C-01)',
        advice: 'Use I = Prn where P = principal, r = interest rate as decimal, n = number of time periods.',
        prompt: diff === 'extension'
          ? `$${p} earns $${interest} simple interest over ${n} years. What is the annual interest rate?`
          : `Find the simple interest (I = Prn) on $${p} at ${r}% p.a. for ${n} years:`,
        correct: diff === 'extension' ? `${r}%` : `$${interest}`,
        distractors: diff === 'extension'
          ? [`${r * 2}%`, `${roundTo(r / 2, 1)}%`, `${r + n}%`]
          : [`$${p + interest}`, `$${p * (r / 100)}`, `$${interest * 2}`],
        explanation: diff === 'extension'
          ? `r = I ÷ (Pn) = ${interest} ÷ (${p} × ${n}) = ${r / 100} = ${r}%.`
          : `I = ${p} × ${r / 100} × ${n} = $${interest}.`,
      });
    },
    (diff = 'standard') => {
      const rate = pick([24, 28, 30]);
      const hrs = randInt(4, 8);
      const mult = diff === 'simple' ? 1 : diff === 'extension' ? 2 : 1.5;
      const label = mult === 1 ? 'normal rate' : mult === 1.5 ? 'time-and-a-half (1.5×)' : 'double time (2×)';
      const pay = rate * hrs * mult;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Wages & Penalty Rates (MA5-FIN-C-01)',
        advice: 'Multiply base hourly rate × penalty multiplier (1.5 for time-and-a-half, 2 for double time) × hours.',
        prompt: `An employee’s normal rate is $${rate}/h. How much do they earn for ${hrs} hours at ${label}?`,
        correct: `$${pay}`,
        distractors: [`$${rate * hrs}`, `$${pay + rate}`, `$${rate * (hrs + mult)}`],
        explanation: `$${rate} × ${mult} × ${hrs} = $${pay}.`,
      });
    },
    (diff = 'standard') => {
      const coeff = roundTo(randInt(14, 92) / 10, 1);
      const exp = diff === 'simple' ? randInt(2, 4) : diff === 'extension' ? -randInt(2, 4) : randInt(3, 5);
      const val = exp > 0 ? Math.round(coeff * Math.pow(10, exp)) : (coeff * Math.pow(10, exp)).toFixed(Math.abs(exp) + 1);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Numbers of Any Magnitude & Scientific Notation (MA5-MAG-C-01)',
        advice: 'Write a × 10ⁿ with 1 ≤ a < 10; positive n for large numbers, negative n for decimals < 1.',
        prompt: `Express ${val} in scientific notation:`,
        correct: `${coeff} × 10^${exp}`,
        distractors: [`${coeff} × 10^${exp - 1}`, `${roundTo(coeff * 10, 4)} × 10^${exp - 1}`, `${coeff} × 10^${-exp}`],
        explanation: `Shifting the decimal point places ${coeff} between 1 and 10 → ${coeff} × 10^${exp}.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'extension',
        subtopic: 'Absolute & Percentage Error (MA5-MAG-C-01)',
        advice: 'Absolute error = ½ × precision (smallest division); Percentage error = (absolute error ÷ measurement) × 100%.',
        prompt: 'A scale measures to the nearest 1 cm. What is the absolute error of a 20 cm measurement?',
        correct: '±0.5 cm',
        distractors: ['±1 cm', '±0.1 cm', '±2.5%'],
        explanation: 'Absolute error = ½ × precision = ½ × 1 cm = ±0.5 cm.',
      },
    ]),
  ],
  'Algebra, Indices & Equations': [
    (diff = 'standard') => {
      const p = randInt(1, 5);
      const q = randInt(2, 6);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Binomial Products (MA5-ALG-C-01)',
        advice: 'Use distributive expansion for (x + a)(x + b) = x² + (a + b)x + ab.',
        prompt: diff === 'extension' ? `Factorise: x² + ${p + q}x + ${p * q}` : `Expand: (x + ${p})(x + ${q})`,
        correct: diff === 'extension' ? `(x + ${p})(x + ${q})` : `x² + ${p + q}x + ${p * q}`,
        distractors: diff === 'extension'
          ? [`(x + ${p * q})(x + 1)`, `(x − ${p})(x − ${q})`, `(x + ${p})(x − ${q})`]
          : [`x² + ${p * q}x + ${p + q}`, `x² + ${p + q}`, `2x + ${p + q}`],
        explanation: `Since ${p} + ${q} = ${p + q} and ${p} × ${q} = ${p * q}, (x + ${p})(x + ${q}) = x² + ${p + q}x + ${p * q}.`,
      });
    },
    (diff = 'standard') => {
      const base = pick([2, 3, 4, 5]);
      const n = randInt(1, 3);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Negative Indices (MA5-IND-C-01 / MA5-IND-P-01)',
        advice: 'Remember a⁻ⁿ = 1 / aⁿ (negative indices give reciprocals, NOT negative numbers!).',
        prompt: `Evaluate: ${base}^(−${n})`,
        correct: `1/${Math.pow(base, n)}`,
        distractors: [`−${Math.pow(base, n)}`, `−1/${Math.pow(base, n)}`, `${Math.pow(base, n)}`],
        explanation: `${base}^(−${n}) = 1 / ${base}^${n} = 1/${Math.pow(base, n)}.`,
      });
    },
    (diff = 'standard') => {
      const d = pick([2, 3, 4]);
      const x = randInt(2, 7);
      const b = randInt(1, 5);
      const rhs = (x + b) / 1; // keep clean: (x + b)/d = k
      const k = randInt(2, 6);
      const targetX = d * k - b;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Equations with Algebraic Fractions (MA5-EQU-C-01)',
        advice: 'Multiply both sides by the denominator first to clear the fraction.',
        prompt: `Solve: (x + ${b}) / ${d} = ${k}`,
        correct: targetX,
        distractors: [d * k + b, k * d, targetX + d],
        explanation: `Multiply by ${d}: x + ${b} = ${d * k}. Subtract ${b}: x = ${targetX}.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'extension',
        subtopic: 'Surds & Fractional Indices (Path: Adv MA5-IND-P-02)',
        advice: 'Simplify surds using √(ab) = √a × √b, pulling out the largest perfect square factor.',
        prompt: 'Simplify √72 into simplest surd form:',
        correct: '6√2',
        distractors: ['3√8', '8√3', '36√2'],
        explanation: '√72 = √(36 × 2) = √36 × √2 = 6√2.',
      },
    ]),
  ],
  'Linear & Non-Linear Relationships': [
    (diff = 'standard') => {
      const x1 = randInt(1, 5);
      const y1 = randInt(1, 5);
      const x2 = x1 + randInt(1, 4) * 2;
      const y2 = y1 + randInt(1, 4) * 2;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Midpoint & Gradient of an Interval (MA5-LIN-C-01)',
        advice: 'Midpoint M = ((x₁ + x₂)/2, (y₁ + y₂)/2); Gradient m = (y₂ − y₁)/(x₂ − x₁).',
        prompt: `Find the MIDPOINT of (${x1}, ${y1}) and (${x2}, ${y2}):`,
        correct: `(${(x1 + x2) / 2}, ${(y1 + y2) / 2})`,
        distractors: [`(${x2 - x1}, ${y2 - y1})`, `(${x1 + x2}, ${y1 + y2})`, `(${(x1 + x2) / 2}, ${y2 - y1})`],
        explanation: `M = ((${x1}+${x2})/2, (${y1}+${y2})/2) = (${(x1 + x2) / 2}, ${(y1 + y2) / 2}).`,
      });
    },
    (diff = 'standard') => {
      const m = pick([2, 3, -2, -4]);
      const perp = m > 0 ? `−1/${m}` : `1/${Math.abs(m)}`;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Parallel & Perpendicular Lines (MA5-LIN-C-02)',
        advice: 'Parallel lines have equal gradients (m₁ = m₂); perpendicular lines satisfy m₁ × m₂ = −1.',
        prompt: diff === 'simple'
          ? `A line has equation y = ${m}x + 5. What is the gradient of a PARALLEL line?`
          : `A line has gradient ${m}. What is the gradient of a PERPENDICULAR line?`,
        correct: diff === 'simple' ? m : perp,
        distractors: diff === 'simple' ? [`−${m}`, perp, 5] : [m, `${-m}`, `1/${m}`],
        explanation: diff === 'simple'
          ? `Parallel lines share the exact same gradient: ${m}.`
          : `Perpendicular gradients multiply to −1: (${m}) × (${perp}) = −1.`,
      });
    },
    (diff = 'standard') => {
      const k = randInt(2, 5);
      const x = randInt(2, 5);
      const y = k * x;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Direct & Inverse Variation (Path: Stn/Adv MA5-RAT-P-01)',
        advice: 'Direct variation: y = kx; Inverse variation: y = k/x.',
        prompt: `y is directly proportional to x (y = kx). When x = ${x}, y = ${y}. What is the constant k?`,
        correct: k,
        distractors: [k * x, y + x, roundTo(x / y, 2)],
        explanation: `k = y ÷ x = ${y} ÷ ${x} = ${k}.`,
      });
    },
  ],
  Trigonometry: [
    (diff = 'standard') => {
      const hyp = randInt(6, 15);
      const angle = pick([30, 45, 60]);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Right-Angled Trig Ratios (MA5-TRG-C-01)',
        advice: 'SOHCAHTOA: sin θ = Opp/Hyp, cos θ = Adj/Hyp, tan θ = Opp/Adj.',
        prompt: `In a right-angled triangle, Hypotenuse = ${hyp} cm and angle θ = ${angle}°. Which expression gives the OPPOSITE side?`,
        correct: `${hyp} × sin(${angle}°)`,
        distractors: [`${hyp} × cos(${angle}°)`, `${hyp} × tan(${angle}°)`, `${hyp} ÷ sin(${angle}°)`],
        explanation: `sin(θ) = Opp / Hyp → Opp = Hyp × sin(θ) = ${hyp} × sin(${angle}°).`,
      });
    },
    ...fromBank([
      {
        difficulty: 'standard',
        subtopic: 'Angles of Elevation & Depression (MA5-TRG-C-02)',
        advice: 'Angles of elevation and depression are ALWAYS measured from the HORIZONTAL line of sight.',
        prompt: 'An angle of depression from a cliff top to a boat is 28°. What is the angle of elevation from the boat to the cliff top?',
        correct: '28° (alternate interior angles)',
        distractors: ['62°', '152°', '56°'],
        explanation: 'Horizontal lines at top and bottom are parallel, making elevation and depression alternate interior angles (equal: 28°).',
      },
      {
        difficulty: 'standard',
        subtopic: 'True & Compass Bearings (MA5-TRG-C-02)',
        advice: 'True bearings are measured clockwise from North in 3 digits (000°T to 360°T).',
        prompt: 'Convert the compass bearing S30°W into a three-figure true bearing:',
        correct: '210°T',
        distractors: ['150°T', '030°T', '330°T'],
        explanation: 'South is 180°T; turning 30° towards West (clockwise) gives 180° + 30° = 210°T.',
      },
      {
        difficulty: 'extension',
        subtopic: '3D Trigonometry (Path: Stn/Adv MA5-TRG-P-01)',
        advice: 'Find a horizontal diagonal using Pythagoras first, then use the vertical right-angled triangle for height/angle.',
        prompt: 'To find the space diagonal of a cuboid (l × w × h), which expression works?',
        correct: '√(l² + w² + h²)',
        distractors: ['l + w + h', '√(l² + w²) + h', '√(l × w × h)'],
        explanation: 'Base diagonal² = l² + w², then space diagonal² = (l² + w²) + h².',
      },
    ]),
  ],
  'Area, Surface Area & Volume': [
    (diff = 'standard') => {
      const r = randInt(2, 5);
      const h = randInt(4, 9);
      const sa = 2 * r * r + 2 * r * h;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Surface Area of Cylinders (MA5-ARE-C-01)',
        advice: 'Closed cylinder surface area = 2πr² + 2πrh (two circular ends + curved rectangle).',
        prompt: `Find the exact total surface area of a closed cylinder with radius ${r} cm and height ${h} cm:`,
        correct: `${sa}π cm²`,
        distractors: [`${r * r * h}π cm²`, `${2 * r * h}π cm²`, `${r * r + 2 * r * h}π cm²`],
        explanation: `SA = 2π(${r}²) + 2π(${r})(${h}) = ${2 * r * r}π + ${2 * r * h}π = ${sa}π cm².`,
      });
    },
    (diff = 'standard') => {
      const baseArea = randInt(4, 10) * 3;
      const h = randInt(4, 9);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Volume of Pyramids & Cones (Path: Stn/Adv MA5-VOL-P-01)',
        advice: 'Volume of a pyramid or cone = ⅓ × Base Area × perpendicular height.',
        prompt: `A square-based pyramid has base area ${baseArea} cm² and perpendicular height ${h} cm. Find its volume:`,
        correct: `${(baseArea * h) / 3} cm³`,
        distractors: [`${baseArea * h} cm³`, `${(baseArea * h) / 2} cm³`, `${baseArea + h} cm³`],
        explanation: `V = ⅓ × A × h = ⅓ × ${baseArea} × ${h} = ${(baseArea * h) / 3} cm³.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'extension',
        subtopic: 'Surface Area of Spheres (Path: Stn/Adv MA5-ARE-P-01)',
        advice: 'Sphere surface area = 4πr²; Sphere volume = (4/3)πr³.',
        prompt: 'What is the exact surface area of a sphere with radius 3 cm?',
        correct: '36π cm²',
        distractors: ['9π cm²', '12π cm²', '27π cm²'],
        explanation: 'SA = 4πr² = 4π(3²) = 36π cm².',
      },
    ]),
  ],
  'Geometry, Circles & Networks': [
    (diff = 'standard') => {
      const k = randInt(2, 4);
      const s = randInt(3, 8);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Similar Figures & Scale Factors (MA5-GEO-C-01)',
        advice: 'In similar figures, matching angles are equal and matching lengths multiply by the same scale factor.',
        prompt: `Two polygons are similar with scale factor ${k}. If a side on the smaller shape is ${s} cm, what is the matching side on the larger shape?`,
        correct: `${s * k} cm`,
        distractors: [`${s + k} cm`, `${s * k * k} cm`, `${roundTo(s / k, 2)} cm`],
        explanation: `Multiply the original length by the scale factor: ${s} × ${k} = ${s * k} cm.`,
      });
    },
    (diff = 'extension') => {
      const v = randInt(4, 8);
      const f = randInt(3, 6);
      const e = v + f - 2;
      return makeQuestion({
        difficulty: diff,
        subtopic: "Networks & Euler's Formula (Path: Stn MA5-NET-P-01)",
        advice: "For any connected planar graph, Euler's formula states: v − e + f = 2.",
        prompt: `A connected planar network has ${v} vertices and ${f} faces. Using v − e + f = 2, how many edges does it have?`,
        correct: e,
        distractors: [v + f + 2, v + f, e - 1],
        explanation: `${v} − e + ${f} = 2 → e = ${v} + ${f} − 2 = ${e}.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'extension',
        subtopic: 'Congruence Tests (Path: Ext MA5-GEO-P-01)',
        advice: 'The 4 triangle congruence tests are SSS, SAS, AAS, and RHS (AAA proves similarity, NOT congruence!).',
        prompt: 'Which combination does NOT prove two triangles are congruent?',
        correct: 'AAA (three equal angles)',
        distractors: ['SSS (three equal sides)', 'SAS (two sides & included angle)', 'RHS (right angle, hypotenuse, side)'],
        explanation: 'AAA proves triangles are SIMILAR (same shape), not necessarily the same size (congruent).',
      },
    ]),
  ],
  'Data Analysis & Probability': [
    (diff = 'standard') => {
      const lq = randInt(12, 24);
      const iqr = randInt(6, 18);
      const uq = lq + iqr;
      return makeQuestion({
        difficulty: diff,
        subtopic: '5-Number Summary & IQR (MA5-DAT-C-01)',
        advice: 'IQR = Q₃ − Q₁ (Upper Quartile minus Lower Quartile), measuring the spread of the middle 50%.',
        prompt: `A dataset’s 5-number summary is: Min=${lq - 5}, Q₁=${lq}, Med=${lq + 4}, Q₃=${uq}, Max=${uq + 7}. Find the IQR:`,
        correct: iqr,
        distractors: [uq + 7 - (lq - 5), lq + 4, uq + lq],
        explanation: `IQR = Q₃ − Q₁ = ${uq} − ${lq} = ${iqr}.`,
      });
    },
    (diff = 'standard') => {
      const pA = pick([0.2, 0.3, 0.5]);
      const pB = pick([0.4, 0.5, 0.6]);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Multistage Probability (MA5-PRO-C-01)',
        advice: 'For independent multistage events, P(A and B) = P(A) × P(B).',
        prompt: `Events A and B are independent with P(A) = ${pA} and P(B) = ${pB}. Find P(A and B):`,
        correct: roundTo(pA * pB, 2).toFixed(2),
        distractors: [roundTo(pA + pB, 2).toFixed(2), roundTo(Math.abs(pA - pB), 2).toFixed(2), roundTo(pA / pB, 2).toFixed(2)],
        explanation: `${pA} × ${pB} = ${roundTo(pA * pB, 2).toFixed(2)}.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'standard',
        subtopic: 'Bivariate Data & Line of Best Fit (MA5-DAT-C-02)',
        advice: 'Interpolation predicts WITHIN known data values (more reliable); extrapolation predicts BEYOND known data.',
        prompt: 'Predicting a value OUTSIDE the range of recorded x-data using a line of best fit is called:',
        correct: 'Extrapolation',
        distractors: ['Interpolation', 'Causation', 'Standard deviation'],
        explanation: 'Extrapolation extends predictions beyond the observed data range and can be unreliable.',
      },
    ]),
  ],
};

// ============================================================================
// STAGE 5: YEAR 10 (NSW Core & Paths, Pages 42–84)
// ============================================================================
const AU_Y10 = {
  'Financial Maths & Magnitude': [
    (diff = 'standard') => {
      const pv = pick([2000, 4000, 5000]);
      const r = pick([4, 5, 10]);
      const n = 2;
      const fv = roundTo(pv * Math.pow(1 + r / 100, n), 2);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Compound Interest FV = PV(1 + r)ⁿ (MA5-FIN-C-02)',
        advice: 'Use FV = PV(1 + r)ⁿ for compound growth and S = V₀(1 − r)ⁿ for depreciation.',
        prompt: `$${pv} is invested at ${r}% p.a. compounded annually for ${n} years. Find the future value FV:`,
        correct: `$${fv.toFixed(2)}`,
        distractors: [`$${(pv + pv * (r / 100) * n).toFixed(2)}`, `$${(pv * (1 + r / 100)).toFixed(2)}`, `$${(fv + 50).toFixed(2)}`],
        explanation: `FV = ${pv} × (1.${r < 10 ? '0' + r : r})² = $${fv.toFixed(2)}.`,
      });
    },
    (diff = 'standard') => {
      const v0 = pick([10000, 20000, 30000]);
      const r = pick([10, 20]);
      const n = 2;
      const s = roundTo(v0 * Math.pow(1 - r / 100, n), 2);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Depreciation S = V₀(1 − r)ⁿ (MA5-FIN-C-02)',
        advice: 'In declining-balance depreciation, subtract the rate from 1 each period: S = V₀(1 − r)ⁿ.',
        prompt: `A car worth $${v0.toLocaleString('en-US')} depreciates by ${r}% p.a. What is its salvage value after ${n} years?`,
        correct: `$${s.toLocaleString('en-US')}`,
        distractors: [`$${(v0 - v0 * (r / 100) * n).toLocaleString('en-US')}`, `$${(v0 * (1 - r / 100)).toLocaleString('en-US')}`, `$${(v0 - s).toLocaleString('en-US')}`],
        explanation: `S = ${v0} × ${(1 - r / 100).toFixed(1)}² = $${s.toLocaleString('en-US')}.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'standard',
        subtopic: 'Significant Figures (MA5-MAG-C-01)',
        advice: 'Leading zeros do NOT count as significant figures; non-zero digits and zeros between/after decimals do.',
        prompt: 'Round 0.04782 to 2 significant figures:',
        correct: '0.048',
        distractors: ['0.05', '0.047', '0.04'],
        explanation: 'The first two significant digits are 4 and 7; since the next digit is 8, it rounds up to 0.048.',
      },
      {
        difficulty: 'extension',
        subtopic: 'Percentage Error (MA5-MAG-C-01)',
        advice: 'Percentage error = (Absolute Error ÷ Measurement) × 100%, where Absolute Error = ½ × smallest unit.',
        prompt: 'A length is measured as 50 cm to the nearest cm (absolute error 0.5 cm). What is the percentage error?',
        correct: '1%',
        distractors: ['0.5%', '2%', '5%'],
        explanation: '(0.5 ÷ 50) × 100% = 1%.',
      },
    ]),
  ],
  'Algebra, Indices & Equations': [
    (diff = 'standard') => {
      const a = randInt(2, 7);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Special Products (MA5-ALG-P-02)',
        advice: 'Memorise (a − b)(a + b) = a² − b² and (a ± b)² = a² ± 2ab + b².',
        prompt: diff === 'extension' ? `Factorise: x² − ${a * a}` : `Expand and simplify: (x + ${a})²`,
        correct: diff === 'extension' ? `(x − ${a})(x + ${a})` : `x² + ${2 * a}x + ${a * a}`,
        distractors: diff === 'extension'
          ? [`(x − ${a})²`, `(x + ${a})²`, `(x − ${a * a})(x + 1)`]
          : [`x² + ${a * a}`, `x² + ${a}x + ${a * a}`, `x² + ${2 * a}x + ${2 * a}`],
        explanation: diff === 'extension'
          ? `Difference of two squares: x² − ${a}² = (x − ${a})(x + ${a}).`
          : `(x + ${a})² = x² + 2(${a})x + ${a}² = x² + ${2 * a}x + ${a * a}.`,
      });
    },
    (diff = 'extension') => {
      const b = pick([2, 3, 5]);
      const p = randInt(2, 4);
      const val = Math.pow(b, p);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Logarithms (Path: Adv MA5-LOG-P-01)',
        advice: 'y = aˣ is equivalent to x = log_a(y). Use log laws: log(xy) = log x + log y.',
        prompt: `Evaluate: log_${b}(${val})`,
        correct: p,
        distractors: [b, val / b, p + 1],
        explanation: `Since ${b}^${p} = ${val}, log_${b}(${val}) = ${p}.`,
      });
    },
    (diff = 'extension') => {
      const c = randInt(2, 5);
      const k = randInt(1, 3);
      // P(x) = x^2 + kx + c -> P(2) = 4 + 2k + c
      const rem = 4 + 2 * k + c;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Polynomials & Remainder Theorem (Path: Adv/Ext MA5-POL-P-01)',
        advice: 'By the Remainder Theorem, dividing P(x) by (x − a) leaves remainder P(a).',
        prompt: `If P(x) = x² + ${k}x + ${c}, find the remainder when P(x) is divided by (x − 2):`,
        correct: rem,
        distractors: [4 - 2 * k + c, c, rem + 2],
        explanation: `Substitute x = 2: P(2) = 2² + ${k}(2) + ${c} = 4 + ${2 * k} + ${c} = ${rem}.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'extension',
        subtopic: 'Fractional Indices (Path: Adv MA5-IND-P-02)',
        advice: 'a^(m/n) = (ⁿ√a)ᵐ — take the n-th root first, then raise to power m.',
        prompt: 'Evaluate: 27^(2/3)',
        correct: '9',
        distractors: ['18', '3', '81'],
        explanation: '∛27 = 3, then 3² = 9.',
      },
      {
        difficulty: 'standard',
        subtopic: 'Simultaneous Equations (Path: Adv MA5-EQU-P-02)',
        advice: 'Solve by elimination or substitution, or find the intersection point of the two lines.',
        prompt: 'Solve simultaneously: y = 2x + 1 and y = x + 4. Find the intersection point:',
        correct: '(3, 7)',
        distractors: ['(4, 8)', '(2, 5)', '(3, 5)'],
        explanation: '2x + 1 = x + 4 → x = 3, then y = 3 + 4 = 7 → (3, 7).',
      },
    ]),
  ],
  'Linear, Non-Linear & Functions': [
    (diff = 'standard') => {
      const r = randInt(3, 9);
      const h = randInt(1, 5);
      const k = randInt(1, 5);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Circles on the Cartesian Plane (Path: Adv MA5-NLI-P-01)',
        advice: 'A circle with centre (a, b) and radius r has equation (x − a)² + (y − b)² = r².',
        prompt: `What are the centre and radius of (x − ${h})² + (y + ${k})² = ${r * r}?`,
        correct: `Centre (${h}, −${k}), radius ${r}`,
        distractors: [`Centre (−${h}, ${k}), radius ${r}`, `Centre (${h}, −${k}), radius ${r * r}`, `Centre (${h}, ${k}), radius ${r}`],
        explanation: `(x − ${h})² + (y − (−${k}))² = ${r}² gives centre (${h}, −${k}) and radius √${r * r} = ${r}.`,
      });
    },
    (diff = 'standard') => {
      const a = randInt(2, 4);
      const b = randInt(1, 6);
      const c = randInt(2, 5);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Function Notation f(x) (Path: Adv MA5-FNC-P-01)',
        advice: 'To find f(c), substitute c for x everywhere in the rule f(x).',
        prompt: `Given f(x) = ${a}x² − ${b}, find f(${c}):`,
        correct: a * c * c - b,
        distractors: [Math.pow(a * c, 2) - b, a * c * 2 - b, a * c * c + b],
        explanation: `f(${c}) = ${a}(${c})² − ${b} = ${a * c * c} − ${b} = ${a * c * c - b}.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'standard',
        subtopic: 'Exponential Curves & Asymptotes (MA5-NLI-C-02)',
        advice: 'For y = aˣ (a > 1), the y-intercept is (0, 1) and the x-axis (y = 0) is a horizontal asymptote.',
        prompt: 'What is the y-intercept and horizontal asymptote of y = 2ˣ?',
        correct: 'y-intercept (0, 1); asymptote y = 0',
        distractors: ['y-intercept (0, 2); asymptote x = 0', 'y-intercept (0, 0); asymptote y = 2', 'y-intercept (1, 0); asymptote y = 1'],
        explanation: 'At x = 0, 2⁰ = 1; as x → −∞, 2ˣ approaches 0 without touching it.',
      },
      {
        difficulty: 'extension',
        subtopic: 'Axis of Symmetry of a Parabola (Path: Adv MA5-NLI-P-01)',
        advice: 'For y = ax² + bx + c, the axis of symmetry is x = −b / (2a).',
        prompt: 'Find the axis of symmetry of the parabola y = 2x² − 12x + 5:',
        correct: 'x = 3',
        distractors: ['x = −3', 'x = 6', 'x = −6'],
        explanation: 'x = −(−12) / (2 × 2) = 12 / 4 = 3.',
      },
    ]),
  ],
  Trigonometry: [
    (diff = 'standard') => {
      const a = randInt(4, 10) * 2;
      const b = randInt(3, 9);
      const area = (a * b) / 4; // 0.5 * a * b * sin(30°) = ab / 4
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Area Rule ½ab sin C (Path: Stn/Adv MA5-TRG-P-01)',
        advice: 'Area of any triangle = ½ ab sin C, where C is the angle between sides a and b (recall sin 30° = 0.5).',
        prompt: `Find the area of triangle ABC with sides a = ${a} cm, b = ${b} cm, and included angle C = 30°:`,
        correct: `${area} cm²`,
        distractors: [`${(a * b) / 2} cm²`, `${a * b} cm²`, `${area + 4} cm²`],
        explanation: `Area = ½ × ${a} × ${b} × sin(30°) = ${(a * b) / 2} × 0.5 = ${area} cm².`,
      });
    },
    (diff = 'standard') => {
      const acute = randInt(18, 78);
      const obtuse = 180 - acute;
      const sinVal = roundTo(Math.sin((acute * Math.PI) / 180), 3);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Obtuse Angles in Trigonometry (Path: Adv MA5-TRG-P-02)',
        advice: 'In Quadrant II (90°–180°), sin(180° − A) = sin A (positive), while cos(180° − A) = −cos A.',
        prompt: `If sin(${acute}°) ≈ ${sinVal}, which obtuse angle ALSO has sine equal to ${sinVal}?`,
        correct: `${obtuse}°`,
        distractors: [`${90 + acute}°`, `${180 - acute - 10}°`, `${90 - acute}°`],
        explanation: `sin(180° − ${acute}°) = sin(${obtuse}°) = sin(${acute}°) ≈ ${sinVal}.`,
      });
    },
    (diff = 'standard') => {
      const adj = randInt(5, 14);
      const angle = pick([25, 35, 40, 50]);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Right-Angled Trig & Bearings (MA5-TRG-C-01 / C-02)',
        advice: 'Use SOHCAHTOA: tan(θ) = Opposite / Adjacent.',
        prompt: `From a point ${adj} m from a building’s base, the angle of elevation to the top is ${angle}°. Which expression gives the height?`,
        correct: `${adj} × tan(${angle}°)`,
        distractors: [`${adj} × sin(${angle}°)`, `${adj} ÷ tan(${angle}°)`, `${adj} × cos(${angle}°)`],
        explanation: `tan(${angle}°) = height / ${adj} → height = ${adj} × tan(${angle}°).`,
      });
    },
    ...fromBank([
      {
        difficulty: 'extension',
        subtopic: 'Exact Trig Values (Path: Adv MA5-TRG-P-02)',
        advice: 'Memorise exact values for 30°, 45°, 60°: sin 30°=½, cos 60°=½, tan 45°=1, sin 60°=√3/2.',
        prompt: 'What is the exact value of sin(30°) + tan(45°)?',
        correct: '1.5 (3/2)',
        distractors: ['1', '√3/2 + 1', '2'],
        explanation: 'sin(30°) = 0.5 and tan(45°) = 1, so 0.5 + 1 = 1.5.',
      },
      {
        difficulty: 'extension',
        subtopic: 'Sine & Cosine Rules (Path: Stn/Adv MA5-TRG-P-01)',
        advice: 'Use Sine Rule (a/sin A = b/sin B) for opposite side-angle pairs; Cosine Rule (c² = a²+b²−2ab cos C) for SAS or SSS.',
        prompt: 'In non-right triangle ABC, you know sides a = 8, b = 11, and included angle C = 50°. Which rule finds side c?',
        correct: 'Cosine rule (c² = a² + b² − 2ab cos C)',
        distractors: ['Sine rule', "Pythagoras' theorem", 'tan C = a / b'],
        explanation: 'Two sides and the included angle (SAS) uses the Cosine rule.',
      },
    ]),
  ],
  'Surface Area & Volume': [
    (diff = 'standard') => {
      const r = randInt(3, 6);
      const l = randInt(5, 10);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Curved Surface Area of Cones (Path: Stn/Adv MA5-ARE-P-01)',
        advice: 'Curved surface area of a cone = πrl (where l is the slant height); total SA = πr² + πrl.',
        prompt: `A cone has radius ${r} cm and slant height ${l} cm. Find its exact CURVED surface area:`,
        correct: `${r * l}π cm²`,
        distractors: [`${r * r * l}π cm²`, `${2 * r * l}π cm²`, `${r * l + r * r}π cm²`],
        explanation: `Curved SA = πrl = π × ${r} × ${l} = ${r * l}π cm².`,
      });
    },
    (diff = 'standard') => {
      const k = randInt(2, 4);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Similar Solids Area & Volume Ratios (Path: Ext MA5-GEO-P-01)',
        advice: 'If two solids have length ratio a : b, surface area ratio is a² : b² and volume ratio is a³ : b³.',
        prompt: `Two spheres have radii in the ratio 1 : ${k}. What is the ratio of their VOLUMES?`,
        correct: `1 : ${k * k * k}`,
        distractors: [`1 : ${k}`, `1 : ${k * k}`, `1 : ${3 * k}`],
        explanation: `Volume scales as the cube of the length ratio: 1³ : ${k}³ = 1 : ${k * k * k}.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'extension',
        subtopic: 'Volume of Spheres & Hemispheres (Path: Stn/Adv MA5-VOL-P-01)',
        advice: 'Sphere volume V = (4/3)πr³; hemisphere volume is half of that: (2/3)πr³.',
        prompt: 'Find the exact volume of a sphere with radius 3 cm:',
        correct: '36π cm³',
        distractors: ['12π cm³', '27π cm³', '108π cm³'],
        explanation: 'V = (4/3) × π × 3³ = (4/3) × 27π = 36π cm³.',
      },
    ]),
  ],
  'Geometry, Circles & Networks': [
    (diff = 'extension') => {
      const circAng = randInt(24, 68);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Circle Geometry Theorems (Path: Ext MA5-CIR-P-01)',
        advice: 'Key circle theorems: angle at centre = 2× angle at circumference; angle in semicircle = 90°; tangent ⊥ radius.',
        prompt: `An angle subtended by an arc at the circumference is ${circAng}°. What is the angle subtended by the same arc at the CENTRE?`,
        correct: `${circAng * 2}°`,
        distractors: [`${roundTo(circAng / 2, 1)}°`, `${circAng}°`, `${180 - circAng}°`],
        explanation: `Angle at the centre is twice the angle at the circumference standing on the same arc: 2 × ${circAng}° = ${circAng * 2}°.`,
      });
    },
    (diff = 'standard') => {
      const v = randInt(5, 10);
      const e = v + randInt(3, 8);
      const f = 2 - v + e;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Planar Graphs & Eulerian Networks (Path: Stn MA5-NET-P-01)',
        advice: "Euler's formula for connected planar graphs is v − e + f = 2.",
        prompt: `A connected planar network has ${v} vertices and ${e} edges. How many faces (f) does it have?`,
        correct: f,
        distractors: [f + 2, e - v, v + e - 2],
        explanation: `${v} − ${e} + f = 2 → f = 2 − ${v} + ${e} = ${f}.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'extension',
        subtopic: 'Tangent to a Circle (Path: Ext MA5-CIR-P-01)',
        advice: 'At the point of contact, a tangent to a circle is always perpendicular (90°) to the radius.',
        prompt: 'What angle does a tangent line make with the radius drawn to the point of contact?',
        correct: '90°',
        distractors: ['45°', '60°', '180°'],
        explanation: 'A tangent is always perpendicular (90°) to the radius at the point of tangency.',
      },
      {
        difficulty: 'standard',
        subtopic: 'Eulerian Trails & Circuits (Path: Stn MA5-NET-P-01)',
        advice: 'An Eulerian trail uses every edge exactly once (0 or 2 odd vertices); an Eulerian circuit returns to start (all vertices even degree).',
        prompt: 'When does a connected graph have an Eulerian CIRCUIT (visiting every edge once and returning to start)?',
        correct: 'Every vertex has an EVEN degree',
        distractors: ['Every vertex has an odd degree', 'It has exactly 4 odd vertices', 'It has no cycles'],
        explanation: 'An Eulerian circuit exists if and only if every vertex in the connected graph has even degree.',
      },
    ]),
  ],
  'Data Analysis & Probability': [
    (diff = 'standard') => {
      const total = 40;
      const aOnly = randInt(8, 14);
      const both = randInt(4, 10);
      const bOnly = randInt(6, 12);
      const neither = total - (aOnly + both + bOnly);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Venn Diagrams & Set Notation (Path: Adv MA5-PRO-P-01)',
        advice: 'A ∩ B = both A and B; A ∪ B = A or B (inclusive); A′ = complement (not A).',
        prompt: `In a Venn diagram of ${total} students: n(A only)=${aOnly}, n(A ∩ B)=${both}, n(B only)=${bOnly}, n(neither)=${neither}. Find P(A ∪ B):`,
        correct: `${aOnly + both + bOnly}/${total}`,
        distractors: [`${both}/${total}`, `${aOnly + bOnly}/${total}`, `${neither}/${total}`],
        explanation: `A ∪ B includes all in A or B: ${aOnly} + ${both} + ${bOnly} = ${aOnly + both + bOnly} out of ${total}.`,
      });
    },
    (diff = 'extension') => {
      const bTotal = randInt(15, 25);
      const both = randInt(6, 12);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Conditional Probability (Path: Adv MA5-PRO-P-01)',
        advice: 'Words like "given", "if", "of", and "knowing that" restrict the sample space to the given condition.',
        prompt: `Out of 50 people, ${bTotal} drink coffee, and ${both} of those coffee drinkers also drink tea. Find P(Tea | Coffee):`,
        correct: `${both}/${bTotal}`,
        distractors: [`${both}/50`, `${bTotal}/50`, `${bTotal - both}/${bTotal}`],
        explanation: `Restricting the sample space to the ${bTotal} coffee drinkers, ${both} drink tea → ${both}/${bTotal}.`,
      });
    },
    ...fromBank([
      {
        difficulty: 'standard',
        subtopic: 'Mutually Exclusive Events (Path: Adv MA5-PRO-P-01)',
        advice: 'Mutually exclusive events CANNOT occur together: P(A ∩ B) = 0.',
        prompt: 'Which pair of events is MUTUALLY EXCLUSIVE when rolling a single 6-sided dice?',
        correct: 'Rolling an EVEN number and rolling a 5',
        distractors: ['Rolling an EVEN number and rolling a number > 3', 'Rolling a prime number and rolling an odd number', 'Rolling < 4 and rolling 2'],
        explanation: '5 is odd, so you cannot roll both an even number and 5 on the same roll (intersection is empty).',
      },
    ]),
  ],
};

export const AU_QUESTION_POOLS = {
  'au-y7': AU_Y7,
  'au-y8': AU_Y8,
  'au-y9': AU_Y9,
  'au-y10': AU_Y10,
};
