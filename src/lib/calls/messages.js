// What Pip says when calling, by whole days away. The same moods as on Learn (src/lib/tally/mood-words.js).

const CALLS = {
  0: { title: "Pip is holding short of the runway", body: "One question and you're cleared.", mood: "waiting", url: "/preflight" },
  1: { title: "Pip's engine is getting cold", body: "One question warms it up.", mood: "cold", url: "/preflight" },
  3: { title: "Pip is gathering dust", body: "One question gets Pip moving again.", mood: "dusty", url: "/preflight" },
  7: { title: "Pip is asleep in the hangar", body: "We'll stop calling. Come by any time.", mood: "asleep", url: "/learn" },
};

export const CALL_DAYS = Object.keys(CALLS).map(Number);
export const LAST_CALL = Math.max(...CALL_DAYS);

/** The call after this many days away, or null if Pip doesn't call that day. */
export function callFor(daysAway) {
  if (!CALLS[daysAway]) return null;
  const { mood, ...call } = CALLS[daysAway];
  return { ...call, image: `/pip/moods/v1/${mood}.webp` };
}
