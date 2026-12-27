import { reply } from "./reply";
import { MESSAGE_LIMIT } from "./route";
import { prepareSearch } from "./search";

const KEPT = 60; // messages

/**
 * The conversation with Flare. It lasts until the tab is closed or reloaded, and is never saved or sent.
 * State: `messages` and `busy`. A message is { id, from: "you", text } or { id, from: "flare", ...reply }.
 * @param {{ getLibrary: () => Promise<object> }} parts
 */
export function createFlare({ getLibrary }) {
  let state = { messages: [], busy: false };
  let lessons = null; // a promise
  let turn = 0; // goes up when the chat is cleared, so an answer still on its way knows it is too late
  const listeners = new Set();

  const set = (change) => {
    state = { ...state, ...change };
    listeners.forEach((run) => run());
  };
  const add = (message) => set({ messages: [...state.messages, { id: (state.messages.at(-1)?.id ?? 0) + 1, ...message }].slice(-KEPT) });

  async function openLessons() {
    lessons ??= getLibrary().then(async (library) => ({ library, search: await prepareSearch(library) }));
    try {
      return await lessons;
    } catch {
      lessons = null; // try again with the next question
      return {};
    }
  }

  return {
    getState: () => state,
    subscribe(run) {
      listeners.add(run);
      return () => listeners.delete(run);
    },

    /** Loads the lessons ahead of the first question. */
    prepare: openLessons,

    /** @param {{ book: object, catalog: object }} data the logbook as it is now */
    async send(text, data) {
      const question = text.trim().slice(0, MESSAGE_LIMIT);
      if (!question || state.busy) return;
      const mine = turn;
      const before = state.messages.at(-1);
      set({ busy: true });
      add({ from: "you", text: question });
      const found = await openLessons();
      if (turn !== mine) return;
      add({ from: "flare", ...reply(question, { ...found, data, last: before?.kind === "lesson" ? before : undefined }) });
      set({ busy: false });
    },

    clear() {
      turn++;
      set({ messages: [], busy: false });
    },
  };
}
