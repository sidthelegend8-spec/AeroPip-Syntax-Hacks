// XP rules. XP is computed once, when an activity is recorded, and stored on its event.

export const XP_RULES = {
  lessonBase: 15,
  lessonAccuracyBonus: 10,
  lessonReplay: 5,
  practiceMinQuestions: 5,
  practicePerCorrect: 1,
  practiceSessionCap: 20,
  reviewPerCleared: 2,
  reviewSessionCap: 20,
  practiceDailyCap: 60, // shared by practice and review sessions
};

/** The most one activity can earn. The server refuses anything above it. */
export const MAX_EVENT_XP = Math.max(XP_RULES.lessonBase + XP_RULES.lessonAccuracyBonus, XP_RULES.practiceSessionCap, XP_RULES.reviewSessionCap);

const clamp01 = (n) => Math.min(1, Math.max(0, Number(n) || 0));

/**
 * XP for completing a lesson.
 * First completion: base + accuracy bonus. Replays: the first replay of that lesson each day earns
 * a small amount, later replays that day earn nothing.
 */
export function lessonXp({ lessonId, accuracy, day }, priorEvents) {
  const completions = priorEvents.filter((e) => e.type === "lesson.completed" && e.lessonId === lessonId);
  if (completions.length === 0) {
    return {
      xp: XP_RULES.lessonBase + Math.round(XP_RULES.lessonAccuracyBonus * clamp01(accuracy)),
      firstCompletion: true,
    };
  }
  const replaysToday = completions.filter((e) => e.day === day && !e.firstCompletion).length;
  return { xp: replaysToday === 0 ? XP_RULES.lessonReplay : 0, firstCompletion: false };
}

/** XP for a practice or review session, respecting per-session and per-day caps. */
export function practiceXp({ mode, total, correct, day }, priorEvents) {
  let raw;
  if (mode === "review") {
    raw = Math.min(correct * XP_RULES.reviewPerCleared, XP_RULES.reviewSessionCap);
  } else {
    if (total < XP_RULES.practiceMinQuestions) return 0;
    raw = Math.min(correct * XP_RULES.practicePerCorrect, XP_RULES.practiceSessionCap);
  }
  const earnedToday = priorEvents
    .filter((e) => e.type === "practice.completed" && e.day === day)
    .reduce((sum, e) => sum + (e.xp || 0), 0);
  return Math.max(0, Math.min(raw, XP_RULES.practiceDailyCap - earnedToday));
}
