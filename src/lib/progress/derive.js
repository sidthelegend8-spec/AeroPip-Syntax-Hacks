import { pipMood } from "../tally/mood";
import { tallyProgress } from "../tally/stage";
import { evaluateAchievements } from "./achievements";
import { addDays } from "./dates";
import { MASTERY_LEVELS, conceptStats, subjectMastery } from "./mastery";
import { reviewLedger } from "./review";
import { streakStatus, streakWeek } from "./streak";

const byTime = (a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0);

/**
 * Everything the UI shows about a learner, computed from the event log.
 * `catalog.subjects` = [{ id, lessonIds, conceptIds }].
 */
export function deriveProgress({ events, profile, today, catalog }) {
  const log = [...events].sort(byTime);
  const rewarded = log.filter((e) => e.type === "lesson.completed" || e.type === "practice.completed");
  const answers = log.filter((e) => e.type === "answer.recorded");
  const firstTryAnswers = answers.filter((e) => !e.retry);

  const totalXp = rewarded.reduce((sum, e) => sum + e.xp, 0);
  const xpOn = (day) => rewarded.filter((e) => e.day === day).reduce((sum, e) => sum + e.xp, 0);
  const todayXp = xpOn(today);
  const dailyGoal = profile.dailyGoal;

  const activityDays = [...new Set(rewarded.map((e) => e.day))];

  const lessons = {};
  for (const e of log.filter((e) => e.type === "lesson.completed")) {
    const entry = (lessons[e.lessonId] ??= {
      completions: 0,
      bestAccuracy: 0,
      firstCompletedAt: e.at,
      lastCompletedAt: e.at,
    });
    entry.completions += 1;
    entry.bestAccuracy = Math.max(entry.bestAccuracy, e.accuracy);
    entry.lastCompletedAt = e.at;
  }
  const completed = new Set(Object.keys(lessons));

  const answersByConcept = {};
  for (const e of firstTryAnswers) {
    for (const c of e.conceptIds) (answersByConcept[c] ??= []).push(e);
  }
  const concepts = {};
  for (const subject of catalog.subjects) {
    for (const c of subject.conceptIds) concepts[c] = conceptStats(answersByConcept[c] ?? [], today);
  }

  const subjects = {};
  for (const subject of catalog.subjects) {
    const done = subject.lessonIds.filter((id) => completed.has(id)).length;
    subjects[subject.id] = {
      completed: done,
      total: subject.lessonIds.length,
      percentComplete: subject.lessonIds.length ? Math.round((done / subject.lessonIds.length) * 100) : 0,
      mastery: subjectMastery(subject.conceptIds, concepts),
    };
  }

  const { queue, clears } = reviewLedger(log);

  const weakConcepts = Object.entries(concepts)
    .filter(([, s]) => s.attempts > 0 && (s.level !== "mastered" || s.refreshDue))
    .sort(([, a], [, b]) => MASTERY_LEVELS[a.level].order - MASTERY_LEVELS[b.level].order || a.score - b.score)
    .map(([id]) => id);

  const xpHistory = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6);
    return { day, xp: xpOn(day) };
  });

  const lastAnswers = Object.fromEntries(answers.map((e) => [e.questionId, { at: e.at, correct: e.correct }]));
  const practices = log.filter((e) => e.type === "practice.completed");

  // The course being learned: where the last lesson was. A practice question from another course doesn't change it.
  const lastActive = [...log].reverse().find((e) => e.type === "lesson.completed" || e.context === "lesson");

  return {
    totalXp,
    todayXp,
    dailyGoal,
    goalMet: todayXp >= dailyGoal,
    goalPercent: Math.min(100, Math.round((todayXp / dailyGoal) * 100)),
    streak: streakStatus(activityDays, today),
    week: streakWeek(activityDays, today),
    mood: pipMood(activityDays, today),
    preflightDone: practices.some((e) => e.mode === "preflight" && e.day === today),
    activityDays,
    lessons,
    completedLessonIds: completed,
    lessonsCompleted: completed.size,
    concepts,
    subjects,
    weakConcepts,
    reviewQueue: queue,
    reviewCleared: clears.length,
    achievements: evaluateAchievements(log, catalog),
    // Tally, the mascot (shown as Pip). An "A-check" is a mastered concept that is due a refresher.
    tally: { ...tallyProgress(log, catalog), checksDue: Object.values(concepts).filter((c) => c.refreshDue).length },
    xpHistory,
    practiceHistory: practices.filter((e) => e.mode !== "preflight").reverse(),
    lastAnswers,
    answered: firstTryAnswers.length,
    answeredCorrect: firstTryAnswers.filter((e) => e.correct).length,
    lastActiveSubjectId: lastActive?.subjectId ?? null,
  };
}
