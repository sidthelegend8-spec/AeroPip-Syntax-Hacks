import { conceptStats, subjectMastery } from "./mastery";
import { longestStreak } from "./streak";

export const ACHIEVEMENTS = [
  { id: "first-flight", title: "First Flight", description: "Complete your first lesson.", icon: "plane-takeoff" },
  { id: "airborne", title: "Airborne", description: "Complete five different lessons.", icon: "plane" },
  {
    id: "navigation-ready",
    title: "Navigation Ready",
    description: "Complete your first Navigation and Flight Planning lesson.",
    icon: "compass",
    subjectId: "navigation",
  },
  { id: "consistent-pilot", title: "Consistent Pilot", description: "Learn on 3 days in a row.", icon: "flame" },
  { id: "week-on-course", title: "Week on Course", description: "Learn on 7 days in a row.", icon: "calendar-check" },
  {
    id: "perfect-approach",
    title: "Perfect Approach",
    description: "Finish a lesson with every question right on the first try.",
    icon: "target",
  },
  { id: "goal-reached", title: "Goal Reached", description: "Meet your daily XP goal.", icon: "gauge" },
  { id: "debrief", title: "Debrief", description: "Clear 10 questions from your review list.", icon: "rotate-ccw" },
  {
    id: "fundamentals-mastered",
    title: "Fundamentals Mastered",
    description: "Complete every Flight Fundamentals lesson and master at least 80% of its concepts.",
    icon: "award",
  },
  {
    id: "cross-country-ready",
    title: "Cross-Country Ready",
    description: "Complete every Navigation and Flight Planning lesson.",
    icon: "map",
    subjectId: "navigation",
  },
  {
    id: "cleared-to-enter",
    title: "Cleared to Enter",
    description: "Complete every Airspace and Airports lesson.",
    icon: "layers",
    subjectId: "airspace",
  },
  {
    id: "weather-wise",
    title: "Weather Wise",
    description: "Complete every Aviation Weather lesson.",
    icon: "cloud-sun",
    subjectId: "weather",
  },
  {
    id: "within-limits",
    title: "Within Limits",
    description: "Complete every Performance and Weight and Balance lesson.",
    icon: "scale",
    subjectId: "performance",
  },
];

export const FUNDAMENTALS_MASTERY_THRESHOLD = 80;

/**
 * Replay events in order and record when each achievement's condition first became true.
 * `catalog.subjects` = [{ id, lessonIds, conceptIds }].
 */
export function evaluateAchievements(events, catalog) {
  const unlockedAt = {};
  const unlock = (id, at) => {
    if (!unlockedAt[id]) unlockedAt[id] = at;
  };

  const fundamentals = catalog.subjects.find((s) => s.id === "flight-fundamentals");
  const navigation = catalog.subjects.find((s) => s.id === "navigation");
  const airspace = catalog.subjects.find((s) => s.id === "airspace");
  const weather = catalog.subjects.find((s) => s.id === "weather");
  const performance = catalog.subjects.find((s) => s.id === "performance");
  const completed = new Set();
  const activeDays = [];
  const xpByDay = {};
  const answersByConcept = {};
  const statsByConcept = {};
  const openMisses = new Map();
  let clears = 0;

  const allDone = (subject) => subject && subject.lessonIds.every((id) => completed.has(id));
  const checkFundamentals = (at) => {
    if (!allDone(fundamentals)) return;
    const { percent } = subjectMastery(fundamentals.conceptIds, statsByConcept);
    if (percent >= FUNDAMENTALS_MASTERY_THRESHOLD) unlock("fundamentals-mastered", at);
  };

  const sorted = [...events].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  for (const e of sorted) {
    if (e.type === "lesson.completed" || e.type === "practice.completed") {
      if (!activeDays.includes(e.day)) activeDays.push(e.day);
      const streak = longestStreak(activeDays);
      if (streak >= 3) unlock("consistent-pilot", e.at);
      if (streak >= 7) unlock("week-on-course", e.at);

      const day = (xpByDay[e.day] ??= { xp: 0, goal: 0 });
      day.xp += e.xp || 0;
      day.goal = e.goalAtTime || day.goal;
      if (day.goal > 0 && day.xp >= day.goal) unlock("goal-reached", e.at);
    }

    if (e.type === "lesson.completed") {
      completed.add(e.lessonId);
      unlock("first-flight", e.at);
      if (completed.size >= 5) unlock("airborne", e.at);
      if (e.subjectId === "navigation") unlock("navigation-ready", e.at);
      if (e.total > 0 && e.correctFirstTry === e.total) unlock("perfect-approach", e.at);
      if (allDone(navigation)) unlock("cross-country-ready", e.at);
      if (allDone(airspace)) unlock("cleared-to-enter", e.at);
      if (allDone(weather)) unlock("weather-wise", e.at);
      if (allDone(performance)) unlock("within-limits", e.at);
      checkFundamentals(e.at);
    }

    if (e.type === "answer.recorded") {
      if (!e.correct) {
        openMisses.set(e.questionId, e.sessionId);
      } else if (openMisses.has(e.questionId) && openMisses.get(e.questionId) !== e.sessionId) {
        openMisses.delete(e.questionId);
        clears += 1;
        if (clears >= 10) unlock("debrief", e.at);
      }
      if (!e.retry) {
        for (const c of e.conceptIds) {
          (answersByConcept[c] ??= []).push(e);
          statsByConcept[c] = conceptStats(answersByConcept[c], null);
        }
        checkFundamentals(e.at);
      }
    }
  }

  // A course badge (one with a subjectId) only shows once its course is in the catalog.
  const offered = (a) => !a.subjectId || catalog.subjects.some((s) => s.id === a.subjectId);
  return ACHIEVEMENTS.filter(offered).map((a) => ({ ...a, unlockedAt: unlockedAt[a.id] ?? null }));
}
