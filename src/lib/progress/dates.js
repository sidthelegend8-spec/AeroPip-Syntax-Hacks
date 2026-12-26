// Calendar-day helpers. A "day key" is "YYYY-MM-DD" in the learner's time zone at the moment
// something happened. Arithmetic on keys uses UTC midnights, so DST shifts never create
// fractional days.

const DAY_MS = 86_400_000;
const formatters = new Map();

export function safeTimeZone(timeZone) {
  if (!timeZone) return "UTC";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return timeZone;
  } catch {
    return "UTC";
  }
}

export function browserTimeZone() {
  try {
    return safeTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  } catch {
    return "UTC";
  }
}

export function dayKey(date, timeZone) {
  const zone = safeTimeZone(timeZone);
  let fmt = formatters.get(zone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
    formatters.set(zone, fmt);
  }
  const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function keyToUtc(key) {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(key, n) {
  return new Date(keyToUtc(key) + n * DAY_MS).toISOString().slice(0, 10);
}

/** Whole days from `from` to `to` (positive when `to` is later). */
export function diffDays(from, to) {
  return Math.round((keyToUtc(to) - keyToUtc(from)) / DAY_MS);
}

/** Short weekday label for a day key, e.g. "Tue". */
export function weekdayLabel(key) {
  return new Date(keyToUtc(key)).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
}

/** Full weekday name for a day key, e.g. "Tuesday". */
export function weekdayName(key) {
  return new Date(keyToUtc(key)).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
}
