// What you did, kept in this browser's localStorage. There is no account and no server, so this is the only copy.
//   answers: the first try at each lesson question     calls: the first try at each radio call
//   lessons, missions, trips: when each was first finished, by id

const KEY = "aeropip.logbook";
const KEPT = 1000; // answers, and calls

export const EMPTY = { v: 1, answers: [], calls: [], lessons: {}, missions: {}, trips: {} };

const isText = (value) => typeof value === "string";
const isList = (value, fits) => Array.isArray(value) && value.every(fits);
const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value) && Object.values(value).every(Number.isFinite);
const isAnswer = (a) => isText(a?.question) && isText(a.lesson) && isList(a.topics, isText) && typeof a.right === "boolean";
const isCall = (c) => isText(c?.mission) && isText(c.call) && isList(c.good, isText) && isList(c.missed, isText) && typeof c.right === "boolean";
const isLogbook = (b) => b?.v === 1 && isList(b.answers, isAnswer) && isList(b.calls, isCall) && isRecord(b.lessons) && isRecord(b.missions) && isRecord(b.trips);

function parse(text) {
  try {
    const book = JSON.parse(text);
    return isLogbook(book) ? book : EMPTY;
  } catch {
    return EMPTY;
  }
}

export function createLogbook({ storage, now = Date.now }) {
  let text = null; // as it was last read or written, so an unchanged logbook stays the same object
  let book = EMPTY;
  const listeners = new Set();

  function read() {
    let current = text;
    try {
      current = storage().getItem(KEY);
    } catch {
      return book; // refused, for example in a private window: it lasts until the tab is closed
    }
    if (current !== text) {
      text = current;
      book = parse(current);
    }
    return book;
  }

  function write(next) {
    book = next;
    try {
      if (next === EMPTY) storage().removeItem(KEY);
      else storage().setItem(KEY, JSON.stringify(next));
      text = storage().getItem(KEY);
    } catch {
      // the same: kept for this visit only
    }
    listeners.forEach((run) => run());
  }

  const add = (list, entry) => write({ ...read(), [list]: [...read()[list], { ...entry, at: now() }].slice(-KEPT) });

  return {
    get: read,
    subscribe(run) {
      listeners.add(run);
      return () => listeners.delete(run);
    },
    /** @param {{ question: string, lesson: string, topics: string[], right: boolean }} answer */
    addAnswer: (answer) => add("answers", answer),
    /** @param {{ mission: string, call: string, right: boolean, good: string[], missed: string[], how: "voice" | "tap" }} call */
    addCall: (call) => add("calls", call),
    /** For a call the app misheard: it never happened. */
    takeBack(mission, call) {
      const { calls } = read();
      const last = calls.at(-1);
      if (last?.mission === mission && last.call === call) write({ ...read(), calls: calls.slice(0, -1) });
    },
    /** @param {"lessons" | "missions" | "trips"} what */
    finish: (what, id) => read()[what][id] || write({ ...read(), [what]: { ...read()[what], [id]: now() } }),
    clear: () => write(EMPTY),
  };
}
