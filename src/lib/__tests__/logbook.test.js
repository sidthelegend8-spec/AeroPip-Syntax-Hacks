import { beforeEach, describe, expect, it, vi } from "vitest";
import { EMPTY, createLogbook } from "../logbook";

let saved;
let storage;
let time;
const open = () => createLogbook({ storage: () => storage, now: () => ++time });
const ANSWER = { question: "q1", lesson: "l1", topics: ["cg"], right: false };
const CALL = { mission: "taxi", call: "hold-short", right: false, good: ["runway"], missed: ["hold"], how: "voice" };

beforeEach(() => {
  saved = {};
  time = 0;
  storage = { getItem: (key) => saved[key] ?? null, setItem: (key, value) => void (saved[key] = value), removeItem: (key) => void delete saved[key] };
});

describe("the logbook", () => {
  it("starts empty and writes nothing until there is something to write", () => {
    expect(open().get()).toEqual(EMPTY);
    expect(saved).toEqual({});
  });
  it("keeps answers, calls and what is finished, also after a reload", () => {
    const book = open();
    book.addAnswer(ANSWER);
    book.addCall(CALL);
    book.finish("lessons", "l1");
    book.finish("missions", "taxi");
    book.finish("trips", "lake");
    const again = open().get();
    expect(again).toEqual(book.get());
    expect(again.answers).toEqual([{ ...ANSWER, at: 1 }]);
    expect(again.calls).toEqual([{ ...CALL, at: 2 }]);
    expect(again).toMatchObject({ lessons: { l1: 3 }, missions: { taxi: 4 }, trips: { lake: 5 } });
  });
  it("remembers the first time something was finished", () => {
    const book = open();
    book.finish("trips", "lake");
    book.finish("trips", "lake");
    expect(book.get().trips).toEqual({ lake: 1 });
  });
  it("gives the same object until something changes, and tells who is listening", () => {
    const book = open();
    const heard = vi.fn();
    const stop = book.subscribe(heard);
    const before = book.get();
    expect(book.get()).toBe(before);
    book.addCall(CALL);
    expect(heard).toHaveBeenCalledTimes(1);
    expect(book.get()).not.toBe(before);
    stop();
    book.clear();
    expect(heard).toHaveBeenCalledTimes(1);
  });
  it("does not lose what another tab wrote", () => {
    const [one, two] = [open(), open()];
    one.get();
    two.addCall(CALL);
    one.addAnswer(ANSWER);
    expect(open().get()).toMatchObject({ calls: [CALL], answers: [ANSWER] });
  });
  it("takes back the last call when the app misheard it, and only that one", () => {
    const book = open();
    book.addCall(CALL);
    book.addCall({ ...CALL, call: "taxi" });
    book.takeBack("taxi", "hold-short");
    expect(book.get().calls).toHaveLength(2);
    book.takeBack("taxi", "taxi");
    expect(book.get().calls).toMatchObject([CALL]);
  });
  it("stays small", () => {
    const book = open();
    for (let i = 0; i < 1100; i++) book.addAnswer({ ...ANSWER, question: `q${i}` });
    expect(book.get().answers).toHaveLength(1000);
    expect(book.get().answers.at(-1).question).toBe("q1099");
  });
  it("can be emptied", () => {
    const book = open();
    book.addCall(CALL);
    book.clear();
    expect(book.get()).toEqual(EMPTY);
    expect(saved).toEqual({});
  });
  it.each(["{", "null", "[]", '{"v":9}', '{"v":1,"answers":"x"}', '{"v":1,"answers":[null],"calls":[{}],"lessons":[],"missions":{},"trips":{}}'])("starts afresh when what is saved is damaged: %s", (text) => {
    saved["aeropip.logbook"] = text;
    expect(open().get()).toEqual(EMPTY);
  });
  it("works for this visit where the browser refuses storage", () => {
    const book = createLogbook({
      storage: () => {
        throw new Error("SecurityError");
      },
      now: () => 1,
    });
    book.addCall(CALL);
    expect(book.get().calls).toHaveLength(1);
  });
});
