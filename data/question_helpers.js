/**
 * Shared question-building, randomisation, and pool-selection helpers
 * used across New Zealand (Te Mātaiaho) and Australia (NSW K–10) curricula.
 */

export const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function roundTo(num, dp = 2) {
  const factor = Math.pow(10, dp);
  return Math.round(num * factor) / factor;
}

export const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));

export function makeQuestion({
  subtopic,
  advice,
  prompt,
  correct,
  distractors,
  explanation,
  difficulty = 'standard',
}) {
  const correctStr = String(correct);
  const unique = new Set([correctStr]);
  const finalDistractors = [];
  for (const d of distractors) {
    const ds = String(d);
    if (!unique.has(ds)) {
      unique.add(ds);
      finalDistractors.push(ds);
    }
    if (finalDistractors.length === 3) break;
  }
  const fracMatch = correctStr.match(/^(-?\d+)\/(\d+)$/);
  const prefixUnitMatch = correctStr.match(/^([^\d\-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  let pad = 1;
  while (finalDistractors.length < 3) {
    const delta = pad * (pad % 2 === 0 ? 1 : -1);
    let candidate;
    if (Number.isFinite(Number(correct))) {
      candidate = String(roundTo(Number(correct) + delta, 4));
    } else if (fracMatch) {
      const num = Number(fracMatch[1]);
      const den = Number(fracMatch[2]);
      const nextNum = num + delta;
      candidate = nextNum === 0 ? `${num}/${den + 1}` : `${nextNum}/${den}`;
    } else if (prefixUnitMatch) {
      const prefix = prefixUnitMatch[1];
      const baseNum = Number(prefixUnitMatch[2]);
      const suffix = prefixUnitMatch[3];
      const step = Math.abs(baseNum) < 5 ? 1 : 2;
      const nextNum = roundTo(Math.max(0, baseNum + delta * step), 2);
      candidate = `${prefix}${nextNum}${suffix}`;
    } else {
      candidate = `${correctStr} (${pad})`;
    }
    if (!unique.has(candidate)) {
      unique.add(candidate);
      finalDistractors.push(candidate);
    }
    pad++;
  }
  const options = shuffle([correctStr, ...finalDistractors]);
  return {
    subtopic,
    advice,
    prompt,
    options,
    correctIndex: options.indexOf(correctStr),
    correctAnswer: correctStr,
    explanation,
    difficulty,
  };
}

export function fromBank(bankItems) {
  return bankItems.map((item) => {
    const fn = (diff) =>
      makeQuestion({
        ...item,
        difficulty: item.difficulty || diff || 'standard',
      });
    fn.isStatic = true;
    fn.staticDifficulty = item.difficulty || 'standard';
    fn.staticSubtopic = item.subtopic;
    return fn;
  });
}

export function buildFromPool(
  generators,
  difficulty = 'mixed',
  count = 10,
  seedQuestions = [],
  seedPrompts = new Set()
) {
  const dynamicGens = shuffle(generators.filter((g) => !g.isStatic));
  const staticGens = generators.filter((g) => g.isStatic);

  const questions = [...seedQuestions];
  const seenPrompts = new Set(seedPrompts);

  const mixCycle = ['simple', 'standard', 'extension'];
  const getTargetDiff = (idx) =>
    difficulty === 'mixed' ? mixCycle[idx % mixCycle.length] : difficulty;

  const matchingStatic = staticGens.filter((g) => g.staticDifficulty === difficulty);
  const orderedStatic =
    difficulty === 'mixed'
      ? shuffle(staticGens)
      : dynamicGens.length > 0
        ? shuffle(matchingStatic)
        : [
            ...shuffle(matchingStatic),
            ...shuffle(staticGens.filter((g) => g.staticDifficulty !== difficulty)),
          ];

  let attempts = 0;
  let staticIdx = 0;
  let dynIdx = 0;

  while (questions.length < count && attempts < 260) {
    const targetDiff = getTargetDiff(questions.length);
    let q;

    const useStatic =
      staticIdx < orderedStatic.length &&
      (dynamicGens.length === 0 || (attempts % 3 === 2 && staticIdx < orderedStatic.length));

    if (useStatic) {
      q = orderedStatic[staticIdx](targetDiff);
      staticIdx++;
    } else if (dynamicGens.length > 0) {
      const gen = dynamicGens[dynIdx % dynamicGens.length];
      dynIdx++;
      q = gen(targetDiff);
    } else if (staticIdx < orderedStatic.length) {
      q = orderedStatic[staticIdx](targetDiff);
      staticIdx++;
    } else {
      break;
    }

    attempts++;
    if (q && !seenPrompts.has(q.prompt)) {
      seenPrompts.add(q.prompt);
      questions.push(q);
    }
  }

  return { questions, seenPrompts };
}
