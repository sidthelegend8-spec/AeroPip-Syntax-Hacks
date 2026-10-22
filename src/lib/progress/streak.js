import { addDays, diffDays } from "./dates";

/** Consecutive active days ending today, or ending yesterday if today has no activity yet. */
export function currentStreak(dayKeys, today) {
  const days = new Set(dayKeys);
  let cursor = days.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (days.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export function longestStreak(dayKeys) {
  const sorted = [...new Set(dayKeys)].sort();
  let best = 0;
  let run = 0;
  sorted.forEach((day, i) => {
    run = i > 0 && diffDays(sorted[i - 1], day) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

export function streakStatus(dayKeys, today) {
  const current = currentStreak(dayKeys, today);
  const activeToday = dayKeys.includes(today);
  return {
    current,
    longest: Math.max(longestStreak(dayKeys), current),
    activeToday,
    atRisk: !activeToday && current > 0,
  };
}
