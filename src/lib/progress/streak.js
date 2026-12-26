import { addDays, diffDays } from "./dates";

// A streak counts days of study. One missed day in any seven is a "weather day": real pilots stay down for weather
// too, so it doesn't break the streak, and it isn't counted as a day of study either.

const WEATHER_DAY_EVERY = 7;

/** The run the last day belongs to, the longest run, and the weather days that held them together. */
function walk(dayKeys) {
  const days = [...new Set(dayKeys)].sort();
  const weather = [];
  let run = 0;
  let best = 0;
  days.forEach((day, i) => {
    const gap = i > 0 ? diffDays(days[i - 1], day) : 0;
    const missed = addDays(day, -1);
    if (gap === 2 && canBeWeather(missed, weather)) {
      weather.push(missed);
      run += 1;
    } else {
      run = gap === 1 ? run + 1 : 1;
    }
    best = Math.max(best, run);
  });
  return { run, best, weather, last: days.at(-1) };
}

const canBeWeather = (day, weather) => weather.length === 0 || diffDays(weather.at(-1), day) >= WEATHER_DAY_EVERY;

/** Everything up to today. Days after it exist when a learner has flown west, and don't count yet. */
function upTo(dayKeys, today) {
  const flown = walk(dayKeys.filter((day) => day <= today));
  const yesterday = addDays(today, -1);
  const gap = flown.last ? diffDays(flown.last, today) : Infinity;
  const holding = gap === 2 && canBeWeather(yesterday, flown.weather); // yesterday was missed, and today can still save it
  return { ...flown, alive: gap <= 1 || holding, weather: holding ? [...flown.weather, yesterday] : flown.weather };
}

/** Days of study in the streak that ends today, or that studying today would carry on. */
export function currentStreak(dayKeys, today) {
  const { run, alive } = upTo(dayKeys, today);
  return alive ? run : 0;
}

export function longestStreak(dayKeys) {
  return walk(dayKeys).best;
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

/** The last seven days, ending today: [{ day, state: "done" | "weather" | "missed" | "today" }]. */
export function streakWeek(dayKeys, today) {
  const { weather } = upTo(dayKeys, today);
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6);
    const state = dayKeys.includes(day) ? "done" : day === today ? "today" : weather.includes(day) ? "weather" : "missed";
    return { day, state };
  });
}
