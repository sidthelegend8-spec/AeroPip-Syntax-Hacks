import { diffDays } from "./dates";

// Mastery is measured per concept from the learner's most recent answers.
export const MASTERY = {
  window: 5,
  practicingAt: 0.6,
  masteredAt: 0.8,
  minAttempts: 3,
  refreshAfterDays: 21,
};

export const MASTERY_LEVELS = {
  new: { label: "New", order: 0 },
  learning: { label: "Learning", order: 1 },
  practicing: { label: "Practicing", order: 2 },
  mastered: { label: "Mastered", order: 3 },
};

/** `answers` are this concept's answer events in chronological order (retries excluded). */
export function conceptStats(answers, today) {
  if (answers.length === 0) {
    return { level: "new", score: 0, attempts: 0, lastDay: null, refreshDue: false };
  }
  const recent = answers.slice(-MASTERY.window);
  const score = recent.filter((a) => a.correct).length / recent.length;
  const last = answers[answers.length - 1];
  let level = "learning";
  if (score >= MASTERY.masteredAt && answers.length >= MASTERY.minAttempts && last.correct) level = "mastered";
  else if (score >= MASTERY.practicingAt) level = "practicing";
  const refreshDue = level === "mastered" && today != null && diffDays(last.day, today) >= MASTERY.refreshAfterDays;
  return { level, score, attempts: answers.length, lastDay: last.day, refreshDue };
}

export function subjectMastery(conceptIds, statsByConcept) {
  const total = conceptIds.length;
  const mastered = conceptIds.filter((id) => statsByConcept[id]?.level === "mastered").length;
  return { mastered, total, percent: total ? Math.round((mastered / total) * 100) : 0 };
}
