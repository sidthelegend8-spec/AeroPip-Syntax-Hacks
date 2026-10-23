// Learning reminders. Only the in-app channel exists in this version: nothing is emailed or pushed.
// A future email channel would add a consented, unsubscribable preference here and a server-side
// sender; the reminder logic below stays the same.

export const CHANNELS = {
  inApp: { available: true, label: "In-app reminders on your dashboard" },
};

/** The single in-app prompt to show today, or null. */
export function reminderFor(progress, profile) {
  if (profile.reminders.streak && progress.streak.atRisk) {
    return {
      kind: "streak",
      text: `Your ${progress.streak.current}-day streak is waiting. Finish a lesson or a practice session today to keep it going.`,
    };
  }
  if (profile.reminders.dailyGoal && !progress.goalMet && progress.todayXp > 0) {
    return {
      kind: "goal",
      text: `You're ${progress.dailyGoal - progress.todayXp} XP from today's goal. One more short lesson should do it.`,
    };
  }
  if (profile.reminders.dailyGoal && progress.todayXp === 0 && progress.lessonsCompleted > 0 && !progress.streak.atRisk) {
    return { kind: "start", text: `Today's goal is ${progress.dailyGoal} XP. A single lesson is a good start.` };
  }
  return null;
}
