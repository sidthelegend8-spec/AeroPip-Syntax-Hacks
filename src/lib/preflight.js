import { hashSeed, seededShuffle } from "./practice";

// The daily question ("Daily Preflight"): one quick question a day, or three easy ones to wake Pip after a week away.
// Always real questions, from lessons the learner has finished.

export const WAKE_UP_QUESTIONS = 3;
const QUICK = new Set(["multiple-choice", "scenario", "image-choice", "true-false"]);

/** Practice-pool entries to ask today. The same all day, because the shuffle is seeded with the date. */
export function preflightQuestions({ pool, progress, today }) {
  const { completedLessonIds, lastAnswers, mood } = progress;
  const known = seededShuffle(
    pool.filter((e) => completedLessonIds.has(e.lessonId) && QUICK.has(e.question.format)),
    hashSeed(today),
  );
  if (mood?.mood === "asleep") return easyStart(known, lastAnswers);
  const answeredAt = (e) => lastAnswers[e.question.id]?.at ?? "";
  return known.sort((a, b) => (answeredAt(a) < answeredAt(b) ? -1 : answeredAt(a) > answeredAt(b) ? 1 : 0)).slice(0, 1);
}

/** Questions answered right last time come first, one per lesson, then whatever fills the set. */
function easyStart(known, lastAnswers) {
  const right = known.filter((e) => lastAnswers[e.question.id]?.correct);
  const onePerLesson = right.filter((e, i) => right.findIndex((r) => r.lessonId === e.lessonId) === i);
  return [...new Set([...onePerLesson, ...right, ...known])].slice(0, WAKE_UP_QUESTIONS);
}
