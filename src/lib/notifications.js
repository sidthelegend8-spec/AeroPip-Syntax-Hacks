// Learning reminders shown inside the app. Pip's calls, which arrive while PilotPip is closed, are in src/lib/calls.

/** The single in-app prompt to show today, or null. Once a lesson is finished, Pip's card asks for today's study instead. */
export function reminderFor(progress, profile) {
  if (profile.reminders.streak && progress.streak.atRisk && progress.lessonsCompleted === 0) {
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
  return null;
}
