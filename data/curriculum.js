/**
 * Unified Curriculum Registry:
 * - New Zealand: Te Mātaiaho (Years 9–13)
 * - Australia: NSW Mathematics K–10 (2022) (Years 7–10)
 */

import {
  randInt,
  pick,
  shuffle,
  roundTo,
  makeQuestion,
  fromBank,
  buildFromPool,
} from './question_helpers.js';

import {
  AU_YEARS,
  AU_TOPIC_ICONS,
  AU_TOPIC_DESCRIPTIONS,
  AU_DIFFICULTIES,
  AU_QUESTION_POOLS,
} from './curriculum_au.js';

import { NZ_EXTRA_POOLS } from './curriculum_nz_extra.js';
import { AU_EXTRA_POOLS } from './curriculum_au_extra.js';

export const SYLLABUS_YEARS = [
  {
    id: 'y9',
    label: 'Year 9',
    phase: 'Phase 4',
    subtitle: 'Proportional reasoning & patterns',
    topics: ['Number', 'Algebra', 'Measurement', 'Geometry', 'Statistics', 'Probability'],
  },
  {
    id: 'y10',
    label: 'Year 10',
    phase: 'Phase 4',
    subtitle: 'Generalising & abstract representations',
    topics: ['Number', 'Algebra', 'Measurement', 'Geometry', 'Statistics', 'Probability'],
  },
  {
    id: 'y11',
    label: 'Year 11',
    phase: 'Phase 5',
    subtitle: 'Holistic strands (Measurement & Geometry merged)',
    topics: ['Number', 'Algebra', 'Measurement and Geometry', 'Statistics', 'Probability'],
  },
  {
    id: 'y12',
    label: 'Year 12',
    phase: 'Phase 5',
    subtitle: 'Specialised disciplines: Mathematics & Statistics',
    topics: ['Mathematics', 'Statistics'],
  },
  {
    id: 'y13',
    label: 'Year 13',
    phase: 'Phase 5',
    subtitle: 'Advanced specialisation: Mathematics & Statistics',
    topics: ['Mathematics', 'Statistics'],
  },
];

export const TOPIC_ICONS = {
  Number: '🔢',
  Algebra: '📐',
  Measurement: '📏',
  Geometry: '🔷',
  'Measurement and Geometry': '📐',
  Statistics: '📊',
  Probability: '🎲',
  Mathematics: '∫',
};

export const NZ_TOPIC_DESCRIPTIONS = {
  y9: {
    Number: 'BEDMAS, integers, scientific notation, percentages & GST',
    Algebra: 'Linear rules, inequalities, factorising & substitution',
    Measurement: 'Pythagoras, circles, trapeziums, speed & unit conversions',
    Geometry: 'Parallel lines, polygon angles, bearings & transformations',
    Statistics: 'Mean, median, scatter plots, outliers & data displays',
    Probability: 'Sample spaces, complements, expected frequency & trials',
  },
  y10: {
    Number: 'Index laws, standard form, percentage change & rates',
    Algebra: 'Quadratics, equations both sides, gradients & rearranging',
    Measurement: 'Pythagoras, prisms, cylinders, sectors & scale factors',
    Geometry: 'Polygon angles, similar triangles, bearings & SOHCAHTOA',
    Statistics: 'Box plots, IQR, scatter plots, sampling & inference',
    Probability: 'Tree diagrams, two-way tables, Venn diagrams & replacement',
  },
  y11: {
    Number: 'Surds, significant figures, compound interest & growth/decay',
    Algebra: 'Quadratics, simultaneous equations, indices & exponentials',
    'Measurement and Geometry': 'SOHCAHTOA, 3D cones/spheres, circle theorems & accuracy',
    Statistics: 'Weighted means, box plots, scatter predictions & sampling bias',
    Probability: 'Two-way tables, conditional probability, independence & arrangements',
  },
  y12: {
    Mathematics: 'Logs, differentiation, integrals, sequences, radians & circles',
    Statistics: 'Normal z-scores, empirical rule, E(X), risk & confidence intervals',
  },
  y13: {
    Mathematics: 'Complex numbers, chain/product rule calculus, trig & integrals',
    Statistics: 'Binomial, Poisson, random variables, bootstrapping & intervals',
  },
};

export const DIFFICULTIES = [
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

const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));

// ============================================================================
// PHASE 1: YEARS 0–3
// ============================================================================
const Y0_3 = {
  Number: [
    (diff = 'standard') => {
      const a = diff === 'simple' ? randInt(10, 29) : diff === 'extension' ? randInt(35, 79) : randInt(12, 58);
      const b = diff === 'simple' ? randInt(10, 19) : diff === 'extension' ? randInt(25, 69) : randInt(11, 39);
      const ans = a + b;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Two-Digit Addition',
        advice: 'Practise adding tens first and then ones (place-value partitioning) for two-digit numbers.',
        prompt: `What is ${a} + ${b}?`,
        correct: ans,
        distractors: [ans + 10, ans - 1, ans - 10],
        explanation: `${a} + ${b}: add tens (${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10}) and ones (${a % 10} + ${b % 10}) = ${ans}.`,
      });
    },
    () => {
      const a = randInt(40, 95);
      const b = randInt(12, 38);
      const ans = a - b;
      return makeQuestion({
        subtopic: 'Two-Digit Subtraction',
        advice: 'Practise subtracting by counting back in tens and ones, or checking with addition.',
        prompt: `What is ${a} − ${b}?`,
        correct: ans,
        distractors: [ans + 10, ans - 2, a + b],
        explanation: `${a} − ${b} = ${ans} (check: ${ans} + ${b} = ${a}).`,
      });
    },
    () => {
      const a = randInt(2, 5);
      const b = randInt(2, 10);
      const ans = a * b;
      return makeQuestion({
        subtopic: 'Skip Counting & Early Multiplication',
        advice: 'Practise skip counting in 2s, 5s, and 10s to build fast equal-group multiplication.',
        prompt: `There are ${a} bags with ${b} apples in each bag. How many apples altogether?`,
        correct: ans,
        distractors: [a + b, ans + a, ans - b],
        explanation: `${a} groups of ${b} is ${a} × ${b} = ${ans}.`,
      });
    },
    () => {
      const h = randInt(1, 8);
      const t = randInt(0, 9);
      const o = randInt(1, 9);
      const num = h * 100 + t * 10 + o;
      return makeQuestion({
        subtopic: 'Place Value to 1,000',
        advice: 'Practise breaking 3-digit numbers into hundreds, tens, and ones.',
        prompt: `In the number ${num}, what is the value of the digit ${h}?`,
        correct: `${h * 100}`,
        distractors: [`${h * 10}`, `${h}`, `${h * 1000}`],
        explanation: `The ${h} is in the hundreds column, so its value is ${h * 100}.`,
      });
    },
    () => {
      const whole = randInt(4, 15) * 2;
      const ans = whole / 2;
      return makeQuestion({
        subtopic: 'Halves & Quarters',
        advice: 'Practise halving even numbers and splitting shapes or sets into 2 or 4 equal parts.',
        prompt: `What is half of ${whole}?`,
        correct: ans,
        distractors: [ans + 2, whole - 2, Math.floor(ans / 2)],
        explanation: `Half means sharing equally into 2 parts: ${whole} ÷ 2 = ${ans}.`,
      });
    },
  ],
  Algebra: [
    () => {
      const start = randInt(2, 15);
      const step = pick([2, 3, 5, 10]);
      const seq = [start, start + step, start + step * 2, start + step * 3];
      const ans = start + step * 4;
      return makeQuestion({
        subtopic: 'Number Patterns',
        advice: 'Practise finding the constant rule (how much is added each step) in growing number patterns.',
        prompt: `What comes next in the pattern: ${seq.join(', ')}, ___ ?`,
        correct: ans,
        distractors: [ans + step, ans - 1, seq[3] + 1],
        explanation: `Each number increases by ${step}, so ${seq[3]} + ${step} = ${ans}.`,
      });
    },
    () => {
      const a = randInt(4, 18);
      const ans = randInt(3, 15);
      const total = a + ans;
      return makeQuestion({
        subtopic: 'Missing Number Equations',
        advice: 'Practise balancing simple equations by counting on from the known number to the total.',
        prompt: `Find the missing number: ${a} + ___ = ${total}`,
        correct: ans,
        distractors: [a + total, ans + 1, ans - 1],
        explanation: `${a} + ${ans} = ${total}, because ${total} − ${a} = ${ans}.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Repeating Patterns',
        advice: 'Practise identifying the repeating core unit in colour, shape, and symbol patterns.',
        prompt: 'Look at the pattern: ▲ ● ■ ▲ ● ■ ▲ ● ___. What comes next?',
        correct: '■',
        distractors: ['▲', '●', '★'],
        explanation: 'The repeating unit is (▲ ● ■), so after ● comes ■.',
      },
      {
        subtopic: 'True or False Number Sentences',
        advice: 'Check both sides of the equals sign (=) to make sure they have the same total value.',
        prompt: 'Which number makes this sentence true: 7 + 5 = 9 + ___ ?',
        correct: '3',
        distractors: ['4', '12', '2'],
        explanation: '7 + 5 = 12, and 9 + 3 = 12, so both sides balance at 12.',
      },
    ]),
  ],
  Measurement: [
    () => {
      const m = randInt(2, 9);
      return makeQuestion({
        subtopic: 'Length Units (cm & m)',
        advice: 'Remember that 1 metre = 100 centimetres, and practise converting simple lengths.',
        prompt: `How many centimetres are in ${m} metres?`,
        correct: `${m * 100} cm`,
        distractors: [`${m * 10} cm`, `${m * 1000} cm`, `${m + 100} cm`],
        explanation: `1 metre = 100 cm, so ${m} m = ${m} × 100 = ${m * 100} cm.`,
      });
    },
    () => {
      const hr = randInt(1, 11);
      const mins = pick(['15', '30', '45']);
      const label = mins === '30' ? `half past ${hr}` : mins === '15' ? `quarter past ${hr}` : `quarter to ${hr === 12 ? 1 : hr + 1}`;
      return makeQuestion({
        subtopic: 'Telling Time',
        advice: 'Practise matching analogue clock phrases (half past, quarter past, quarter to) with digital times.',
        prompt: `What digital time matches "${label}"?`,
        correct: `${hr}:${mins}`,
        distractors: [`${hr === 12 ? 1 : hr + 1}:${mins}`, `${hr}:${mins === '30' ? '15' : '30'}`, `${mins}:${hr}`],
        explanation: `"${label}" is ${hr}:${mins}.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Calendar & Time Units',
        advice: 'Revise how many days are in a week and how many months are in a year.',
        prompt: 'How many days are in 2 full weeks?',
        correct: '14 days',
        distractors: ['10 days', '12 days', '20 days'],
        explanation: '1 week = 7 days, so 2 weeks = 7 + 7 = 14 days.',
      },
      {
        subtopic: 'Measuring Mass & Capacity',
        advice: 'Practise choosing the right everyday unit (grams/kilograms for mass, mL/L for liquids).',
        prompt: 'Which unit is best to measure the water inside a large bucket?',
        correct: 'Litres (L)',
        distractors: ['Kilometres (km)', 'Centimetres (cm)', 'Grams (g)'],
        explanation: 'Liquid capacity in a large container is measured in litres.',
      },
    ]),
  ],
  Geometry: [
    () => {
      const shapes = [
        { name: 'triangle', sides: 3 },
        { name: 'square', sides: 4 },
        { name: 'pentagon', sides: 5 },
        { name: 'hexagon', sides: 6 },
        { name: 'octagon', sides: 8 },
      ];
      const chosen = pick(shapes);
      return makeQuestion({
        subtopic: '2D Shape Properties',
        advice: 'Revise the number of sides and corners on common 2D shapes (triangle 3, quadrilateral 4, pentagon 5, hexagon 6, octagon 8).',
        prompt: `How many straight sides does a ${chosen.name} have?`,
        correct: chosen.sides,
        distractors: [chosen.sides + 1, chosen.sides - 1, chosen.sides + 2],
        explanation: `A ${chosen.name} is a 2D shape with ${chosen.sides} straight sides.`,
      });
    },
    ...fromBank([
      {
        subtopic: '3D Shape Properties',
        advice: 'Practise identifying faces, edges, and vertices on cubes, cylinders, cones, and spheres.',
        prompt: 'How many flat faces does a cube have?',
        correct: '6',
        distractors: ['4', '8', '12'],
        explanation: 'A cube (like a standard dice) has 6 square faces.',
      },
      {
        subtopic: '3D Shape Properties',
        advice: 'Compare curved surfaces vs flat faces on spheres, cones, and cylinders.',
        prompt: 'Which 3D shape has 2 flat circular faces and 1 curved surface?',
        correct: 'Cylinder',
        distractors: ['Cone', 'Sphere', 'Cube'],
        explanation: 'A cylinder (like a tin can) has 2 flat circular ends and 1 curved side.',
      },
      {
        subtopic: 'Symmetry',
        advice: 'Practise folding shapes mentally to test if both halves match exactly along a line of symmetry.',
        prompt: 'How many lines of symmetry does a square have?',
        correct: '4',
        distractors: ['2', '1', '8'],
        explanation: 'A square has 4 lines of symmetry: 1 vertical, 1 horizontal, and 2 diagonal.',
      },
      {
        subtopic: 'Turns & Directions',
        advice: 'Practise quarter turns (90°), half turns (180°), and left/right clockwise movements.',
        prompt: 'You face North and make a half turn. Which direction are you facing now?',
        correct: 'South',
        distractors: ['East', 'West', 'North'],
        explanation: 'A half turn (180°) turns you completely around from North to South.',
      },
      {
        subtopic: 'Turns & Directions',
        advice: 'Remember North → East → South → West goes clockwise.',
        prompt: 'You face North and make a quarter turn CLOCKWISE. Which way do you face?',
        correct: 'East',
        distractors: ['West', 'South', 'North'],
        explanation: 'Turning 90° clockwise from North points you East.',
      },
    ]),
  ],
  Statistics: [
    () => {
      const cats = randInt(4, 9);
      const dogs = randInt(5, 11);
      const birds = randInt(2, 6);
      return makeQuestion({
        subtopic: 'Reading Tally & Bar Data',
        advice: 'Practise counting frequencies carefully and comparing totals across categories.',
        prompt: `Class pets: Dogs = ${dogs}, Cats = ${cats}, Birds = ${birds}. How many pets were counted in total?`,
        correct: dogs + cats + birds,
        distractors: [dogs + cats, dogs + cats + birds + 2, Math.max(dogs, cats)],
        explanation: `Total = ${dogs} + ${cats} + ${birds} = ${dogs + cats + birds}.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Pictographs',
        advice: 'Always check the key on a pictograph to see how many items each picture represents.',
        prompt: 'In a pictograph, 1 star ★ = 2 books. If Mia has ★★★★, how many books did she read?',
        correct: '8 books',
        distractors: ['4 books', '6 books', '10 books'],
        explanation: '4 stars × 2 books per star = 8 books.',
      },
      {
        subtopic: 'Comparing Categories',
        advice: 'Practise finding the difference ("how many more") by subtracting the smaller category from the larger.',
        prompt: '11 students walk to school and 7 take the bus. How many MORE students walk than take the bus?',
        correct: '4',
        distractors: ['18', '5', '3'],
        explanation: '11 − 7 = 4 more students walk than take the bus.',
      },
      {
        subtopic: 'Sorting & Classifying',
        advice: 'Practise grouping objects by a shared feature such as colour, shape, or size.',
        prompt: 'Which question is best for collecting categorical data about your classmates?',
        correct: 'What is your favourite sport?',
        distractors: ['How tall is the Eiffel Tower?', 'What is 5 + 5?', 'Why is the sky blue?'],
        explanation: '"Favourite sport" sorts students into clear categories we can count.',
      },
    ]),
  ],
  Probability: [
    () => {
      const red = randInt(6, 10);
      const blue = randInt(1, 2);
      return makeQuestion({
        subtopic: 'Likely vs Unlikely',
        advice: 'Count how many of each colour are in the bag—more items means a higher chance of picking that colour.',
        prompt: `A bag has ${red} red marbles and ${blue} blue marble${blue > 1 ? 's' : ''}. Picking a RED marble without looking is:`,
        correct: 'Likely',
        distractors: ['Impossible', 'Unlikely', 'Certain'],
        explanation: `${red} out of ${red + blue} marbles are red, so picking red is likely (though not certain!).`,
      });
    },
    () => {
      const green = randInt(1, 2);
      const yellow = randInt(7, 11);
      return makeQuestion({
        subtopic: 'Likely vs Unlikely',
        advice: 'An event with only a few favourable items out of many is Unlikely (not Impossible, since it can still happen).',
        prompt: `A spinner has ${yellow} yellow sections and ${green} green section${green > 1 ? 's' : ''}. Landing on GREEN is:`,
        correct: 'Unlikely',
        distractors: ['Impossible', 'Likely', 'Certain'],
        explanation: `Only ${green} out of ${yellow + green} sections is green, so it is unlikely.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Chance Words',
        advice: 'Practise classifying everyday events as Impossible, Unlikely, Equally Likely, Likely, or Certain.',
        prompt: 'If you roll a normal 6-sided dice, rolling the number 9 is:',
        correct: 'Impossible',
        distractors: ['Certain', 'Likely', 'Equally likely'],
        explanation: 'A standard dice only has numbers 1 to 6, so rolling a 9 can never happen.',
      },
      {
        subtopic: 'Equally Likely Outcomes',
        advice: 'Think about whether every outcome has the exact same chance, like heads and tails on a fair coin.',
        prompt: 'You flip a fair coin once. What is the chance of getting Heads?',
        correct: 'Equally likely (half chance)',
        distractors: ['Impossible', 'Certain', 'Unlikely'],
        explanation: 'A fair coin has 2 equal sides (Heads and Tails), so both are equally likely.',
      },
      {
        subtopic: 'Certain Events',
        advice: 'An event is "Certain" only when it must happen every single time with no other possibility.',
        prompt: 'A bag contains ONLY green counters. Picking a green counter is:',
        correct: 'Certain',
        distractors: ['Likely', 'Unlikely', 'Impossible'],
        explanation: 'Since every counter in the bag is green, you are 100% certain to pick green.',
      },
    ]),
  ],
};

// ============================================================================
// PHASE 2: YEARS 4–6
// ============================================================================
const Y4_6 = {
  Number: [
    (diff = 'standard') => {
      const a = diff === 'simple' ? randInt(2, 5) : diff === 'extension' ? randInt(8, 15) : randInt(6, 12);
      const b = diff === 'simple' ? randInt(2, 5) : diff === 'extension' ? randInt(6, 14) : randInt(4, 12);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Times Tables & Division Facts',
        advice: 'Practise instant recall of multiplication and inverse division facts up to 12 × 12.',
        prompt: `What is ${a} × ${b}?`,
        correct: a * b,
        distractors: [a * b + a, a * b - b, a + b],
        explanation: `${a} × ${b} = ${a * b}.`,
      });
    },
    () => {
      const denom = pick([4, 5, 8, 10]);
      const num = randInt(1, denom - 1);
      const whole = denom * randInt(3, 9);
      const ans = (whole / denom) * num;
      return makeQuestion({
        subtopic: 'Fraction of a Whole Number',
        advice: 'To find a fraction of a quantity, divide by the denominator first, then multiply by the numerator.',
        prompt: `What is ${num}/${denom} of ${whole}?`,
        correct: ans,
        distractors: [whole / denom, ans + num, whole - ans],
        explanation: `1/${denom} of ${whole} is ${whole / denom}. Multiply by ${num} to get ${ans}.`,
      });
    },
    () => {
      const p = pick([10, 20, 25, 50]);
      const base = pick([40, 60, 80, 120, 200]);
      const ans = (p / 100) * base;
      return makeQuestion({
        subtopic: 'Simple Percentages',
        advice: 'Use benchmark percentages: 50% = half, 25% = quarter, 10% = divide by 10.',
        prompt: `What is ${p}% of ${base}?`,
        correct: ans,
        distractors: [base / 10, ans * 2, base - ans],
        explanation: `${p}% of ${base} = (${p}/100) × ${base} = ${ans}.`,
      });
    },
    () => {
      const a = roundTo(randInt(12, 65) / 10, 1);
      const b = roundTo(randInt(11, 38) / 10, 1);
      const ans = roundTo(a + b, 1);
      return makeQuestion({
        subtopic: 'Adding Decimals',
        advice: 'Line up the decimal points vertically before adding tenths and ones.',
        prompt: `Calculate ${a.toFixed(1)} + ${b.toFixed(1)}`,
        correct: ans.toFixed(1),
        distractors: [roundTo(ans + 1, 1).toFixed(1), roundTo(ans - 0.2, 1).toFixed(1), roundTo(a + b * 10, 1).toFixed(1)],
        explanation: `${a.toFixed(1)} + ${b.toFixed(1)} = ${ans.toFixed(1)}.`,
      });
    },
  ],
  Algebra: [
    () => {
      const m = randInt(2, 6);
      const c = randInt(1, 9);
      const n = randInt(3, 8);
      const ans = m * n + c;
      return makeQuestion({
        subtopic: 'Two-Step Equations & Rules',
        advice: 'Practise substituting the input into a rule (multiply first, then add) and working backwards.',
        prompt: `If the rule is "multiply by ${m}, then add ${c}", what is the output when the input is ${n}?`,
        correct: ans,
        distractors: [(n + c) * m, m + n + c, ans + m],
        explanation: `${m} × ${n} + ${c} = ${m * n} + ${c} = ${ans}.`,
      });
    },
    () => {
      const a = randInt(2, 5);
      const x = randInt(3, 9);
      const b = randInt(2, 8);
      const total = a * x + b;
      return makeQuestion({
        subtopic: 'Solving Simple Equations',
        advice: 'Undo the addition/subtraction first, then divide to find the unknown value.',
        prompt: `Solve for n: ${a}n + ${b} = ${total}`,
        correct: x,
        distractors: [x + 1, Math.round(total / a), total - b],
        explanation: `Subtract ${b}: ${a}n = ${total - b}. Divide by ${a}: n = ${x}.`,
      });
    },
    () => {
      const a = randInt(2, 8);
      const b = randInt(2, 5);
      const c = randInt(2, 6);
      const ans = a + b * c;
      return makeQuestion({
        subtopic: 'Order of Operations',
        advice: 'Always perform multiplication and division before addition and subtraction.',
        prompt: `Evaluate: ${a} + ${b} × ${c}`,
        correct: ans,
        distractors: [(a + b) * c, a * b + c, ans + 2],
        explanation: `Multiply first: ${b} × ${c} = ${b * c}. Then add ${a}: ${a} + ${b * c} = ${ans}.`,
      });
    },
  ],
  Measurement: [
    () => {
      const l = randInt(5, 14);
      const w = randInt(3, 9);
      return makeQuestion({
        subtopic: 'Area & Perimeter of Rectangles',
        advice: 'Area = length × width (square units), whereas Perimeter = sum of all 4 sides.',
        prompt: `A rectangle is ${l} cm long and ${w} cm wide. What is its AREA?`,
        correct: `${l * w} cm²`,
        distractors: [`${2 * (l + w)} cm²`, `${l + w} cm²`, `${l * w + 4} cm²`],
        explanation: `Area = ${l} × ${w} = ${l * w} cm². (Perimeter would be ${2 * (l + w)} cm.)`,
      });
    },
    () => {
      const l = randInt(4, 12);
      const w = randInt(3, 9);
      return makeQuestion({
        subtopic: 'Area & Perimeter of Rectangles',
        advice: 'Remember to add ALL four sides (2 × length + 2 × width) when finding perimeter.',
        prompt: `A rectangle has length ${l} m and width ${w} m. What is its PERIMETER?`,
        correct: `${2 * (l + w)} m`,
        distractors: [`${l * w} m`, `${l + w} m`, `${2 * l + w} m`],
        explanation: `Perimeter = ${l} + ${w} + ${l} + ${w} = ${2 * (l + w)} m.`,
      });
    },
    () => {
      const kg = pick([1.5, 2.4, 3.2, 4.5, 0.75]);
      return makeQuestion({
        subtopic: 'Metric Unit Conversions',
        advice: '1 kg = 1,000 g, 1 L = 1,000 mL, 1 km = 1,000 m. Multiply by 1,000 to convert to the smaller unit.',
        prompt: `Convert ${kg} kg into grams:`,
        correct: `${kg * 1000} g`,
        distractors: [`${kg * 100} g`, `${kg * 10} g`, `${kg / 1000} g`],
        explanation: `1 kg = 1,000 g, so ${kg} × 1,000 = ${kg * 1000} g.`,
      });
    },
  ],
  Geometry: [
    () => {
      const a = randInt(25, 80);
      return makeQuestion({
        subtopic: 'Angles on a Straight Line',
        advice: 'Angles on a straight line always add up to 180°.',
        prompt: `Two angles sit on a straight line. One angle is ${a}°. What is the other angle?`,
        correct: `${180 - a}°`,
        distractors: [`${90 - a > 0 ? 90 - a : a + 10}°`, `${360 - a}°`, `${180 - a - 10}°`],
        explanation: `180° − ${a}° = ${180 - a}°.`,
      });
    },
    () => {
      const angle = randInt(15, 85);
      return makeQuestion({
        subtopic: 'Angle Classification',
        advice: 'Revise angle types: acute (< 90°), right (= 90°), obtuse (90°–180°), straight (= 180°), reflex (> 180°).',
        prompt: `An angle measuring ${angle}° is called:`,
        correct: 'Acute',
        distractors: ['Obtuse', 'Right', 'Reflex'],
        explanation: `Any angle less than 90° is acute.`,
      });
    },
    () => {
      const angle = randInt(95, 175);
      return makeQuestion({
        subtopic: 'Angle Classification',
        advice: 'Revise angle types: acute (< 90°), right (= 90°), obtuse (90°–180°), straight (= 180°), reflex (> 180°).',
        prompt: `An angle measuring ${angle}° is called:`,
        correct: 'Obtuse',
        distractors: ['Acute', 'Right', 'Reflex'],
        explanation: `Any angle strictly between 90° and 180° is obtuse.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Triangle Types',
        advice: 'Equilateral = 3 equal sides; Isosceles = 2 equal sides; Scalene = 0 equal sides.',
        prompt: 'A triangle with TWO equal sides and TWO equal angles is called:',
        correct: 'Isosceles',
        distractors: ['Equilateral', 'Scalene', 'Right-angled'],
        explanation: 'An isosceles triangle has 2 equal sides and 2 equal base angles.',
      },
      {
        subtopic: 'Transformations',
        advice: 'Translation = slide, Reflection = flip, Rotation = turn.',
        prompt: 'Sliding a shape 4 units right and 2 units up without turning or flipping it is a:',
        correct: 'Translation',
        distractors: ['Reflection', 'Rotation', 'Enlargement'],
        explanation: 'A slide in a straight direction without changing orientation is a translation.',
      },
    ]),
  ],
  Statistics: [
    () => {
      const vals = [randInt(2, 5), randInt(6, 9), randInt(6, 9), randInt(10, 14), randInt(15, 20)].sort((a, b) => a - b);
      const range = vals[4] - vals[0];
      return makeQuestion({
        subtopic: 'Range & Median',
        advice: 'Order data from smallest to largest: Median is the middle value; Range = Maximum − Minimum.',
        prompt: `Find the RANGE of these scores: ${vals.join(', ')}`,
        correct: range,
        distractors: [vals[2], vals[4] + vals[0], range - 2],
        explanation: `Range = Max − Min = ${vals[4]} − ${vals[0]} = ${range}.`,
      });
    },
    () => {
      const nums = [4, 6, 8, 10, 12].map((x) => x + randInt(0, 3));
      const sum = nums.reduce((a, b) => a + b, 0);
      // Adjust last so mean is integer
      const rem = sum % 5;
      if (rem !== 0) nums[4] += 5 - rem;
      const total = nums.reduce((a, b) => a + b, 0);
      const mean = total / 5;
      return makeQuestion({
        subtopic: 'Calculating the Mean',
        advice: 'Mean = (Sum of all values) ÷ (Total number of values).',
        prompt: `What is the MEAN (average) of: ${nums.join(', ')}?`,
        correct: mean,
        distractors: [nums[2], mean + 2, total],
        explanation: `Sum = ${total}. Divide by 5 values: ${total} ÷ 5 = ${mean}.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Mode',
        advice: 'Mode is the value that appears MOst often in a dataset.',
        prompt: 'Find the MODE of: 3, 7, 5, 7, 9, 2, 7, 4',
        correct: '7',
        distractors: ['5', '5.5', '9'],
        explanation: '7 appears three times, more than any other number.',
      },
    ]),
  ],
  Probability: [
    () => {
      const red = randInt(2, 5);
      const blue = randInt(3, 7);
      const total = red + blue;
      return makeQuestion({
        subtopic: 'Basic Probability Fractions',
        advice: 'Probability = (Number of favourable outcomes) / (Total possible outcomes).',
        prompt: `A bag has ${red} red balls and ${blue} blue balls. What is the probability of picking a red ball?`,
        correct: `${red}/${total}`,
        distractors: [`${red}/${blue}`, `${blue}/${total}`, `1/${red}`],
        explanation: `There are ${red} red balls out of ${total} total balls, so P(red) = ${red}/${total}.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Dice Outcomes',
        advice: 'List all 6 equally likely outcomes {1, 2, 3, 4, 5, 6} and count how many match the event.',
        prompt: 'On a fair 6-sided dice, what is the probability of rolling an EVEN number?',
        correct: '3/6 (or 1/2)',
        distractors: ['1/6', '2/6', '4/6'],
        explanation: 'Even numbers are {2, 4, 6}, which is 3 out of 6 outcomes = 1/2.',
      },
      {
        subtopic: 'Complement of an Event',
        advice: 'The probabilities of an event happening and NOT happening always add up to 1.',
        prompt: 'The probability of rain today is 0.3. What is the probability it does NOT rain?',
        correct: '0.7',
        distractors: ['0.3', '1.3', '0.07'],
        explanation: '1 − 0.3 = 0.7.',
      },
    ]),
  ],
};

// ============================================================================
// PHASE 3: YEARS 7–8
// ============================================================================
const Y7_8 = {
  Number: [
    () => {
      const a = randInt(-12, -2);
      const b = randInt(3, 15);
      const ans = a + b;
      return makeQuestion({
        subtopic: 'Integer Operations',
        advice: 'Use a number line when adding and subtracting negative integers.',
        prompt: `Calculate: (${a}) + ${b}`,
        correct: ans,
        distractors: [a - b, -ans, ans + 2],
        explanation: `Starting at ${a} and moving ${b} units right lands on ${ans}.`,
      });
    },
    () => {
      const a = randInt(-9, -2);
      const b = randInt(-8, -2);
      return makeQuestion({
        subtopic: 'Multiplying Negatives',
        advice: 'Remember: multiplying two negative numbers gives a positive product.',
        prompt: `Calculate: (${a}) × (${b})`,
        correct: a * b,
        distractors: [-(a * b), a + b, Math.abs(a) + Math.abs(b)],
        explanation: `Negative × Negative = Positive, so (${a}) × (${b}) = ${a * b}.`,
      });
    },
    () => {
      const frac = pick([
        { f: '3/4', d: '0.75', p: '75%' },
        { f: '2/5', d: '0.4', p: '40%' },
        { f: '3/5', d: '0.6', p: '60%' },
        { f: '1/8', d: '0.125', p: '12.5%' },
        { f: '7/20', d: '0.35', p: '35%' },
      ]);
      return makeQuestion({
        subtopic: 'Fraction, Decimal & Percentage Conversions',
        advice: 'Convert fractions to percentages by scaling the denominator to 100 or dividing numerator by denominator.',
        prompt: `Convert the fraction ${frac.f} to a percentage:`,
        correct: frac.p,
        distractors: [`${parseFloat(frac.d) * 10}%`, `${100 - parseFloat(frac.p)}%`, `${parseFloat(frac.p) / 2}%`],
        explanation: `${frac.f} = ${frac.d} = ${frac.p}.`,
      });
    },
    () => {
      const r1 = randInt(2, 5);
      const r2 = randInt(1, 4);
      const mult = randInt(3, 8);
      const total = (r1 + r2) * mult;
      return makeQuestion({
        subtopic: 'Sharing in a Ratio',
        advice: 'Add the ratio parts to find total parts, divide the amount by total parts, then multiply each share.',
        prompt: `Share $${total} in the ratio ${r1} : ${r2}. What is the LARGER share?`,
        correct: `$${Math.max(r1, r2) * mult}`,
        distractors: [`$${Math.min(r1, r2) * mult}`, `$${total / 2}`, `$${mult}`],
        explanation: `Total parts = ${r1} + ${r2} = ${r1 + r2}. 1 part = $${total} ÷ ${r1 + r2} = $${mult}. Larger share = ${Math.max(r1, r2)} × $${mult} = $${Math.max(r1, r2) * mult}.`,
      });
    },
    () => {
      const a = randInt(2, 6);
      const b = randInt(2, 4);
      const c = randInt(1, 5);
      const ans = a + Math.pow(b, 2) * c;
      return makeQuestion({
        subtopic: 'Order of Operations with Powers',
        advice: 'Follow GEMA/BEDMAS: Brackets first, then Exponents (powers), then Multiplication/Division, then Addition/Subtraction.',
        prompt: `Evaluate: ${a} + ${b}² × ${c}`,
        correct: ans,
        distractors: [a + b * 2 * c, (a + b * b) * c, Math.pow(a + b, 2) * c],
        explanation: `Exponent first: ${b}² = ${b * b}. Multiply: ${b * b} × ${c} = ${b * b * c}. Add ${a}: ${ans}.`,
      });
    },
  ],
  Algebra: [
    () => {
      const a = randInt(3, 8);
      const b = randInt(2, 7);
      const c = randInt(2, 6);
      const d = randInt(1, 5);
      return makeQuestion({
        subtopic: 'Collecting Like Terms',
        advice: 'Only combine terms that have the exact same variable and power (keep numbers separate from x terms).',
        prompt: `Simplify: ${a}x + ${b} + ${c}x − ${d}`,
        correct: `${a + c}x + ${b - d}`,
        distractors: [`${a + c + b - d}x`, `${a + c}x + ${b + d}`, `${a * c}x + ${b - d}`],
        explanation: `Combine x terms: ${a}x + ${c}x = ${a + c}x. Combine constants: ${b} − ${d} = ${b - d}.`,
      });
    },
    () => {
      const a = randInt(2, 6);
      const b = randInt(1, 8);
      const c = randInt(2, 7);
      return makeQuestion({
        subtopic: 'Expanding Single Brackets',
        advice: 'Multiply the term outside the bracket by EVERY term inside the bracket.',
        prompt: `Expand: ${a}(x + ${b})`,
        correct: `${a}x + ${a * b}`,
        distractors: [`${a}x + ${b}`, `${a + b}x`, `${a}x + ${a + b}`],
        explanation: `${a} × x + ${a} × ${b} = ${a}x + ${a * b}.`,
      });
    },
    () => {
      const a = randInt(2, 6);
      const x = randInt(2, 10);
      const b = randInt(3, 12);
      const rhs = a * x - b;
      return makeQuestion({
        subtopic: 'Solving Two-Step Linear Equations',
        advice: 'Use inverse operations in reverse order: add/subtract the constant first, then divide by the coefficient.',
        prompt: `Solve for x: ${a}x − ${b} = ${rhs}`,
        correct: x,
        distractors: [x + 2, Math.round((rhs - b) / a), rhs + b],
        explanation: `Add ${b} to both sides: ${a}x = ${rhs + b}. Divide by ${a}: x = ${x}.`,
      });
    },
  ],
  Measurement: [
    () => {
      const b = randInt(4, 14);
      const h = randInt(3, 10);
      const area = (b * h) / 2;
      return makeQuestion({
        subtopic: 'Area of a Triangle',
        advice: 'Remember the triangle area formula is ½ × base × perpendicular height (don’t forget to halve!).',
        prompt: `Find the area of a triangle with base ${b} cm and height ${h} cm.`,
        correct: `${area} cm²`,
        distractors: [`${b * h} cm²`, `${b + h} cm²`, `${area * 4} cm²`],
        explanation: `Area = ½ × ${b} × ${h} = ${area} cm².`,
      });
    },
    () => {
      const l = randInt(3, 8);
      const w = randInt(2, 6);
      const h = randInt(2, 5);
      return makeQuestion({
        subtopic: 'Volume of Cuboids',
        advice: 'Volume of a rectangular prism = length × width × height (in cubic units).',
        prompt: `Find the volume of a box measuring ${l} cm × ${w} cm × ${h} cm.`,
        correct: `${l * w * h} cm³`,
        distractors: [`${2 * (l * w + w * h + l * h)} cm³`, `${l + w + h} cm³`, `${l * w} cm³`],
        explanation: `Volume = ${l} × ${w} × ${h} = ${l * w * h} cm³.`,
      });
    },
    () => {
      const r = randInt(4, 15);
      return makeQuestion({
        subtopic: 'Circle Radius & Diameter',
        advice: 'Diameter passes right across the circle through the centre, so Diameter = 2 × Radius.',
        prompt: `A circle has a radius of ${r} cm. What is its diameter?`,
        correct: `${2 * r} cm`,
        distractors: [`${r / 2} cm`, `${r * r} cm`, `${r + 2} cm`],
        explanation: `Diameter = 2 × radius = 2 × ${r} = ${2 * r} cm.`,
      });
    },
  ],
  Geometry: [
    () => {
      const a = randInt(35, 75);
      const b = randInt(35, 75);
      const c = 180 - a - b;
      return makeQuestion({
        subtopic: 'Angles in a Triangle',
        advice: 'Interior angles of any triangle always sum to 180°.',
        prompt: `Two angles in a triangle are ${a}° and ${b}°. What is the third angle?`,
        correct: `${c}°`,
        distractors: [`${a + b}°`, `${c + 10}°`, `${Math.abs(a - b)}°`],
        explanation: `180° − (${a}° + ${b}°) = 180° − ${a + b}° = ${c}°.`,
      });
    },
    () => {
      const a = randInt(70, 140);
      const b = randInt(80, 140);
      const c = 360 - a - b;
      return makeQuestion({
        subtopic: 'Angles Around a Point',
        advice: 'Angles meeting at a full point always add up to 360°.',
        prompt: `Three angles meet at a point: ${a}°, ${b}°, and x. What is x?`,
        correct: `${c}°`,
        distractors: [`${180 - a}°`, `${c + 20}°`, `${a + b}°`],
        explanation: `360° − (${a}° + ${b}°) = ${c}°.`,
      });
    },
    () => {
      const a = randInt(70, 110);
      const b = randInt(70, 110);
      const c = randInt(60, 100);
      const d = 360 - a - b - c;
      return makeQuestion({
        subtopic: 'Quadrilateral Angles',
        advice: 'Interior angles of any 4-sided quadrilateral add up to 360°.',
        prompt: `A quadrilateral has angles ${a}°, ${b}°, ${c}°, and y. Find y.`,
        correct: `${d}°`,
        distractors: [`${d + 10}°`, `${180 - c}°`, `${d - 15}°`],
        explanation: `360° − (${a}° + ${b}° + ${c}°) = ${d}°.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Coordinate Plane',
        advice: 'Always read coordinates in (x, y) order: horizontal first, then vertical.',
        prompt: 'Which quadrant contains the point (−4, 5)?',
        correct: 'Quadrant II (top-left)',
        distractors: ['Quadrant I (top-right)', 'Quadrant III (bottom-left)', 'Quadrant IV (bottom-right)'],
        explanation: 'Negative x (left) and positive y (up) places (−4, 5) in Quadrant II.',
      },
    ]),
  ],
  Statistics: [
    () => {
      const lq = randInt(10, 25);
      const iqr = randInt(8, 22);
      const uq = lq + iqr;
      return makeQuestion({
        subtopic: 'Box Plots & Quartiles',
        advice: 'In a box plot, the box covers the middle 50% of data from LQ (Q1) to UQ (Q3). IQR = UQ − LQ.',
        prompt: `If a dataset has Lower Quartile (LQ) = ${lq} and Upper Quartile (UQ) = ${uq}, what is the Interquartile Range (IQR)?`,
        correct: iqr,
        distractors: [lq + uq, roundTo((lq + uq) / 2, 1), iqr + 4],
        explanation: `IQR = UQ − LQ = ${uq} − ${lq} = ${iqr}.`,
      });
    },
    () => {
      const a = randInt(4, 9);
      const b = a + randInt(2, 5);
      const c = b + randInt(2, 5);
      const d = c + randInt(2, 5);
      const e = d + randInt(2, 6);
      return makeQuestion({
        subtopic: 'Median & Range',
        advice: 'Order values from smallest to largest: Median is the middle number; Range = Max − Min.',
        prompt: `Find the MEDIAN of these ordered numbers: ${a}, ${b}, ${c}, ${d}, ${e}`,
        correct: c,
        distractors: [e - a, b, d],
        explanation: `The middle (3rd) value of the 5 ordered numbers is ${c}.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'PPDAC Statistical Enquiry Cycle',
        advice: 'Revise the 5 PPDAC stages: Problem, Plan, Data, Analysis, Conclusion.',
        prompt: 'In the PPDAC enquiry cycle, what does the "P" in the second step stand for?',
        correct: 'Plan',
        distractors: ['Predict', 'Plot', 'Population'],
        explanation: 'PPDAC stands for Problem, Plan, Data, Analysis, Conclusion.',
      },
      {
        subtopic: 'Misleading Graphs',
        advice: 'Check vertical axes for non-zero starts, uneven scales, and missing labels.',
        prompt: 'Why can a bar graph whose y-axis starts at 50 instead of 0 be misleading?',
        correct: 'It exaggerates small differences between bars',
        distractors: ['It hides the mode', 'It changes the median', 'It makes bars wider'],
        explanation: 'A truncated y-axis makes small differences look huge visually.',
      },
    ]),
  ],
  Probability: [
    () => {
      const n = pick([6, 8, 10]);
      return makeQuestion({
        subtopic: 'Sample Space Size',
        advice: 'For two independent events, multiply the number of outcomes in the first by the number in the second.',
        prompt: `You flip a fair coin (2 outcomes) and spin a ${n}-section spinner. How many outcomes are in the sample space?`,
        correct: 2 * n,
        distractors: [2 + n, n * n, n],
        explanation: `2 × ${n} = ${2 * n} total possible outcomes.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Two-Stage Probability',
        advice: 'Multiply probabilities along branches of a tree diagram for "AND" events.',
        prompt: 'You flip two fair coins. What is the probability of getting TWO Heads (HH)?',
        correct: '1/4',
        distractors: ['1/2', '1/3', '3/4'],
        explanation: 'Outcomes are {HH, HT, TH, TT}, so HH is 1 out of 4 = 1/4.',
      },
      {
        subtopic: 'Experimental vs Theoretical Probability',
        advice: 'Relative frequency = (number of times event occurred) ÷ (total number of trials).',
        prompt: 'A drawing pin is tossed 50 times and lands point-up 32 times. What is the experimental probability of point-up?',
        correct: '32/50 (0.64)',
        distractors: ['18/50 (0.36)', '1/2 (0.50)', '32/100 (0.32)'],
        explanation: 'Experimental probability = 32 ÷ 50 = 0.64.',
      },
    ]),
  ],
};

// ============================================================================
// PHASE 4: YEAR 9 (Directly from Te Mātaiaho Pages 32–46)
// ============================================================================
const Y9 = {
  Number: [
    (diff = 'standard') => {
      const coeff =
        diff === 'simple'
          ? randInt(2, 9)
          : diff === 'extension'
            ? roundTo(randInt(105, 995) / 100, 2)
            : roundTo(randInt(15, 95) / 10, 1);
      const exp = diff === 'simple' ? randInt(2, 3) : diff === 'extension' ? randInt(4, 7) : randInt(2, 5);
      const val = Math.round(coeff * Math.pow(10, exp));
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Scientific Notation (Positive Powers)',
        advice: 'Practise writing numbers as a × 10ᵏ where 1 ≤ a < 10 and k counts decimal shifts.',
        prompt: `Write ${val.toLocaleString('en-US')} in scientific notation:`,
        correct: `${coeff} × 10^${exp}`,
        distractors: [`${coeff} × 10^${exp - 1}`, `${roundTo(coeff * 10, 4)} × 10^${exp - 1}`, `${coeff} × 10^${exp + 1}`],
        explanation: `Move the decimal point ${exp} places left to get ${coeff} between 1 and 10: ${coeff} × 10^${exp}.`,
      });
    },
    (diff = 'standard') => {
      const base = diff === 'simple' ? randInt(2, 5) : diff === 'extension' ? randInt(6, 12) : randInt(2, 10);
      const cube = Math.pow(base, 3);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Cube Roots & Exponents',
        advice: 'Learn cube numbers up to 1,000 (2³=8, 3³=27, ..., 10³=1000) and connect ∛(n³) = n.',
        prompt: `What is ∛${cube}? (the cube root of ${cube})`,
        correct: base,
        distractors: [base + 1, Math.round(cube / 3), base * base],
        explanation: `Since ${base}³ = ${base} × ${base} × ${base} = ${cube}, ∛${cube} = ${base}.`,
      });
    },
    (diff = 'standard') => {
      const a = diff === 'simple' ? randInt(2, 3) : diff === 'extension' ? randInt(3, 8) : randInt(2, 6);
      const b = diff === 'simple' ? randInt(1, 3) : diff === 'extension' ? randInt(2, 6) : randInt(1, 5);
      const c = diff === 'simple' ? randInt(1, 3) : diff === 'extension' ? randInt(4, 12) : randInt(2, 4);
      const ans = a * Math.pow(b + 1, 2) - c;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Order of Operations (GEMA)',
        advice: 'Use GEMA: Grouped operations first, then Exponents, Multiplicative, Additive.',
        prompt: `Evaluate using order of operations: ${a} × (${b} + 1)² − ${c}`,
        correct: ans,
        distractors: [a * (b + 1) * 2 - c, Math.pow(a * (b + 1), 2) - c, ans + c * 2],
        explanation: `Grouped: (${b}+1)=${b + 1}. Exponent: ${b + 1}²=${(b + 1) ** 2}. Multiply: ${a}×${(b + 1) ** 2}=${a * (b + 1) ** 2}. Subtract ${c}: ${ans}.`,
      });
    },
    (diff = 'standard') => {
      const a = diff === 'simple' ? -randInt(2, 10) : diff === 'extension' ? -randInt(18, 48) : -randInt(12, 36);
      const b = diff === 'simple' ? pick([2, 3, 4, 5]) : diff === 'extension' ? pick([-6, -7, -8, -9]) : pick([-2, -3, -4, 3, 4, 6]);
      const prod = a * b;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Integer Multiplication & Division',
        advice: 'Remember sign rules for integers: same signs give positive, opposite signs give negative.',
        prompt: `Calculate: (${prod}) ÷ (${b})`,
        correct: a,
        distractors: [-a, a + 2, prod - b],
        explanation: `Since (${b}) × (${a}) = ${prod}, (${prod}) ÷ (${b}) = ${a}.`,
      });
    },
    (diff = 'standard') => {
      const pct = diff === 'simple' ? pick([10, 25, 50]) : diff === 'extension' ? pick([15, 35, 45]) : pick([10, 20, 25, 40]);
      const orig = diff === 'simple' ? pick([20, 40, 60, 80]) : diff === 'extension' ? pick([120, 160, 240, 300]) : pick([40, 50, 60, 80, 120, 150]);
      const part = roundTo((pct / 100) * orig, 2);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Finding Original Amount from Percentage',
        advice: 'Set up an equation or bar model: if p% of the original amount is X, find 1% (or 10%) first, then scale to 100%.',
        prompt: `${pct}% of an amount is ${part}. What is the ORIGINAL amount?`,
        correct: orig,
        distractors: [roundTo((pct / 100) * part, 2), part * 2, orig + part],
        explanation: `If ${pct}% = ${part}, then 100% = ${part} ÷ ${pct / 100} = ${orig}.`,
      });
    },
    (diff = 'standard') => {
      const price = diff === 'simple' ? pick([100, 200, 400]) : diff === 'extension' ? pick([120, 180, 260, 340]) : pick([100, 200, 300, 400, 600]);
      const gst = roundTo(price * 0.15, 2);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Financial Maths (GST & Simple Interest)',
        advice: 'In NZ, GST is 15%. Find 10% + 5% (half of 10%), or multiply by 0.15.',
        prompt: `Find 15% GST on $${price}:`,
        correct: `$${gst}`,
        distractors: [`$${roundTo(price * 0.1, 2)}`, `$${roundTo(price + gst, 2)}`, `$${roundTo(price * 0.2, 2)}`],
        explanation: `10% of $${price} = $${roundTo(price * 0.1, 2)}, 5% = $${roundTo(price * 0.05, 2)}, so 15% GST = $${gst}.`,
      });
    },
  ],
  Algebra: [
    (diff = 'standard') => {
      const a = diff === 'simple' ? randInt(2, 3) : diff === 'extension' ? randInt(4, 9) : randInt(2, 6);
      const b = diff === 'simple' ? randInt(1, 3) : diff === 'extension' ? randInt(3, 8) : randInt(1, 5);
      const c = diff === 'simple' ? 1 : diff === 'extension' ? randInt(3, 6) : randInt(2, 5);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Factorising Expressions',
        advice: 'Find the Highest Common Factor (HCF) of all terms and place it outside the bracket.',
        prompt: `Factorise fully: ${a * c}x + ${a * b * c}`,
        correct: `${a * c}(x + ${b})`,
        distractors: [`${a}(${c}x + ${b * c})`, `${a * c}(x + ${a * b * c})`, `${c}(${a}x + ${b})`],
        explanation: `The HCF of ${a * c}x and ${a * b * c} is ${a * c}, giving ${a * c}(x + ${b}).`,
      });
    },
    (diff = 'standard') => {
      const m = diff === 'simple' ? randInt(1, 5) : diff === 'extension' ? -randInt(2, 8) : randInt(-5, 6) || 3;
      const c = diff === 'simple' ? randInt(1, 6) : randInt(-8, 9);
      const sign = c >= 0 ? `+ ${c}` : `− ${Math.abs(c)}`;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Linear Relationships (y = mx + c)',
        advice: 'In y = mx + c, m is always the gradient (rate of change) and c is the y-intercept.',
        prompt: `For the line y = ${m}x ${sign}, what is the GRADIENT (slope)?`,
        correct: m,
        distractors: [c, -m, m + c],
        explanation: `Comparing with y = mx + c, the coefficient of x is m = ${m}.`,
      });
    },
    (diff = 'standard') => {
      const a = diff === 'simple' ? 2 : diff === 'extension' ? randInt(4, 8) : randInt(2, 5);
      const x = diff === 'simple' ? randInt(2, 5) : diff === 'extension' ? randInt(5, 12) : randInt(2, 8);
      const b = diff === 'simple' ? randInt(1, 4) : diff === 'extension' ? randInt(5, 14) : randInt(1, 7);
      const rhs = a * x + b;
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Linear Inequalities',
        advice: 'Solve linear inequalities with positive coefficients just like equations, keeping the inequality sign.',
        prompt: `Solve the inequality: ${a}x + ${b} > ${rhs}`,
        correct: `x > ${x}`,
        distractors: [`x < ${x}`, `x > ${x + b}`, `x = ${x}`],
        explanation: `Subtract ${b}: ${a}x > ${rhs - b}. Divide by ${a}: x > ${x}.`,
      });
    },
    () => {
      const x = randInt(2, 5);
      const y = randInt(1, 4);
      const ans = 2 * x * x + 3 * y;
      return makeQuestion({
        subtopic: 'Substituting into Formulae',
        advice: 'Substitute numbers carefully inside brackets and follow GEMA (powers before multiplication).',
        prompt: `Find the value of 2x² + 3y when x = ${x} and y = ${y}:`,
        correct: ans,
        distractors: [Math.pow(2 * x, 2) + 3 * y, 2 * x * 2 + 3 * y, ans + 4],
        explanation: `2(${x})² + 3(${y}) = 2(${x * x}) + ${3 * y} = ${2 * x * x} + ${3 * y} = ${ans}.`,
      });
    },
    () => {
      const c = randInt(1, 7);
      const n = randInt(4, 7);
      return makeQuestion({
        subtopic: 'Non-Linear Patterns',
        advice: 'Look at second differences or compare terms against square numbers (1, 4, 9, 16, 25...).',
        prompt: `A pattern follows y = x² + ${c}. What is y when x = ${n}?`,
        correct: n * n + c,
        distractors: [2 * n + c, Math.pow(n + c, 2), n * n - c],
        explanation: `y = ${n}² + ${c} = ${n * n} + ${c} = ${n * n + c}.`,
      });
    },
  ],
  Measurement: [
    () => {
      const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]];
      const [a, b, c] = pick(triples);
      return makeQuestion({
        subtopic: "Pythagoras' Theorem",
        advice: 'Use a² + b² = c² where c is always the longest side (hypotenuse) opposite the right angle.',
        prompt: `A right-angled triangle has shorter sides ${a} cm and ${b} cm. Find the hypotenuse:`,
        correct: `${c} cm`,
        distractors: [`${a + b} cm`, `${c + 2} cm`, `${a * a + b * b} cm`],
        explanation: `c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, so c = √${c * c} = ${c} cm.`,
      });
    },
    () => {
      const speed = pick([40, 50, 60, 80, 100]);
      const time = pick([2, 3, 4, 2.5]);
      return makeQuestion({
        subtopic: 'Speed, Distance & Time',
        advice: 'Use Distance = Speed × Time, Speed = Distance ÷ Time, and check units match.',
        prompt: `A car travels at ${speed} km/h for ${time} hours. How far does it travel?`,
        correct: `${speed * time} km`,
        distractors: [`${roundTo(speed / time, 1)} km`, `${speed + time} km`, `${speed * time * 2} km`],
        explanation: `Distance = Speed × Time = ${speed} × ${time} = ${speed * time} km.`,
      });
    },
    () => {
      const r = randInt(3, 9);
      return makeQuestion({
        subtopic: 'Circumference & Area of Circles',
        advice: 'Circumference = 2πr (or πd), whereas Area = πr². Leave in terms of π or use π ≈ 3.14.',
        prompt: `What is the exact AREA of a circle with radius ${r} cm (in terms of π)?`,
        correct: `${r * r}π cm²`,
        distractors: [`${2 * r}π cm²`, `${r}π cm²`, `${4 * r * r}π cm²`],
        explanation: `Area = πr² = π × ${r}² = ${r * r}π cm².`,
      });
    },
    () => {
      const a = randInt(5, 10);
      const b = randInt(7, 14);
      const h = randInt(4, 8);
      const area = ((a + b) / 2) * h;
      return makeQuestion({
        subtopic: 'Area of Trapeziums & Parallelograms',
        advice: 'Area of trapezium = ½(a + b) × h, where a and b are the parallel sides.',
        prompt: `Find the area of a trapezium with parallel sides ${a} cm and ${b} cm, and height ${h} cm:`,
        correct: `${area} cm²`,
        distractors: [`${(a + b) * h} cm²`, `${a * b * h} cm²`, `${area + h} cm²`],
        explanation: `Area = ½(${a} + ${b}) × ${h} = ${(a + b) / 2} × ${h} = ${area} cm².`,
      });
    },
  ],
  Geometry: [
    () => {
      const ang = randInt(42, 128);
      return makeQuestion({
        subtopic: 'Parallel Lines & Transversals',
        advice: 'Revise angle rules: Alternate (Z-angles) are equal, Corresponding (F-angles) are equal, Co-interior (C-angles) sum to 180°.',
        prompt: `Two parallel lines are cut by a transversal. A pair of CO-INTERIOR angles are ${ang}° and x. Find x:`,
        correct: `${180 - ang}°`,
        distractors: [`${ang}°`, `${90 - ang > 0 ? 90 - ang : ang - 20}°`, `${360 - ang}°`],
        explanation: `Co-interior angles between parallel lines sum to 180°: 180° − ${ang}° = ${180 - ang}°.`,
      });
    },
    () => {
      const ang = randInt(35, 135);
      return makeQuestion({
        subtopic: 'Parallel Lines & Transversals',
        advice: 'Remember Alternate angles ("Z" shape) and Corresponding angles ("F" shape) between parallel lines are equal.',
        prompt: `A transversal cuts two parallel lines. If one angle is ${ang}°, what is its ALTERNATE interior angle?`,
        correct: `${ang}°`,
        distractors: [`${180 - ang}°`, `${ang + 10}°`, `${roundTo(ang / 2, 1)}°`],
        explanation: `Alternate interior angles on parallel lines are equal (${ang}°).`,
      });
    },
    () => {
      const x = randInt(1, 8);
      const y = randInt(2, 9);
      return makeQuestion({
        subtopic: '2D Transformations in XY Plane',
        advice: 'For reflection across the y-axis, (x, y) becomes (−x, y); across the x-axis, (x, y) becomes (x, −y).',
        prompt: `The point (${x}, ${y}) is reflected across the y-axis. What are its new coordinates?`,
        correct: `(−${x}, ${y})`,
        distractors: [`(${x}, −${y})`, `(−${x}, −${y})`, `(${y}, ${x})`],
        explanation: `Reflecting across the y-axis flips the x-coordinate sign: (${x}, ${y}) → (−${x}, ${y}).`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Parts of a Circle',
        advice: 'Revise circle vocabulary: radius, diameter, chord (line joining two points on the edge), circumference.',
        prompt: 'A straight line segment joining ANY two points on a circle’s circumference (not necessarily through the centre) is a:',
        correct: 'Chord',
        distractors: ['Radius', 'Tangent', 'Sector'],
        explanation: 'A chord connects two points on a circle; a diameter is the longest chord passing through the centre.',
      },
      {
        subtopic: 'Compass Directions & Bearings',
        advice: 'N30°W means start facing North, then turn 30° towards West.',
        prompt: 'A hiker walks in the direction N45°E. Which compass direction is this halfway between?',
        correct: 'North and East',
        distractors: ['North and West', 'South and East', 'South and West'],
        explanation: 'N45°E turns 45° from North toward East (Northeast).',
      },
    ]),
  ],
  Statistics: [
    () => {
      const m = randInt(2, 5);
      const c = randInt(2, 9);
      const x = randInt(4, 10);
      return makeQuestion({
        subtopic: 'Line of Best Fit Predictions',
        advice: 'Use your trend line equation y = mx + c by substituting the explanatory variable x to predict response variable y.',
        prompt: `A line of best fit has equation y = ${m}x + ${c}. Predict y when x = ${x}:`,
        correct: m * x + c,
        distractors: [m * x - c, (m + c) * x, m + x + c],
        explanation: `y = ${m}(${x}) + ${c} = ${m * x} + ${c} = ${m * x + c}.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Variables & Scatter Plots',
        advice: 'In relationship investigations, the explanatory variable goes on the x-axis and the response variable on the y-axis.',
        prompt: 'In a scatter plot of "Hours Studied" (x) vs "Test Score" (y), which is the RESPONSE variable?',
        correct: 'Test Score',
        distractors: ['Hours Studied', 'The line of best fit', 'The sample size'],
        explanation: 'Test Score (y-axis) is the response variable being predicted from Hours Studied (explanatory variable).',
      },
      {
        subtopic: 'Data Cleaning & Metadata',
        advice: 'Always check datasets for impossible outliers, typos, or missing units before analysing.',
        prompt: 'In a Year 9 student height dataset (in cm), you see an entry of "1.62". What is the likely issue?',
        correct: 'It was recorded in metres instead of centimetres',
        distractors: ['It is a valid cm measurement', 'It is the median', 'It represents missing consent'],
        explanation: '1.62 m = 162 cm; mixing units is a classic data-cleaning error.',
      },
      {
        subtopic: 'Investigative Questions',
        advice: 'A good comparison investigative question specifies the variable, the two groups being compared, and the population/context.',
        prompt: 'Which is a well-formed comparison investigative question?',
        correct: 'Do Year 9 students tend to have heavier school bags than Year 10 students?',
        distractors: ['How heavy is my bag?', 'Are bags cool?', 'Why do students carry bags?'],
        explanation: 'It clearly identifies the numerical variable (bag weight) and the two groups (Year 9 vs Year 10).',
      },
    ]),
  ],
  Probability: [
    () => {
      const trials = pick([40, 50, 100]);
      const hits = randInt(11, trials - 10);
      const prob = roundTo(hits / trials, 2);
      return makeQuestion({
        subtopic: 'Experimental Probability Estimates',
        advice: 'Experimental probability = (frequency of outcome) ÷ (total number of trials).',
        prompt: `In a simulation of ${trials} trials, an event happened ${hits} times. What is the estimated probability?`,
        correct: prob.toFixed(2),
        distractors: [roundTo(1 - prob, 2).toFixed(2), roundTo(trials / hits, 2).toFixed(2), roundTo(hits / 100, 2).toFixed(2)],
        explanation: `${hits} ÷ ${trials} = ${prob.toFixed(2)}.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Law of Large Numbers & Simulations',
        advice: 'Running more trials brings experimental probability estimates closer to the true theoretical probability.',
        prompt: 'Why does simulating 1,000 coin tosses give a better probability estimate than 10 tosses?',
        correct: 'More trials reduce random variation around the true probability',
        distractors: ['10 tosses cannot show Heads', '1,000 tosses removes all randomness', '10 tosses changes the coin'],
        explanation: 'By the law of large numbers, larger trial counts reduce relative frequency variability.',
      },
      {
        subtopic: 'Models for Chance Situations',
        advice: 'Know the 3 model types in Te Mātaiaho: "good model", "no model" (irregular object), and "poor model" (biased assumptions).',
        prompt: 'Tossing an irregular bottle cap has no obvious symmetrical outcomes. Which probability model applies?',
        correct: 'No model (must estimate via experiment)',
        distractors: ['Good theoretical model', 'Uniform 50/50 model', 'Zero model'],
        explanation: 'When outcomes aren’t symmetrical, there is no theoretical model so we use experimental trials.',
      },
      {
        subtopic: 'Critical Thinking in Probability',
        advice: 'Watch for small sample sizes or biased assumptions (like assuming an unbalanced spinner is fair).',
        prompt: 'Sam spun a spinner 4 times, got Red 3 times, and claimed P(Red) = 75%. What is the main flaw?',
        correct: 'Far too few trials to make a reliable estimate',
        distractors: ['3/4 is not 75%', 'Spinners cannot land on Red', 'You should divide 4 by 3'],
        explanation: '4 trials is far too small a sample; chance variation can easily skew small experiments.',
      },
    ]),
  ],
};

// ============================================================================
// PHASE 4: YEAR 10 (Directly from Te Mātaiaho Pages 32–46)
// ============================================================================
const Y10 = {
  Number: [
    () => {
      const a = roundTo(randInt(15, 85) / 10, 1);
      const exp = randInt(-4, -2);
      const dec = (a * Math.pow(10, exp)).toFixed(Math.abs(exp) + 1);
      const comp = (a * Math.pow(10, exp) + Math.pow(10, exp)).toFixed(Math.abs(exp));
      const sciLarger = randInt(0, 1) === 1;
      const sciVal = sciLarger ? `${roundTo(a + 1.5, 1)} × 10^${exp}` : `${a} × 10^${exp - 1}`;
      const larger = sciLarger ? sciVal : comp;
      return makeQuestion({
        subtopic: 'Scientific Notation (Negative Powers)',
        advice: 'Convert negative powers of 10 to decimals carefully (e.g. 10⁻³ shifts decimal 3 places left) before comparing.',
        prompt: `Which number is LARGER: ${sciVal} or ${comp}?`,
        correct: larger,
        distractors: [sciLarger ? comp : sciVal, 'They are equal', 'Cannot be compared'],
        explanation: `${sciVal} = ${(parseFloat(sciVal) * Math.pow(10, sciLarger ? exp : exp - 1)).toFixed(Math.abs(exp) + 2)}, compared to ${comp}.`,
      });
    },
    () => {
      const a = randInt(2, 8);
      const b = pick([2, 3, 4]);
      const denom = 2;
      const num = a - b * b;
      const ans = num / denom;
      return makeQuestion({
        subtopic: 'Order of Operations with Fractions',
        advice: 'Evaluate the grouped numerator (including exponents!) completely BEFORE dividing by the denominator.',
        prompt: `Evaluate: (${a} − ${b}²) ÷ ${denom}`,
        correct: ans,
        distractors: [a - b * b / denom, (a - b * 2) / denom, Math.pow(a - b, 2) / denom],
        explanation: `Numerator first: ${a} − ${b}² = ${a} − ${b * b} = ${num}. Then ${num} ÷ ${denom} = ${ans}.`,
      });
    },
    (diff = 'standard') => {
      const oldV = diff === 'simple' ? pick([50, 100]) : diff === 'extension' ? pick([60, 80, 120, 160]) : pick([40, 50, 80, 100, 200]);
      const pct = diff === 'simple' ? pick([10, 20, 50]) : diff === 'extension' ? pick([15, 25, 35]) : pick([15, 20, 25, 30, 50]);
      const newV = roundTo(oldV + (oldV * pct) / 100, 2);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Percentage Change',
        advice: 'Percentage change = ((New − Old) ÷ Old) × 100%. Always divide by the ORIGINAL value.',
        prompt: `A price increases from $${oldV} to $${newV}. What is the percentage increase?`,
        correct: `${pct}%`,
        distractors: [`${roundTo(newV - oldV, 2)}%`, `${roundTo(((newV - oldV) / newV) * 100, 0)}%`, `${pct + 10}%`],
        explanation: `Increase = $${roundTo(newV - oldV, 2)}. (${roundTo(newV - oldV, 2)} ÷ ${oldV}) × 100% = ${pct}%.`,
      });
    },
    () => {
      const grams = pick([250, 400, 600, 750]);
      const perKg = pick([8, 12, 16, 20]);
      const cost = (grams / 1000) * perKg;
      return makeQuestion({
        subtopic: 'Proportions of Costs & Rates',
        advice: 'Convert grams to kilograms (divide by 1,000), then multiply by the cost per kilogram.',
        prompt: `Cheese costs $${perKg} per kilogram. How much does ${grams} g cost?`,
        correct: `$${cost.toFixed(2)}`,
        distractors: [`$${(perKg / (grams / 100)).toFixed(2)}`, `$${(cost * 2).toFixed(2)}`, `$${(perKg - cost).toFixed(2)}`],
        explanation: `${grams} g = ${grams / 1000} kg. Cost = ${grams / 1000} × $${perKg} = $${cost.toFixed(2)}.`,
      });
    },
    () => {
      const nzd = pick([50, 100, 200]);
      const rate = pick([0.6, 0.65, 0.9]);
      return makeQuestion({
        subtopic: 'Currency Conversion',
        advice: 'Multiply NZD by the foreign exchange rate to convert from NZD; divide by the rate to convert back.',
        prompt: `If 1 NZD = ${rate} USD, how much is $${nzd} NZD in USD?`,
        correct: `$${(nzd * rate).toFixed(2)} USD`,
        distractors: [`$${roundTo(nzd / rate, 2)} USD`, `$${(nzd + rate).toFixed(2)} USD`, `$${(nzd * (1 - rate)).toFixed(2)} USD`],
        explanation: `${nzd} × ${rate} = $${(nzd * rate).toFixed(2)} USD.`,
      });
    },
  ],
  Algebra: [
    (diff = 'standard') => {
      const p = diff === 'simple' ? randInt(1, 3) : diff === 'extension' ? randInt(4, 9) : randInt(1, 5);
      const q = diff === 'simple' ? randInt(1, 4) : diff === 'extension' ? randInt(5, 11) : randInt(2, 6);
      return makeQuestion({
        difficulty: diff,
        subtopic: 'Expanding & Factorising Quadratics',
        advice: 'Use FOIL or an area box for (x + p)(x + q) = x² + (p+q)x + pq.',
        prompt: `Expand and simplify: (x + ${p})(x + ${q})`,
        correct: `x² + ${p + q}x + ${p * q}`,
        distractors: [`x² + ${p * q}x + ${p + q}`, `x² + ${p + q}`, `2x + ${p + q}`],
        explanation: `x² + ${p}x + ${q}x + ${p * q} = x² + ${p + q}x + ${p * q}.`,
      });
    },
    () => {
      const a = randInt(2, 5);
      const b = randInt(1, 6);
      const c = randInt(2, 4);
      const x = randInt(2, 7);
      // ax + b = c(x - d) -> easier: ax + b = cx + d
      const coeffDiff = a - 1;
      const rhsVal = coeffDiff * x + b;
      return makeQuestion({
        subtopic: 'Solving Equations with Variables on Both Sides',
        advice: 'Collect x terms on one side and constant numbers on the other using inverse operations.',
        prompt: `Solve for x: ${a}x + ${b} = x + ${rhsVal}`,
        correct: x,
        distractors: [x + 1, Math.round((rhsVal + b) / a), x - 1],
        explanation: `Subtract x: ${a - 1}x + ${b} = ${rhsVal}. Subtract ${b}: ${a - 1}x = ${rhsVal - b}. Divide by ${a - 1}: x = ${x}.`,
      });
    },
    () => {
      const a = randInt(2, 5);
      const c = randInt(-6, 6) || 3;
      return makeQuestion({
        subtopic: 'Quadratic Graphs (y = ax² + c)',
        advice: 'In y = ax², increasing a makes the parabola narrower; in y = x² + c, c shifts the vertex vertically.',
        prompt: `Compared to y = x², how does the graph of y = ${a}x² look?`,
        correct: `Narrower (steeper), stretched vertically by factor ${a}`,
        distractors: [`Wider (flatter)`, `Shifted ${a} units up`, `Shifted ${a} units right`],
        explanation: `Multiplying x² by ${a} (> 1) scales y-values by ${a}, making the parabola steeper/narrower.`,
      });
    },
    () => {
      const m = randInt(2, 5);
      const x1 = randInt(1, 3);
      const y1 = randInt(2, 6);
      const x2 = x1 + 2;
      const y2 = y1 + 2 * m;
      return makeQuestion({
        subtopic: 'Gradient Between Two Points',
        advice: 'Gradient m = rise ÷ run = (y₂ − y₁) ÷ (x₂ − x₁).',
        prompt: `Find the gradient of the line joining (${x1}, ${y1}) and (${x2}, ${y2}):`,
        correct: m,
        distractors: [2 * m, roundTo(1 / m, 2), -m],
        explanation: `m = (${y2} − ${y1}) ÷ (${x2} − ${x1}) = ${y2 - y1} ÷ ${x2 - x1} = ${m}.`,
      });
    },
  ],
  Measurement: [
    () => {
      const l = randInt(4, 9);
      const w = randInt(3, 6);
      const h = randInt(2, 5);
      const sa = 2 * (l * w + l * h + w * h);
      return makeQuestion({
        subtopic: 'Surface Area of Prisms',
        advice: 'Sum the areas of ALL faces (or draw a net: 2 × front/back + 2 × top/bottom + 2 × sides).',
        prompt: `Find the total SURFACE AREA of a rectangular prism (${l} cm × ${w} cm × ${h} cm):`,
        correct: `${sa} cm²`,
        distractors: [`${l * w * h} cm²`, `${sa / 2} cm²`, `${2 * (l * w + l * h)} cm²`],
        explanation: `SA = 2(${l}×${w} + ${l}×${h} + ${w}×${h}) = 2(${l * w} + ${l * h} + ${w * h}) = ${sa} cm².`,
      });
    },
    () => {
      const k = randInt(2, 5);
      const origArea = randInt(6, 15);
      return makeQuestion({
        subtopic: 'Scale Factor for Area & Volume',
        advice: 'If side lengths scale by k, Area scales by k² and Volume scales by k³.',
        prompt: `A shape with area ${origArea} cm² has all lengths enlarged by scale factor ${k}. What is the new area?`,
        correct: `${origArea * k * k} cm²`,
        distractors: [`${origArea * k} cm²`, `${origArea * k * k * k} cm²`, `${origArea + k * k} cm²`],
        explanation: `Area scales by k² = ${k}² = ${k * k}. New area = ${origArea} × ${k * k} = ${origArea * k * k} cm².`,
      });
    },
    () => {
      const r = randInt(2, 5);
      const h = randInt(4, 10);
      return makeQuestion({
        subtopic: 'Volume of Cylinders',
        advice: 'Volume of any prism or cylinder = Area of cross-section × height = πr²h.',
        prompt: `Find the exact volume of a cylinder with radius ${r} cm and height ${h} cm (in terms of π):`,
        correct: `${r * r * h}π cm³`,
        distractors: [`${(r + 1) * r * h}π cm³`, `${r * h}π cm³`, `${2 * r * r * h}π cm³`],
        explanation: `V = πr²h = π × ${r}² × ${h} = ${r * r * h}π cm³.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Metric Prefixes (Tera to Nano)',
        advice: 'Revise metric prefix powers of 10: kilo (10³), mega (10⁶), giga (10⁹), milli (10⁻³), micro (10⁻⁶), nano (10⁻⁹).',
        prompt: 'How many micrometres (µm) are in 1 millimetre (mm)?',
        correct: '1,000 µm',
        distractors: ['100 µm', '10,000 µm', '1,000,000 µm'],
        explanation: 'Milli is 10⁻³ and micro is 10⁻⁶, a factor of 10³ = 1,000.',
      },
    ]),
  ],
  Geometry: [
    () => {
      const sides = pick([5, 6, 8, 10]);
      const sum = (sides - 2) * 180;
      return makeQuestion({
        subtopic: 'Interior & Exterior Angles of Polygons',
        advice: 'Sum of interior angles = (n − 2) × 180°. Sum of exterior angles of ANY polygon is always 360°.',
        prompt: `What is the sum of the INTERIOR angles of a ${sides}-sided polygon?`,
        correct: `${sum}°`,
        distractors: [`${sides * 180}°`, `360°`, `${(sides - 1) * 180}°`],
        explanation: `(n − 2) × 180° = (${sides} − 2) × 180° = ${sides - 2} × 180° = ${sum}°.`,
      });
    },
    () => {
      const k = pick([2, 3, 4]);
      const s1 = randInt(3, 7);
      const s2 = randInt(4, 9);
      return makeQuestion({
        subtopic: 'Similar Shapes',
        advice: 'In similar shapes, corresponding angles are equal and corresponding sides share the same scale factor.',
        prompt: `Two triangles are similar. Triangle A has sides ${s1} cm and ${s2} cm. Triangle B’s matching first side is ${s1 * k} cm. Find the matching second side:`,
        correct: `${s2 * k} cm`,
        distractors: [`${s2 + s1 * (k - 1)} cm`, `${s2 * (k + 1)} cm`, `${roundTo(s2 / k, 1)} cm`],
        explanation: `Scale factor = ${s1 * k} ÷ ${s1} = ${k}. Second side = ${s2} × ${k} = ${s2 * k} cm.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Exterior Angles of Polygons',
        advice: 'Exterior angles of any convex polygon sum to 360°, so each exterior angle of a regular n-gon is 360° ÷ n.',
        prompt: 'What is the size of ONE exterior angle of a regular octagon (8 sides)?',
        correct: '45°',
        distractors: ['135°', '40°', '60°'],
        explanation: '360° ÷ 8 = 45°.',
      },
    ]),
  ],
  Statistics: [
    () => {
      const lq = randInt(12, 24);
      const med = lq + randInt(5, 10);
      const uq = med + randInt(5, 12);
      return makeQuestion({
        subtopic: 'Box Plot Features & Middle 50%',
        advice: 'In a box plot, 50% of data lies between the Lower Quartile (LQ) and Upper Quartile (UQ).',
        prompt: `A box plot shows Min = ${lq - 6}, LQ = ${lq}, Median = ${med}, UQ = ${uq}, Max = ${uq + 8}. Between which values does the MIDDLE 50% lie?`,
        correct: `${lq} to ${uq}`,
        distractors: [`${lq - 6} to ${uq + 8}`, `${lq} to ${med}`, `${med} to ${uq}`],
        explanation: `The middle 50% is always the box spanning from LQ (${lq}) to UQ (${uq}).`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Sample Sizes for Population Inference',
        advice: 'In Year 10 Te Mātaiaho: ~30 is needed for numerical variables, and ~1,000 for categorical variables.',
        prompt: 'Roughly what minimum random sample size is recommended in Year 10 to make a call about a NUMERICAL variable in a population?',
        correct: 'About 30',
        distractors: ['About 5', 'About 1,000', 'The entire population'],
        explanation: 'Te Mātaiaho notes ~30 for numerical variables and ~1,000 for categorical variables.',
      },
      {
        subtopic: 'Sample Sizes for Categorical Variables',
        advice: 'Categorical population inferences require much larger samples (~1,000) than numerical variables (~30).',
        prompt: 'To estimate the proportion of New Zealanders supporting a policy (categorical variable), roughly what sample size is recommended?',
        correct: 'About 1,000',
        distractors: ['About 10', 'About 30', 'About 50'],
        explanation: 'Te Mātaiaho specifies about 1,000 for categorical variables (vs ~30 for numerical).',
      },
      {
        subtopic: 'Informal Inference (Making the Call)',
        advice: 'Compare box plot medians against the overlap of the middle 50% (boxes) to decide if one group tends to be higher.',
        prompt: 'When comparing two box plots of sample size 30, if Group A’s median sits completely OUTSIDE Group B’s box, you can usually conclude:',
        correct: 'Group A tends to have higher values in the population',
        distractors: ['Every person in A is taller than B', 'The sample is biased', 'No difference exists'],
        explanation: 'When the median of one sample lies outside the IQR box of the other (with n ≥ 30), we have evidence of a population difference.',
      },
      {
        subtopic: 'Random Sampling',
        advice: 'A random sample gives every member of the population an equal chance of selection, avoiding bias.',
        prompt: 'You want to estimate average screen time for all students at your school. Which sampling method is best?',
        correct: 'Randomly select 40 students from the full school roll',
        distractors: ['Ask 40 friends in the computer lab', 'Ask only Year 13 prefects', 'Survey the first 10 students to arrive'],
        explanation: 'Random selection from the whole school roll avoids convenience and selection bias.',
      },
    ]),
  ],
  Probability: [
    () => {
      const r = randInt(3, 6);
      const b = randInt(2, 5);
      const total = r + b;
      return makeQuestion({
        subtopic: 'With vs Without Replacement',
        advice: 'Without replacement changes the denominator (and numerator if the same item was picked) on the second draw.',
        prompt: `A bag has ${r} red and ${b} blue counters. You pick one (it is RED) and DO NOT put it back. What is the probability the second counter is RED?`,
        correct: `${r - 1}/${total - 1}`,
        distractors: [`${r}/${total}`, `${r - 1}/${total}`, `${b}/${total - 1}`],
        explanation: `After removing 1 red counter, ${r - 1} red remain out of ${total - 1} total counters → ${r - 1}/${total - 1}.`,
      });
    },
    () => {
      const total = 40;
      const sport = randInt(20, 28);
      const both = randInt(10, sport - 4);
      return makeQuestion({
        subtopic: 'Tree Diagrams & Two-Way Tables',
        advice: 'Read the condition carefully in a two-way table—are you dividing by the subgroup total or the grand total?',
        prompt: `Out of ${total} students, ${sport} play sport, and ${both} of those ${sport} also play music. What is P(Plays music | Plays sport)?`,
        correct: `${both}/${sport}`,
        distractors: [`${both}/${total}`, `${sport}/${total}`, `${sport - both}/${sport}`],
        explanation: `Conditioned on sport players (${sport} students), ${both} play music → ${both}/${sport}.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Critical Thinking: Misleading Claims',
        advice: 'Check assumptions (e.g. independence, fairness, base rates) when evaluating advertised probability claims.',
        prompt: 'A cereal ad says "1 in 4 boxes wins!" Liam buys 4 boxes and wins nothing. Why?',
        correct: 'Each box is independent; 1 in 4 is a probability, not a guarantee',
        distractors: ['The factory miscounted', '4 boxes must guarantee 1 win', 'Probability does not apply to boxes'],
        explanation: 'Independent trials mean each box has a 3/4 chance of losing; (3/4)⁴ ≈ 31.6% chance of 0 wins.',
      },
    ]),
  ],
};

// ============================================================================
// PHASE 5: YEAR 11 (Measurement & Geometry merged! Pages 52–60)
// ============================================================================
const Y11 = {
  Number: [
    () => {
      const p = pick([1000, 2000, 5000]);
      const r = pick([4, 5, 10]);
      const t = 2;
      const amt = roundTo(p * Math.pow(1 + r / 100, t), 2);
      return makeQuestion({
        subtopic: 'Compound Interest',
        advice: 'Use A = P(1 + r)ⁿ where r is the interest rate per compounding period and n is the total number of periods.',
        prompt: `$${p} is invested at ${r}% per year, compounded ANNUALLY for ${t} years. What is the final value?`,
        correct: `$${amt.toFixed(2)}`,
        distractors: [`$${(p + p * (r / 100) * t).toFixed(2)}`, `$${(p * (1 + r / 100)).toFixed(2)}`, `$${(amt + r * 10).toFixed(2)}`],
        explanation: `A = ${p} × (1.${r < 10 ? '0' + r : r})² = $${amt.toFixed(2)} (notice this beats simple interest!).`,
      });
    },
    () => {
      const p = pick([10, 20, 25]);
      // Increase by p%, then decrease by p%
      const net = roundTo((1 + p / 100) * (1 - p / 100) * 100, 2);
      const loss = roundTo(100 - net, 2);
      return makeQuestion({
        subtopic: 'Successive Percentage Multipliers',
        advice: 'Increasing by p% then decreasing by p% does NOT return to 100%—multiply the decimal multipliers together!',
        prompt: `An item’s price increases by ${p}% and is then reduced by ${p}%. Compared to the original price, the final price is:`,
        correct: `${loss}% lower`,
        distractors: ['Exactly the same', `${loss}% higher`, `${p}% lower`],
        explanation: `Multiplier = ${(1 + p / 100).toFixed(2)} × ${(1 - p / 100).toFixed(2)} = ${(net / 100).toFixed(4)} = ${net}%, which is ${loss}% lower.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Rational vs Irrational Numbers',
        advice: 'Rational numbers can be written as fractions a/b; irrational numbers (like π, √2, √3) have non-repeating infinite decimals.',
        prompt: 'Which of the following is an IRRATIONAL number?',
        correct: '√5',
        distractors: ['0.3333...', '√16', '−7/4'],
        explanation: '√5 cannot be expressed as a fraction of integers, whereas 0.333... = 1/3 and √16 = 4.',
      },
      {
        subtopic: 'Reciprocals',
        advice: 'The reciprocal of a/b is b/a (two numbers whose product equals 1).',
        prompt: 'What is the reciprocal of 3/5?',
        correct: '5/3',
        distractors: ['−3/5', '−5/3', '0.6'],
        explanation: '(3/5) × (5/3) = 1, so the reciprocal is 5/3.',
      },
    ]),
  ],
  Algebra: [
    () => {
      const r1 = randInt(2, 6);
      const r2 = -randInt(1, 5);
      const b = -(r1 + r2);
      const c = r1 * r2;
      const bStr = b === 0 ? '' : b > 0 ? `+ ${b}x ` : `− ${Math.abs(b)}x `;
      const cStr = c > 0 ? `+ ${c}` : `− ${Math.abs(c)}`;
      return makeQuestion({
        subtopic: 'Solving Quadratic Equations',
        advice: 'Rearrange to = 0, factorise into (x − r₁)(x − r₂) = 0, and use the zero product property.',
        prompt: `Solve: x² ${bStr}${cStr} = 0`,
        correct: `x = ${r1} or x = ${r2}`,
        distractors: [`x = ${-r1} or x = ${-r2}`, `x = ${r1} only`, `x = ${b} or x = ${c}`],
        explanation: `Factorises to (x − ${r1})(x + ${Math.abs(r2)}) = 0, giving x = ${r1} or x = ${r2}.`,
      });
    },
    () => {
      const a = randInt(2, 4);
      const b = randInt(3, 6);
      return makeQuestion({
        subtopic: 'Exponent Rules',
        advice: 'When multiplying same bases, add exponents; when raising a power to a power, multiply exponents; apply the power to the coefficient too!',
        prompt: `Simplify: (${a}x^${b})²`,
        correct: `${a * a}x^${b * 2}`,
        distractors: [`${a}x^${b * 2}`, `${a * 2}x^${b + 2}`, `${a * a}x^${b + 2}`],
        explanation: `(${a})² × (x^${b})² = ${a * a}x^${b * 2}.`,
      });
    },
    () => {
      const x = randInt(2, 6);
      const y = randInt(1, 5);
      return makeQuestion({
        subtopic: 'Simultaneous Linear Equations',
        advice: 'Add or subtract the equations to eliminate one variable, then substitute back to find the other.',
        prompt: `Solve simultaneously: x + y = ${x + y} and x − y = ${x - y}. What is x?`,
        correct: x,
        distractors: [y, x + y, x + 2],
        explanation: `Add both equations: 2x = ${(x + y) + (x - y)} = ${2 * x}, so x = ${x}.`,
      });
    },
    () => {
      const base = pick([2, 3]);
      const x = randInt(2, 4);
      return makeQuestion({
        subtopic: 'Exponential Functions',
        advice: 'In y = a·bˣ, b is the growth factor per step (not a constant addition!).',
        prompt: `A bacteria colony follows N = 10 × ${base}ᵗ (t in hours). How many bacteria are there at t = ${x}?`,
        correct: 10 * Math.pow(base, x),
        distractors: [10 * base * x, Math.pow(10 * base, x), 10 + Math.pow(base, x)],
        explanation: `N = 10 × ${base}^${x} = 10 × ${Math.pow(base, x)} = ${10 * Math.pow(base, x)}.`,
      });
    },
  ],
  'Measurement and Geometry': [
    () => {
      const m = randInt(10, 45);
      return makeQuestion({
        subtopic: 'Limits of Accuracy',
        advice: 'For a measurement rounded to the nearest whole unit, the limits of accuracy are ±0.5 of that unit.',
        prompt: `A plank length is measured as ${m} cm to the nearest cm. What are its limits of accuracy?`,
        correct: `${m - 0.5} cm ≤ L < ${m + 0.5} cm`,
        distractors: [`${m - 1} cm ≤ L < ${m + 1} cm`, `${m - 0.1} cm ≤ L < ${m + 0.1} cm`, `${m} cm ≤ L < ${m + 1} cm`],
        explanation: `Half of 1 cm is 0.5 cm, so the true length lies between ${m - 0.5} cm and ${m + 0.5} cm.`,
      });
    },
    () => {
      const adj = randInt(5, 12);
      const angle = pick([30, 45, 60]);
      const opp = roundTo(adj * Math.tan((angle * Math.PI) / 180), 2);
      return makeQuestion({
        subtopic: 'Right-Angled Trigonometry (SOHCAHTOA)',
        advice: 'Label Opposite, Adjacent, Hypotenuse relative to the angle to pick sin, cos, or tan.',
        prompt: `In a right-angled triangle, angle θ = ${angle}° and the Adjacent side is ${adj} cm. Which expression gives the Opposite side?`,
        correct: `${adj} × tan(${angle}°)`,
        distractors: [`${adj} × sin(${angle}°)`, `${adj} ÷ tan(${angle}°)`, `${adj} × cos(${angle}°)`],
        explanation: `tan(θ) = Opp / Adj, so Opp = Adj × tan(θ) = ${adj} × tan(${angle}°) ≈ ${opp} cm.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Metric Volume Conversions',
        advice: 'Remember: to convert cubed units (volume), cube the linear conversion factor (1 m = 100 cm → 1 m³ = 100³ cm³).',
        prompt: 'How many cubic centimetres (cm³) are in 1 cubic metre (m³)?',
        correct: '1,000,000 cm³ (100³)',
        distractors: ['100 cm³', '10,000 cm³', '1,000 cm³'],
        explanation: '1 m = 100 cm, so 1 m³ = 100 × 100 × 100 = 1,000,000 cm³.',
      },
      {
        subtopic: '3D Shapes (Cones & Spheres)',
        advice: 'Revise 3D volume formulae: Sphere = (4/3)πr³, Cone = (1/3)πr²h, Pyramid = (1/3)Ah.',
        prompt: 'A cone and a cylinder have the SAME radius and height. The cone’s volume is:',
        correct: 'One-third (1/3) of the cylinder’s volume',
        distractors: ['One-half (1/2) of the cylinder’s volume', 'Equal to the cylinder’s volume', 'Two-thirds (2/3) of the cylinder’s volume'],
        explanation: 'V(cone) = (1/3)πr²h = (1/3) × V(cylinder).',
      },
      {
        subtopic: 'Transformations of Parabolas',
        advice: 'In y = (x − h)² + k, the vertex moves to (h, k)—note the sign inside (x − h) shifts horizontally!',
        prompt: 'Compared to y = x², where is the vertex of y = (x − 3)² + 2?',
        correct: '(3, 2)',
        distractors: ['(−3, 2)', '(3, −2)', '(−3, −2)'],
        explanation: '(x − 3) shifts 3 units right and +2 shifts 2 units up, placing the vertex at (3, 2).',
      },
    ]),
  ],
  Statistics: [
    () => {
      const m = randInt(3, 7);
      const c = randInt(10, 25);
      const x = randInt(4, 10);
      const pred = m * x + c;
      return makeQuestion({
        subtopic: 'Prediction & Scatter Plots',
        advice: 'Use a regression/eyeballed trend line plus a visual band (informal prediction interval) to account for scatter.',
        prompt: `A scatter plot trend line is y = ${m}x + ${c}. What is the point prediction when x = ${x}?`,
        correct: pred,
        distractors: [pred + m, m + c + x, m * (x - 1)],
        explanation: `Substitute x = ${x}: y = ${m}(${x}) + ${c} = ${pred}.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Data Ethics & Governance',
        advice: 'Te Mātaiaho emphasises ethical data collection, informed consent, privacy, and viewing data as taonga.',
        prompt: 'When conducting a survey with students, which practice is essential ethically?',
        correct: 'Obtaining informed consent and keeping responses confidential',
        distractors: ['Publishing names with raw scores', 'Changing outliers to match your hypothesis', 'Forcing everyone to answer'],
        explanation: 'Informed consent, privacy, and safe storage are core ethical responsibilities.',
      },
      {
        subtopic: 'Making the Call (Year 11)',
        advice: 'Compare the difference between medians against the overall visual spread (boxes) and sample size.',
        prompt: 'When comparing two populations from random samples, why is sample size critical before making a call?',
        correct: 'Larger samples have less sampling variability, giving stronger evidence',
        distractors: ['Larger samples change the population median', 'Small samples never show differences', 'Sample size only matters for pie charts'],
        explanation: 'Larger random samples shrink sampling variation, making informal inferences more reliable.',
      },
      {
        subtopic: 'Statistical Literacy',
        advice: 'Distinguish between correlation (association in observational studies) and causation (proven by random experiments).',
        prompt: 'An observational study finds ice-cream sales and drowning rates rise together. Can we conclude ice cream causes drowning?',
        correct: 'No—a lurking variable (like hot summer weather) explains the association',
        distractors: ['Yes—the scatter plot shows a strong trend', 'Yes—because sample size > 1000', 'Only if we draw a line of best fit'],
        explanation: 'Observational data shows correlation, not causation; warm weather drives both.',
      },
      {
        subtopic: 'Data Cleaning & Imputation',
        advice: 'Check whether anomalies are measurement errors (to clean/flag) or genuine extreme values (to keep).',
        prompt: 'What does "imputation" mean during data cleaning?',
        correct: 'Replacing missing values using a sensible documented estimate',
        distractors: ['Deleting the entire dataset', 'Making up data to get a better result', 'Sorting numbers alphabetically'],
        explanation: 'Imputation fills missing entries with a justified estimate rather than discarding whole records.',
      },
    ]),
  ],
  Probability: [
    () => {
      const group = pick([50, 80, 100, 120]);
      const yes = randInt(20, group - 15);
      return makeQuestion({
        subtopic: 'Conditional Probability from Two-Way Tables',
        advice: 'For P(A | B), restrict your denominator ONLY to row/column B.',
        prompt: `In a survey, ${group} students study Science, and ${yes} of them enjoy practical labs. Find P(Enjoys labs | Studies Science):`,
        correct: `${yes}/${group}`,
        distractors: [`${group - yes}/${group}`, `${yes}/${group + 40}`, `1/${yes}`],
        explanation: `Given the student studies Science (${group} students), ${yes} enjoy labs → ${yes}/${group}.`,
      });
    },
    () => {
      const p1 = pick([0.2, 0.3, 0.4, 0.5]);
      const p2 = pick([0.5, 0.6, 0.8]);
      const both = roundTo(p1 * p2, 2);
      return makeQuestion({
        subtopic: 'Independent Events (Multiplication Rule)',
        advice: 'When two events are independent, multiply their probabilities: P(A and B) = P(A) × P(B).',
        prompt: `Events A and B are independent, with P(A) = ${p1} and P(B) = ${p2}. What is P(A and B)?`,
        correct: both.toFixed(2),
        distractors: [roundTo(p1 + p2, 2).toFixed(2), roundTo(Math.abs(p1 - p2), 2).toFixed(2), roundTo(p1 / p2, 2).toFixed(2)],
        explanation: `For independent events, P(A ∩ B) = ${p1} × ${p2} = ${both.toFixed(2)}.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Independence vs Dependence',
        advice: 'Two events are independent if knowing one occurred does NOT change the probability of the other.',
        prompt: 'Which pair of events is INDEPENDENT?',
        correct: 'Rolling a 6 on a dice AND flipping Heads on a coin',
        distractors: ['Drawing two Aces from a deck without replacement', 'Carrying an umbrella and it raining', 'Studying hard and passing an exam'],
        explanation: 'The dice outcome has zero effect on the coin toss.',
      },
      {
        subtopic: 'Model Assumptions',
        advice: 'Always question whether a theoretical model’s assumptions (fairness, equal likelihood, independence) hold in real life.',
        prompt: 'Using a standard 1/6 model for a noticeably chipped, lopsided wooden dice is an example of a:',
        correct: 'Poor model',
        distractors: ['Good model', 'Certain model', 'Zero-variance model'],
        explanation: 'Because the dice is damaged/biased, the equal-1/6 assumption is unreliable (a poor model).',
      },
    ]),
  ],
};

// ============================================================================
// PHASE 5: YEAR 12 (Mathematics & Statistics separate! Pages 61–76)
// ============================================================================
const Y12 = {
  Mathematics: [
    () => {
      const b = pick([2, 3, 5]);
      const p = randInt(2, 4);
      const val = Math.pow(b, p);
      return makeQuestion({
        subtopic: 'Logarithms & Exponentials',
        advice: 'Remember log_b(y) = x means bˣ = y. Practise converting between log and exponential forms.',
        prompt: `Evaluate: log_${b}(${val})`,
        correct: p,
        distractors: [Math.round(val / b), b, p + 1],
        explanation: `Since ${b}^${p} = ${val}, log_${b}(${val}) = ${p}.`,
      });
    },
    () => {
      const a = randInt(2, 5);
      const n = randInt(2, 4);
      const c = randInt(1, 7);
      return makeQuestion({
        subtopic: 'Differentiation of Polynomials',
        advice: 'Use the power rule: derivative of axⁿ is a·n·xⁿ⁻¹, and the derivative of a constant is 0.',
        prompt: `Find the derivative f'(x) of f(x) = ${a}x^${n} + ${c}x − 9`,
        correct: `${a * n}x^${n - 1} + ${c}`,
        distractors: [`${a}x^${n - 1} + ${c}`, `${a * n}x^${n} + ${c}`, `${a * n}x^${n - 1} − 9`],
        explanation: `Bring the power down and reduce power by 1: ${a * n}x^${n - 1} + ${c}.`,
      });
    },
    () => {
      const b = pick([-4, 2, 6, 4]);
      const a = 1;
      const c = pick([1, 4, 9]);
      const disc = b * b - 4 * a * c;
      const rootsDesc = disc > 0 ? '2 distinct real roots' : disc === 0 ? '1 repeated real root' : '0 real roots';
      return makeQuestion({
        subtopic: 'Quadratic Discriminant',
        advice: 'Use Δ = b² − 4ac: Δ > 0 gives 2 real roots, Δ = 0 gives 1 repeated root, Δ < 0 gives 0 real roots.',
        prompt: `How many real roots does x² ${b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`}x + ${c} = 0 have? (Check b² − 4ac)`,
        correct: rootsDesc,
        distractors: [
          rootsDesc === '2 distinct real roots' ? '0 real roots' : '2 distinct real roots',
          rootsDesc === '1 repeated real root' ? '2 distinct real roots' : '1 repeated real root',
          '3 real roots',
        ],
        explanation: `Δ = (${b})² − 4(1)(${c}) = ${b * b} − ${4 * c} = ${disc}, so there are ${rootsDesc}.`,
      });
    },
    () => {
      const a1 = randInt(2, 6);
      const d = randInt(3, 7);
      const n = randInt(5, 8);
      const term = a1 + (n - 1) * d;
      return makeQuestion({
        subtopic: 'Arithmetic & Geometric Sequences',
        advice: 'For arithmetic sequences use tₙ = a + (n − 1)d; for geometric sequences use tₙ = arⁿ⁻¹.',
        prompt: `An arithmetic sequence starts at ${a1} and adds ${d} each step. Find term t_${n}:`,
        correct: term,
        distractors: [a1 + n * d, a1 * Math.pow(d, n - 1), term - 1],
        explanation: `t_${n} = ${a1} + (${n} − 1)×${d} = ${a1} + ${(n - 1) * d} = ${term}.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Radians & Trigonometry',
        advice: 'Convert degrees to radians by multiplying by π/180; recall cos²θ + sin²θ = 1 and area = ½ab sin C.',
        prompt: 'Convert 60° into radians:',
        correct: 'π/3',
        distractors: ['π/6', 'π/4', '2π/3'],
        explanation: '60° × (π / 180°) = π/3 radians.',
      },
      {
        subtopic: 'Coordinate Geometry (Circles)',
        advice: 'A circle with centre (h, k) and radius r has equation (x − h)² + (y − k)² = r².',
        prompt: 'What is the radius of the circle (x − 2)² + (y + 5)² = 36?',
        correct: '6',
        distractors: ['36', '18', '5'],
        explanation: 'Since r² = 36, the radius r = √36 = 6.',
      },
      {
        subtopic: 'Binomial Expansion',
        advice: 'Use Pascal’s triangle or ⁿCᵣ to find binomial coefficients in (a + b)ⁿ.',
        prompt: 'In the expansion of (x + 2)³, what is the coefficient of x²?',
        correct: '6',
        distractors: ['3', '2', '12'],
        explanation: '³C₁ × x² × 2¹ = 3 × 2 × x² = 6x².',
      },
    ]),
  ],
  Statistics: [
    () => {
      const rB = pick([2, 3, 4, 5]);
      const rr = pick([2, 3, 4]);
      const rA = rB * rr;
      return makeQuestion({
        subtopic: 'Absolute & Relative Risk',
        advice: 'Absolute risk = count/total in group. Relative risk = Risk(exposed) ÷ Risk(unexposed).',
        prompt: `Risk is ${rA}% in Group A and ${rB}% in Group B. What is the RELATIVE RISK of Group A compared to Group B?`,
        correct: `${rr}`,
        distractors: [`${rA - rB}%`, `${roundTo(1 / rr, 2)}`, `${rA + rB}%`],
        explanation: `Relative Risk = ${rA}% ÷ ${rB}% = ${rr}.`,
      });
    },
    () => {
      const n = pick([100, 400, 625, 900, 1600]);
      const moe = roundTo((1 / Math.sqrt(n)) * 100, 1);
      return makeQuestion({
        subtopic: 'Informal Confidence Intervals & Margin of Error',
        advice: 'For a sample proportion, the margin of error rule of thumb is approximately 1 / √n.',
        prompt: `A poll surveys n = ${n} voters. Using the 1/√n rule of thumb, what is the approximate margin of error?`,
        correct: `${moe}%`,
        distractors: [`${roundTo(moe / 2, 2)}%`, `${roundTo(moe * 2, 1)}%`, `${roundTo(100 / n, 2)}%`],
        explanation: `1 / √${n} = 1 / ${Math.sqrt(n)} = ${(1 / Math.sqrt(n)).toFixed(4)} ≈ ${moe}%.`,
      });
    },
    () => {
      const p = pick([0.04, 0.05, 0.1, 0.15]);
      const n = pick([200, 300, 400]);
      return makeQuestion({
        subtopic: 'Expected Counts',
        advice: 'Expected count = n × p (total trials multiplied by probability).',
        prompt: `A defect rate is ${p}. In a batch of ${n} items, what is the expected number of defective items?`,
        correct: Math.round(n * p),
        distractors: [Math.round(n / (p * 100)), Math.round(p * 100), Math.round(n * p * 2)],
        explanation: `Expected count = ${n} × ${p} = ${Math.round(n * p)}.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Normal Distribution',
        advice: 'In a normal distribution, ~68% lies within 1 SD, ~95% within 2 SD, and ~99.7% within 3 SD of the mean.',
        prompt: 'Test scores are normally distributed with mean 70 and standard deviation 10. Roughly what % of scores lie between 60 and 80?',
        correct: 'About 68%',
        distractors: ['About 95%', 'About 50%', 'About 99.7%'],
        explanation: '60 to 80 is μ ± 1σ, which contains approximately 68% of a normal distribution.',
      },
      {
        subtopic: 'Simulation-Based Tests',
        advice: 'Compare the observed result to the distribution generated under a "just-chance" model to judge strength of evidence.',
        prompt: 'In a simulation test under a "just-chance" model, your observed result occurs 0 times in 1,000 trials. This indicates:',
        correct: 'Strong evidence against the just-chance model',
        distractors: ['The just-chance model is proven true', 'The simulation failed', 'Sample size was 0'],
        explanation: 'An outcome almost impossible under chance alone gives strong evidence of a real difference/effect.',
      },
      {
        subtopic: 'Joint & Conditional Probability',
        advice: 'Check whether the question asks for a joint probability P(A and B) or conditional P(A | B).',
        prompt: 'In a two-way table of 200 people, 30 are both left-handed AND wear glasses. What is the JOINT probability P(Left ∩ Glasses)?',
        correct: '30/200 (0.15)',
        distractors: ['30/100', '170/200', '0.30'],
        explanation: 'Joint probability divides the intersection count (30) by the grand total (200) = 0.15.',
      },
    ]),
  ],
};

// ============================================================================
// PHASE 5: YEAR 13 (Mathematics & Statistics separate! Pages 61–76)
// ============================================================================
const Y13 = {
  Mathematics: [
    () => {
      const a = randInt(2, 5);
      const b = randInt(2, 6);
      return makeQuestion({
        subtopic: 'Complex Numbers (Modulus & Conjugate)',
        advice: 'For z = a + bi, the conjugate is a − bi and modulus is |z| = √(a² + b²).',
        prompt: `For the complex number z = ${a} − ${b}i, what is its conjugate z̄?`,
        correct: `${a} + ${b}i`,
        distractors: [`−${a} − ${b}i`, `−${a} + ${b}i`, `${b} − ${a}i`],
        explanation: `The complex conjugate flips the sign of the imaginary part: ${a} + ${b}i.`,
      });
    },
    () => {
      const triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10]];
      const [a, b, r] = pick(triples);
      return makeQuestion({
        subtopic: 'Complex Numbers (Polar Form)',
        advice: 'Use r = √(a² + b²) for the modulus and Argand quadrants for θ = arg(z).',
        prompt: `Find the modulus |z| of z = ${a} + ${b}i:`,
        correct: r,
        distractors: [a + b, r * r, b - a],
        explanation: `|z| = √(${a}² + ${b}²) = √${a * a + b * b} = ${r}.`,
      });
    },
    () => {
      const k = randInt(2, 5);
      return makeQuestion({
        subtopic: 'Calculus: Chain & Exponential Rules',
        advice: 'Recall d/dx[e^(kx)] = k·e^(kx), d/dx[ln(x)] = 1/x, and apply the chain rule for composite functions.',
        prompt: `Differentiate y = e^(${k}x) with respect to x:`,
        correct: `${k}e^(${k}x)`,
        distractors: [`e^(${k}x)`, `${k}xe^(${k - 1}x)`, `(1/${k})e^(${k}x)`],
        explanation: `By the chain rule, multiplying by the derivative of ${k}x gives ${k}e^(${k}x).`,
      });
    },
    () => {
      const a = randInt(2, 5);
      const upper = randInt(2, 3);
      const val = a * upper * upper; // integral of 2ax from 0 to upper = a * upper^2
      return makeQuestion({
        subtopic: 'Definite Integration (FTC)',
        advice: 'Integrate term by term to find F(x), then evaluate F(b) − F(a) via the Fundamental Theorem of Calculus.',
        prompt: `Evaluate the definite integral ∫₀^${upper} (${2 * a}x) dx:`,
        correct: val,
        distractors: [2 * a * upper, 2 * a, val * 2],
        explanation: `Antiderivative is ${a}x². Evaluating from 0 to ${upper}: ${a}(${upper}²) − 0 = ${val}.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Second Derivative & Concavity',
        advice: 'At a stationary point (f′=0): f″ > 0 indicates a local minimum (concave up); f″ < 0 indicates a local maximum; f″ = 0 changing sign indicates a point of inflection.',
        prompt: 'At x = 2, f′(2) = 0 and f″(2) = −5. What type of feature is at x = 2?',
        correct: 'Local maximum',
        distractors: ['Local minimum', 'Vertical asymptote', 'x-intercept'],
        explanation: 'f′(2) = 0 with f″(2) < 0 (concave down) means a local maximum.',
      },
      {
        subtopic: 'Trigonometric Identities',
        advice: 'Revise double-angle and compound-angle identities: sin(2θ) = 2sinθcosθ, cos(2θ) = cos²θ − sin²θ.',
        prompt: 'Which expression is identically equal to 2 sin(θ) cos(θ)?',
        correct: 'sin(2θ)',
        distractors: ['cos(2θ)', 'tan(2θ)', 'sin²(θ)'],
        explanation: 'By the double-angle formula, sin(2θ) = 2 sin(θ) cos(θ).',
      },
      {
        subtopic: 'Natural Logarithms & Rationalising',
        advice: 'Remember ln(eˣ) = x, e^(ln x) = x, and change-of-base log_b(x) = ln(x)/ln(b).',
        prompt: 'Simplify: ln(e⁵) − ln(1)',
        correct: '5',
        distractors: ['5 − e', 'e⁵', '4'],
        explanation: 'ln(e⁵) = 5 and ln(1) = 0, so 5 − 0 = 5.',
      },
    ]),
  ],
  Statistics: [
    () => {
      const x1 = randInt(1, 3);
      const x2 = x1 + 2;
      const p1 = pick([0.2, 0.4, 0.6]);
      const p2 = roundTo(1 - p1, 1);
      const ex = roundTo(x1 * p1 + x2 * p2, 2);
      return makeQuestion({
        subtopic: 'Discrete Random Variables (E(X) & SD)',
        advice: 'E(X) = Σ x·P(X=x). Standard deviation measures spread around the expected value.',
        prompt: `A discrete random variable X takes values ${x1} (prob ${p1}) and ${x2} (prob ${p2}). What is E(X)?`,
        correct: ex,
        distractors: [roundTo((x1 + x2) / 2, 2), x1 + x2, roundTo(x1 * p2 + x2 * p1, 2)],
        explanation: `E(X) = ${x1}(${p1}) + ${x2}(${p2}) = ${roundTo(x1 * p1, 2)} + ${roundTo(x2 * p2, 2)} = ${ex}.`,
      });
    },
    () => {
      const yrs = pick([20, 25, 50, 100]);
      const pct = roundTo(100 / yrs, 1);
      return makeQuestion({
        subtopic: 'Recurrence Intervals & Risk Communication',
        advice: 'A "1-in-N-year flood" has a 1/N chance EACH year—it does NOT mean waiting N years between floods!',
        prompt: `A "1-in-${yrs}-year flood" occurs this year. What is the probability of another one happening NEXT year?`,
        correct: `1/${yrs} (${pct}%)`,
        distractors: [`0% (safe for ${yrs - 1} years)`, `2/${yrs}`, '100%'],
        explanation: `Each year is independent with a 1/${yrs} (${pct}%) probability regardless of past floods.`,
      });
    },
    ...fromBank([
      {
        subtopic: 'Poisson Distribution',
        advice: 'Use Poisson when counting rare, independent events occurring randomly at a constant average rate λ in fixed space/time.',
        prompt: 'Which condition is REQUIRED to model counts with a Poisson distribution?',
        correct: 'Events occur independently at a constant average rate',
        distractors: ['Fixed number of trials n', 'Symmetrical bell curve always', 'Events occur in pairs'],
        explanation: 'Poisson models independent events occurring at a constant mean rate λ per interval.',
      },
      {
        subtopic: 'Bootstrapping & Formal Confidence Intervals',
        advice: 'Bootstrapping resamples WITH replacement from the original sample to estimate sampling variability.',
        prompt: 'How does the bootstrap method generate resamples from an original sample of size n?',
        correct: 'Sampling size n WITH replacement from the original sample',
        distractors: ['Sampling without replacement', 'Collecting brand new data from the population', 'Removing all outliers first'],
        explanation: 'Bootstrap resamples are drawn of size n with replacement from the observed sample.',
      },
      {
        subtopic: 'Randomisation Tests & Causal Inference',
        advice: 'Random allocation allows causal claims; randomisation tests shuffle group labels to test the chance-alone model.',
        prompt: 'In an experiment comparing two groups, why do we randomly allocate participants to treatments?',
        correct: 'To balance confounding variables so causal inferences can be made',
        distractors: ['To eliminate all variation', 'To ensure equal sample sizes only', 'To avoid needing consent'],
        explanation: 'Random allocation balances other variables across groups, supporting cause-and-effect conclusions.',
      },
      {
        subtopic: 'Conditioning & Diagnostic Testing',
        advice: 'P(Disease | Positive test) is NOT the same as P(Positive test | Disease)—watch base rates and reverse conditioning!',
        prompt: 'When screening for a rare condition (low base rate), even a 95%-accurate test can yield many false positives. Why?',
        correct: 'The huge number of healthy people means 5% false positives outnumber true positives',
        distractors: ['The test is broken', '95% means 95% of positives have the disease', 'Base rates do not affect screening'],
        explanation: 'Because healthy people make up nearly all of the population, a small false-positive rate yields many false alarms.',
      },
    ]),
  ],
};

const QUESTION_POOLS = {
  y9: Y9,
  y10: Y10,
  y11: Y11,
  y12: Y12,
  y13: Y13,
};

function mergeExtraPools(basePools, extraPools) {
  Object.entries(extraPools).forEach(([yearId, topicMap]) => {
    if (!basePools[yearId]) return;
    Object.entries(topicMap).forEach(([topic, extras]) => {
      if (Array.isArray(basePools[yearId][topic])) {
        basePools[yearId][topic].push(...extras);
      }
    });
  });
}

mergeExtraPools(QUESTION_POOLS, NZ_EXTRA_POOLS);
mergeExtraPools(AU_QUESTION_POOLS, AU_EXTRA_POOLS);

export const CURRICULA = [
  {
    id: 'nz',
    label: 'New Zealand',
    flag: '🇳🇿',
    syllabusName: 'Te Mātaiaho (Years 9–13)',
    years: SYLLABUS_YEARS,
    topicIcons: TOPIC_ICONS,
    topicDescriptions: NZ_TOPIC_DESCRIPTIONS,
    difficulties: DIFFICULTIES,
    pools: QUESTION_POOLS,
  },
  {
    id: 'au',
    label: 'Australia',
    flag: '🇦🇺',
    syllabusName: 'Mathematics K–10 (Years 7–10)',
    years: AU_YEARS,
    topicIcons: AU_TOPIC_ICONS,
    topicDescriptions: AU_TOPIC_DESCRIPTIONS,
    difficulties: AU_DIFFICULTIES,
    pools: AU_QUESTION_POOLS,
  },
];

export function getCurriculum(countryId) {
  return CURRICULA.find((c) => c.id === countryId) || CURRICULA[0];
}

/**
 * Generates 10 varied, non-duplicate questions for a chosen Country, Year, Topic & Difficulty.
 */
export function generateQuiz(
  countryId,
  yearId,
  topic,
  difficulty = 'mixed',
  count = 10,
  excludedPrompts = null
) {
  const curr = getCurriculum(countryId);
  const yearPool = curr.pools[yearId];
  if (!yearPool || !yearPool[topic]) {
    throw new Error(`No curriculum questions found for ${countryId} / ${yearId} / ${topic}`);
  }
  const effectiveDiff = difficulty === 'dynamic' ? 'standard' : difficulty;
  const generators = shuffle(yearPool[topic]);
  const initialPrompts = excludedPrompts ? new Set(excludedPrompts) : new Set();
  const { questions } = buildFromPool(generators, effectiveDiff, count, [], initialPrompts);

  if (questions.length < count) {
    const localSeen = new Set(questions.map((q) => q.prompt));
    const fallback = buildFromPool(generators, effectiveDiff, count, questions, localSeen);
    questions.length = 0;
    questions.push(...fallback.questions);
  }

  while (questions.length < count) {
    const gen = generators[questions.length % generators.length];
    questions.push(gen(effectiveDiff === 'mixed' ? 'standard' : effectiveDiff));
  }

  return shuffle(questions);
}

/**
 * Generates a single question at a target difficulty (used by Dynamic difficulty mode).
 */
export function generateSingleQuestion(
  countryId,
  yearId,
  topic,
  difficulty = 'standard',
  excludedPrompts = null,
  targetSubtopics = null
) {
  const curr = getCurriculum(countryId);
  const yearPool = curr.pools[yearId];
  if (!yearPool || !yearPool[topic]) {
    throw new Error(`No curriculum questions found for ${countryId} / ${yearId} / ${topic}`);
  }
  const effectiveDiff = difficulty === 'dynamic' || difficulty === 'mixed' ? 'standard' : difficulty;
  let generators = yearPool[topic];
  if (Array.isArray(targetSubtopics) && targetSubtopics.length > 0) {
    const subSet = new Set(targetSubtopics);
    const matching = generators.filter((g) => {
      if (g.isStatic) return subSet.has(g.staticSubtopic);
      return subSet.has(g(effectiveDiff).subtopic);
    });
    if (matching.length > 0) generators = matching;
  }
  const initialPrompts = excludedPrompts ? new Set(excludedPrompts) : new Set();
  const { questions } = buildFromPool(generators, effectiveDiff, 1, [], initialPrompts);
  if (questions.length > 0) return questions[0];
  const fallbackGen = shuffle(generators)[0];
  return fallbackGen(effectiveDiff);
}

/**
 * Generates a separate randomized 10-question set for each player in a Group sprint,
 * tracking used prompts across players so players receive different questions.
 */
export function generateUniqueQuizzesForPlayers(
  playerIds,
  countryId,
  yearId,
  topic,
  difficulty = 'mixed',
  count = 10
) {
  const usedPrompts = new Set();
  const byPlayer = {};

  playerIds.forEach((pid) => {
    const quiz = generateQuiz(countryId, yearId, topic, difficulty, count, usedPrompts);
    quiz.forEach((q) => usedPrompts.add(q.prompt));
    byPlayer[pid] = quiz;
  });

  return byPlayer;
}

/**
 * Generates a 10-question practice sprint focused on specific sub-topics the student missed.
 */
export function generateTargetedPracticeQuiz(
  countryId,
  yearId,
  topic,
  targetSubtopics,
  difficulty = 'mixed',
  count = 10
) {
  const curr = getCurriculum(countryId);
  const yearPool = curr.pools[yearId];
  if (!yearPool || !yearPool[topic]) {
    throw new Error(`No curriculum questions found for ${countryId} / ${yearId} / ${topic}`);
  }
  const subtopicSet = new Set(targetSubtopics);
  const generators = yearPool[topic];

  const matchingGens = generators.filter((g) => {
    if (g.isStatic) return subtopicSet.has(g.staticSubtopic);
    const sample = g(difficulty === 'mixed' ? 'standard' : difficulty);
    return subtopicSet.has(sample.subtopic);
  });

  const primaryPool = matchingGens.length > 0 ? matchingGens : generators;
  const { questions, seenPrompts } = buildFromPool(primaryPool, difficulty, count);

  if (questions.length < count) {
    const remaining = buildFromPool(generators, difficulty, count, questions, seenPrompts);
    return shuffle(remaining.questions);
  }

  return shuffle(questions);
}

/**
 * Grading thresholds from user specification:
 * A: 1000-750, B: 750-500, C: 500-300, D: 300-150, F: 150-0
 */
export function computeGrade(score) {
  if (score >= 750) {
    return {
      letter: 'A',
      tier: 'Maths Raceway Legend',
      color: '#bae6fd',
      summary: 'Mastery depth achieved — rapid, accurate curriculum fluency!',
    };
  }
  if (score >= 500) {
    return {
      letter: 'B',
      tier: 'Gold Sprinter',
      color: '#34d399',
      summary: 'Strong understanding! A little extra speed and polish will push you to an A.',
    };
  }
  if (score >= 300) {
    return {
      letter: 'C',
      tier: 'Silver Sprinter',
      color: '#fbbf24',
      summary: 'Solid foundation — review the missed skills below to sprint higher.',
    };
  }
  if (score >= 150) {
    return {
      letter: 'D',
      tier: 'Bronze Sprinter',
      color: '#fb923c',
      summary: 'Getting started — targeted practice on key concepts will boost your confidence.',
    };
  }
  return {
    letter: 'F',
    tier: 'Warming Up',
    color: '#f87171',
    summary: 'Keep going! Focus on the practice plan below and try another sprint.',
  };
}
