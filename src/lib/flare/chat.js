import { checkGeneral, readable } from "./check";
import { reply } from "./reply";
import { MESSAGE_LIMIT } from "./route";
import { prepareSearch } from "./search";

// The conversation: takes a question, shows the reply, and lets the language model write when it is allowed to.

const KEPT = 60; // messages

/** What is saved: not the instructions for the model, and not how it was being shown. */
const plain = ({ write, writing, fresh, ...message }) => message;

/**
 * @param {{ writer: object, chats: object, getLibrary: () => Promise<object> }} parts
 * State: `learner`, `messages` and `busy`. A message is { id, from: "you", text } or { id, from: "flare", ...reply },
 * with `writing` while the model writes it and `written` once it has. `fresh` means it came in just now, so it is animated.
 */
export function createFlare({ writer, chats, getLibrary }) {
  let state = { learner: null, messages: [], busy: false };
  let lessons = null; // a promise
  let turn = 0; // goes up when the chat is emptied, so an answer still on its way knows it is too late
  const listeners = new Set();

  const set = (change) => {
    state = { ...state, ...change };
    listeners.forEach((run) => run());
  };
  const add = (message) => {
    const id = (state.messages.at(-1)?.id ?? 0) + 1;
    set({ messages: [...state.messages, { id, ...message }].slice(-KEPT) });
    return id;
  };
  const change = (id, fields) => set({ messages: state.messages.map((m) => (m.id === id ? { ...m, ...fields } : m)) });
  const save = () => chats.save(state.learner, state.messages.map(plain));

  function empty(more) {
    if (state.busy) writer.stop();
    turn++;
    set({ messages: [], busy: false, ...more });
  }

  async function openLessons() {
    lessons ??= getLibrary().then(async (library) => ({ library, search: await prepareSearch(library) }));
    try {
      return await lessons;
    } catch {
      lessons = null; // try again with the next question
      return {};
    }
  }

  /** Lets the model answer in place of our own tips. They come back if it fails or starts to talk about flying. */
  async function compose(id, { write, text: tips }, stillHere) {
    let latest = "";
    let allowed = true;
    change(id, { text: "", writing: true });
    try {
      await writer.write(write, (text) => {
        if (!allowed || !stillHere()) return;
        allowed = checkGeneral(text);
        if (!allowed) return writer.stop();
        latest = text;
        change(id, { text: readable(text, false) });
      });
    } catch {
      allowed = false;
    }
    if (!stillHere()) return;
    if (allowed && latest.trim()) change(id, { text: readable(latest, true), note: write.note, links: [], writing: false, written: true });
    else change(id, { text: tips, writing: false });
  }

  /** Runs one thing at a time, and drops it when the chat is emptied meanwhile. */
  async function alone(work) {
    if (state.busy || !state.learner) return;
    const mine = turn;
    const stillHere = () => turn === mine;
    set({ busy: true });
    await work(stillHere);
    if (!stillHere()) return;
    set({ busy: false });
    if (state.messages.length) await save();
  }

  return {
    getState: () => state,
    subscribe(run) {
      listeners.add(run);
      return () => listeners.delete(run);
    },

    /** @param {string} learner who is learning on this device now */
    async setLearner(learner) {
      if (state.learner === learner) return;
      empty({ learner });
      const messages = await chats.open(learner);
      if (state.learner === learner && state.messages.length === 0) set({ messages });
    },

    /** Loads the lessons ahead of the first question. */
    prepare: openLessons,

    /** @param {object} data events, progress, today and catalog, as they are now */
    send(text, data) {
      const question = text.trim().slice(0, MESSAGE_LIMIT);
      if (!question) return Promise.resolve();
      return alone(async (stillHere) => {
        const before = state.messages.at(-1);
        add({ from: "you", text: question, fresh: true });
        const found = await openLessons();
        if (!stillHere()) return;
        const answer = reply(question, { ...found, data, last: before?.kind === "lesson" ? before : undefined });
        if (answer.write) await writer.check(); // the first one can hold up all drawing for a moment, so nothing should move
        if (!stillHere()) return;
        const id = add({ from: "flare", ...answer, fresh: true });
        if (answer.write && ["stored", "ready"].includes(writer.getState().status)) await compose(id, answer, stillHere);
      });
    },

    /** Downloads and starts the model. If the last question was one for the model, it is answered then. */
    async getWriter() {
      if (!(await writer.start())) return;
      const last = state.messages.at(-1);
      if (last?.write && !last.written) await alone((stillHere) => compose(last.id, last, stillHere));
    },

    /** The window closes: what is in it won't be new the next time it opens. */
    settle() {
      if (state.messages.some((m) => m.fresh)) set({ messages: state.messages.map(({ fresh, ...message }) => message) });
    },

    async clearChat() {
      empty();
      await chats.remove();
    },

    /** Everything Flare keeps on this device: the chat and the downloaded model. */
    async clearAll() {
      empty();
      await Promise.all([chats.remove(), writer.remove()]);
    },
  };
}
