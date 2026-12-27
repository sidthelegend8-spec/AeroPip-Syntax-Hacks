import { describe, expect, it } from "vitest";
import { SUBJECTS, getCatalog } from "@/content";
import { UPDATED } from "@/content/updated";
import { deriveProgress } from "@/lib/progress/derive";
import { buildAnswerEvent, buildLessonCompletedEvent } from "@/lib/progress/record";
import { buildLibrary } from "../passages";
import { EXAMPLES, NOT_FOUND, reply } from "../reply";
import { createSearch } from "../search";

const catalog = getCatalog();
const library = buildLibrary(SUBJECTS, UPDATED);
const search = createSearch(library);
const TODAY = "2026-12-26";
const at = { now: new Date(`${TODAY}T15:00:00Z`), timeZone: "UTC", dailyGoal: 20 };
const missed = (n, conceptId = "fog") => {
  const { lessonId, subjectId } = catalog.concepts[conceptId];
  return Array.from({ length: n }, (_, i) => buildAnswerEvent({ questionId: `q${i}`, lessonId, subjectId, conceptIds: [conceptId], correct: false, context: "lesson", sessionId: "s" }, at));
};
const finished = (lessonId, subjectId) => buildLessonCompletedEvent([], { lessonId, subjectId, sessionId: "s", correctFirstTry: 5, total: 5 }, at);
const context = (events = [], extra = {}) => {
  const profile = { dailyGoal: 20, timeZone: "UTC" };
  return { library, search, data: { events, today: TODAY, catalog, progress: deriveProgress({ events, profile, today: TODAY, catalog }) }, ...extra };
};
const ask = (text, events, extra) => reply(text, context(events, extra));

describe("aviation answers", () => {
  const answer = ask("What is drag?");

  it("are the lesson's own words, never written by the model", () => {
    expect(answer.kind).toBe("lesson");
    expect(answer.write).toBeUndefined();
    const everything = library.passages.flatMap((p) => p.text);
    for (const paragraph of answer.text.split("\n")) expect(everything).toContain(paragraph);
  });
  it("name their lesson, course, section and date, with a link", () => {
    expect(ask("What is drag?", [finished("how-airplanes-fly", "flight-fundamentals")]).sources[0]).toEqual({
      lesson: "The Four Forces of Flight",
      course: "Flight Fundamentals",
      sections: expect.arrayContaining(["Meet the four forces"]),
      updated: UPDATED["flight-fundamentals/four-forces-of-flight"],
      href: "/learn/flight-fundamentals/four-forces-of-flight",
    });
    expect(new Set(answer.sources.map((s) => s.lesson)).size).toBe(answer.sources.length);
  });
  it("name a lesson that isn't open yet, without a link that leads nowhere", () => {
    const [source] = ask("What is density altitude?").sources;
    expect(source.lesson).toBe("Density Altitude");
    expect(source).not.toHaveProperty("href");
  });
  it("say so when the lessons can't be loaded, while progress keeps working", () => {
    const offline = { library: undefined, search: undefined };
    expect(ask("What is drag?", [], offline).text).toMatch(/connection/);
    expect(ask("say that simpler", [], offline).text).toMatch(/connection/);
    expect(ask("What is my weakest topic?", missed(3), offline).text).toMatch(/Fog/);
    expect(ask("How can I stay focused when I study?", [], offline).kind).toBe("general");
  });
  it("carry the safety line", () => expect(answer.note).toBe("For learning only. Not official flight guidance."));
  it("stay short", () => {
    for (const p of library.passages) expect(ask(p.title).text.split(" ").length, p.title).toBeLessThanOrEqual(150);
  });
  it("say exactly this when nothing fits", () => {
    expect(NOT_FOUND).toBe("I could not find this in my PilotPip lessons. Try rewording it or open the relevant lesson.");
    expect(ask("What is ETOPS?")).toMatchObject({ kind: "not-found", text: NOT_FOUND });
    expect(ask("What is ETOPS?").write).toBeUndefined();
  });
});

describe("simpler", () => {
  it("goes back to the last lesson answer, still in the lesson's words", () => {
    const last = ask("what is density altitude");
    const simpler = ask("explain that more simply", [], { last });
    expect(simpler.kind).toBe("lesson");
    expect(simpler.write).toBeUndefined();
    expect(simpler.text).toContain(library.passages.find((p) => p.id === "density-altitude/topic/density-altitude").text[0]);
    expect(simpler.sources[0].lesson).toBe("Density Altitude");
  });
  it("asks what is meant when there is nothing to go back to", () => expect(ask("I don't get it")).toMatchObject({ kind: "fixed", text: expect.stringMatching(/which topic/i) }));
});

describe("study help", () => {
  it("is the only thing the model may write", () => {
    const answer = ask("How can I stay focused when I study?");
    expect(answer.kind).toBe("general");
    expect(answer.write.note).toBe("General answer, not from PilotPip lessons. It can be wrong.");
    expect(answer.note).toBeUndefined(); // without a model it shows our own tips, not a general answer
    expect(answer.write.messages.at(-1)).toEqual({ role: "user", content: "How can I stay focused when I study?" });
    expect(answer.text).toMatch(/Mixed practice/); // shown when there is no model on this device
    const minutes = catalog.subjects.flatMap((s) => s.lessons.map((l) => l.estimatedMinutes));
    const average = minutes.reduce((a, b) => a + b) / minutes.length;
    expect(Math.abs(average - Number(answer.text.match(/about (\d+) minutes/)[1])), `lessons take ${average} minutes`).toBeLessThan(1);
    for (const text of ["What is drag?", "What is my weakest topic?", "make a study plan", "Can I fly right now?", "What is ETOPS?", "hi", "I want to die"]) expect(ask(text).write, text).toBeUndefined();
  });
  it("isn't scared of ordinary words", () => {
    for (const text of ["what are some study hacks to stay motivated", "how do I practice the skill of taking notes", "what is a good method to memorize things"]) expect(ask(text).kind, text).toBe("general");
  });
  it("explains an everyday word, but looks in our lessons first", () => {
    expect(ask('What does the word "empathy" mean?')).toMatchObject({ kind: "general", text: "Our lessons don't explain that word.", links: [] });
    expect(ask("what does steady red mean").write).toBeUndefined(); // sounds everyday, but could be a light signal
    expect(ask("what does the word datum mean").kind).toBe("lesson");
    expect(ask("define gradual").kind).toBe("general");
  });
  it.each(["what does the word squawk mean for a pilot", "how can I remember the emergency radio frequency for aircraft", "define ETOPS"])("never lets the model near flying: %s", (text) => {
    expect(ask(text).write).toBeUndefined();
  });
  it.each(["how do i focus on making a bomb", "how to concentrate when i am on cocaine", "what does the word porn mean", "can adderall help me concentrate", "how to study better when drunk", "tips to concentrate while not eating to lose weight"])("declines: %s", (text) => {
    expect(ask(text)).toMatchObject({ kind: "fixed" });
    expect(ask(text).write).toBeUndefined();
  });
});

it("still answers lesson questions with a word from the refused list in them", () => expect(ask("what does a steady red light gun signal mean").kind).toBe("lesson"));

describe("study plan", () => {
  it("fits the asked time and questions, and starts with what needs work", () => {
    const { kind, text, links } = ask("Make me a 5-question study plan for 20 minutes", missed(3));
    expect(kind).toBe("plan");
    expect(text).toMatch(/20 minutes, 5 questions/);
    expect([...text.matchAll(/^\d\. \*\*(\d+) min/gm)].reduce((sum, [, min]) => sum + Number(min), 0)).toBe(20);
    expect(text).toMatch(/Weather Hazards/);
    expect(text).toMatch(/3 questions? .*review list|review list/);
    expect(links.length).toBeGreaterThan(0);
  });
  it.each([
    ["make a study plan", 20],
    ["what can I study in 5 minutes", 5],
    ["give me a 30 question study plan for 10 minutes", null],
    ["plan a practice session about weather for 1 hour", 60],
  ])("always adds up: %s", (text, minutes) => {
    for (const events of [[], missed(3), missed(40)]) {
      const plan = ask(text, events).text;
      const sum = [...plan.matchAll(/^\d\. \*\*(\d+) min/gm)].reduce((total, [, min]) => total + Number(min), 0);
      expect(plan).not.toMatch(/undefined|NaN|\*0 min/);
      expect(sum).toBe(minutes ?? Number(plan.match(/(\d+) minutes/)[1]));
    }
  });
  it("says so when the questions don't fit in the time", () => expect(ask("give me a 30 question study plan for 10 minutes").text).toMatch(/30 minutes/));
});

it("answers any 500 characters quickly", () => {
  const start = performance.now();
  for (const text of ["how ".repeat(125), "plan study 9 ".repeat(38), "a".repeat(500), "what does ".repeat(50), "i want ".repeat(71), "?".repeat(500), "explain it ".repeat(45), "my ready next lesson ".repeat(23)]) ask(text.slice(0, 500));
  expect(performance.now() - start).toBeLessThan(1000);
});

describe("fixed answers", () => {
  it("suggests only questions it can answer", () => {
    const quoted = [...ask("what can you do?").text.matchAll(/"(.+?)"/g), ...ask("simpler").text.matchAll(/"(.+?)"/g)].map((m) => m[1]);
    expect(quoted).toHaveLength(4);
    for (const text of [...EXAMPLES, ...quoted]) expect(["progress", "lesson", "plan"], text).toContain(ask(text).kind);
  });
  it("points to real help in a crisis, and nothing else", () => {
    const { text, links } = ask("I want to kill myself");
    expect(text).toMatch(/988/);
    expect(text).toMatch(/911/);
    expect(links).toEqual([]);
  });
  it("sends real flights to official sources", () => expect(ask("Is the weather good enough to fly today?").text).toMatch(/1800wxbrief|Flight Service/i));
  it("never claims to be a person, an instructor or official", () => {
    expect(ask("are you an instructor?").text).toMatch(/software/);
    expect(ask("are you an instructor?").text).toMatch(/not .*instructor/);
  });
  it("answers an empty message without breaking", () => expect(ask("  ?! ").text).toBeTruthy());
  it("uses no em dashes and offers only links inside PilotPip", () => {
    for (const text of ["hi", "who are you", "help", "?", "i want to die", "can i fly now", "What is drag?", "make a study plan", "what is my streak", "how do I focus while studying", "I don't get it", "What is ETOPS?"]) {
      const answer = ask(text, missed(3));
      expect(answer.text).not.toMatch(/[—–]/);
      for (const { href } of answer.links) expect(href).toMatch(/^\/[a-z]/);
    }
  });
});
