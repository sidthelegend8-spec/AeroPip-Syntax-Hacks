import { diffDays } from "../progress/dates";

// How Pip feels, from the days a learner has studied. Being away never costs a stage, a badge or XP.

export const DAYS_TO = { cold: 1, dusty: 3, asleep: 7 };

/** { mood, daysAway }, or null before the first day of study. `daysAway` is whole days without study. */
export function pipMood(dayKeys, today) {
  const days = [...new Set(dayKeys)].filter((day) => day <= today).sort();
  const last = days.at(-1);
  if (!last) return null;
  if (last === today) {
    const before = days.at(-2);
    const wasAsleep = before && diffDays(before, today) - 1 >= DAYS_TO.asleep;
    return { mood: wasAsleep ? "awake" : "flying", daysAway: 0 };
  }
  const daysAway = diffDays(last, today) - 1;
  const mood = daysAway >= DAYS_TO.asleep ? "asleep" : daysAway >= DAYS_TO.dusty ? "dusty" : daysAway >= DAYS_TO.cold ? "cold" : "waiting";
  return { mood, daysAway };
}
