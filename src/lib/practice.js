// Practice-set selection. Pool entries are { question, lessonId, subjectId }.

export const PRACTICE_SIZES = { standard: 10, timed: 15 };
export const TIMED_SECONDS = 15 * 60;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle(items, seed) {
  const random = mulberry32(seed);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Shuffle within each lesson, then deal round-robin so a short set still covers many lessons. */
function spreadAcrossLessons(entries, count, seed) {
  const groups = new Map();
  for (const e of seededShuffle(entries, seed)) {
    if (!groups.has(e.lessonId)) groups.set(e.lessonId, []);
    groups.get(e.lessonId).push(e);
  }
  const lanes = seededShuffle([...groups.values()], seed + 1);
  const picked = [];
  for (let round = 0; picked.length < count && lanes.some((l) => l.length > round); round++) {
    for (const lane of lanes) {
      if (lane[round] && picked.length < count) picked.push(lane[round]);
    }
  }
  return seededShuffle(picked, seed + 2);
}

export function buildPracticeSet({ mode, subjectId, lessonId, count, pool, reviewQueue = [], weakConcepts = [], seed }) {
  switch (mode) {
    case "lesson":
      return seededShuffle(pool.filter((e) => e.lessonId === lessonId), seed).slice(0, count);
    case "subject":
      return spreadAcrossLessons(pool.filter((e) => e.subjectId === subjectId), count, seed);
    case "mixed":
    case "timed":
      return spreadAcrossLessons(subjectId ? pool.filter((e) => e.subjectId === subjectId) : pool, count, seed);
    case "review": {
      const byId = new Map(pool.map((e) => [e.question.id, e]));
      return reviewQueue.map((r) => byId.get(r.questionId)).filter(Boolean).slice(0, count);
    }
    case "weak": {
      const picked = [];
      for (const conceptId of weakConcepts) {
        const matches = seededShuffle(
          pool.filter((e) => e.question.conceptIds.includes(conceptId) && !picked.includes(e)),
          seed,
        );
        picked.push(...matches.slice(0, Math.max(1, Math.ceil(count / weakConcepts.length))));
        if (picked.length >= count) break;
      }
      return picked.slice(0, count);
    }
    default:
      throw new Error(`Unknown practice mode: ${mode}`);
  }
}

/** How a set went, overall and by concept and lesson. `answers[i]` belongs to `items[i]`; a missing one counts as wrong. */
export function scoreSet(items, answers) {
  const byConcept = {};
  const byLesson = {};
  const add = (tally, id, correct) => {
    tally[id] ??= { correct: 0, total: 0 };
    tally[id].correct += correct;
    tally[id].total += 1;
  };
  items.forEach((item, i) => {
    const correct = answers[i]?.correct ? 1 : 0;
    for (const conceptId of item.question.conceptIds) add(byConcept, conceptId, correct);
    add(byLesson, item.lessonId, correct);
  });
  return { correct: answers.filter((a) => a?.correct).length, byConcept, byLesson };
}

/** Concepts scored below 70% in a session, weakest first, mapped to the lesson that teaches them. */
export function recommendFromResults(byConcept, lessonForConcept, limit = 3) {
  return Object.entries(byConcept)
    .map(([conceptId, r]) => ({ conceptId, lessonId: lessonForConcept[conceptId], accuracy: r.total ? r.correct / r.total : 0 }))
    .filter((r) => r.accuracy < 0.7 && r.lessonId)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, limit);
}

/** Stable 32-bit hash for seeding shuffles from ids. */
export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
