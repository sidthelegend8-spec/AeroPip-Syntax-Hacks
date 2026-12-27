import { describe, expect, it } from "vitest";
import { deriveProgress } from "@/lib/progress/derive";
import { buildAnswerEvent, buildLessonCompletedEvent } from "@/lib/progress/record";
import { answerProgress, readiness, tallyAnswers, trend, windowDays } from "../numbers";

// A small made-up curriculum, so every number below can be checked by hand.
const lesson = (id, title, concepts, extra) => ({ id, title, concepts: concepts.map(([cid, label]) => ({ id: cid, label })), isReview: false, ...extra });
const weather = {
  id: "weather",
  title: "Aviation Weather",
  shortTitle: "Weather",
  lessons: [
    lesson("clouds", "Clouds", [["fog", "Fog"], ["dew", "Dew point"]]),
    lesson("fronts", "Fronts", [["cold", "Cold fronts"]]),
    lesson("wx-review", "Weather Review", [], { isReview: true }),
  ],
};
const navigation = { id: "navigation", title: "Navigation and Flight Planning", shortTitle: "Navigation", lessons: [lesson("charts", "Charts", [["chart", "Sectional charts"]])] };
const subjects = [weather, navigation].map((s) => ({ ...s, lessonIds: s.lessons.map((l) => l.id), conceptIds: s.lessons.flatMap((l) => l.concepts.map((c) => c.id)) }));
const concepts = Object.fromEntries(subjects.flatMap((s) => s.lessons.flatMap((l) => l.concepts.map((c) => [c.id, { label: c.label, lessonId: l.id, subjectId: s.id }]))));
const catalog = { subjects, concepts };

const TODAY = "2026-12-26";
const at = (day) => ({ now: new Date(`${day}T15:00:00Z`), timeZone: "UTC", dailyGoal: 20 });
let n = 0;
/** Answers on one day, e.g. ask("2026-12-20", "fog", "110") for right, right, wrong. */
function ask(day, conceptId, marks, extra = {}) {
  const { lessonId, subjectId } = concepts[conceptId];
  return [...marks].map((m) => buildAnswerEvent({ questionId: `q${n++}`, lessonId, subjectId, conceptIds: [conceptId], correct: m === "1", context: "lesson", sessionId: `s-${day}`, ...extra }, at(day)));
}
const finish = (day, lessonId, subjectId = "weather") => buildLessonCompletedEvent([], { lessonId, subjectId, sessionId: `s-${day}`, correctFirstTry: 1, total: 1 }, at(day));

function learner(events) {
  const profile = { dailyGoal: 20, timeZone: "UTC" };
  return { events, today: TODAY, catalog, profile, progress: deriveProgress({ events, profile, today: TODAY, catalog }) };
}
const say = (request, events) => answerProgress(request, learner(events)).text;

describe("windows", () => {
  it("counts today in the last 7 and 30 days", () => {
    expect(windowDays("today", TODAY)).toEqual({ from: TODAY, to: TODAY });
    expect(windowDays("yesterday", TODAY)).toEqual({ from: "2026-12-25", to: "2026-12-25" });
    expect(windowDays("week", TODAY)).toEqual({ from: "2026-12-20", to: TODAY });
    expect(windowDays("last-week", TODAY)).toEqual({ from: "2026-12-13", to: "2026-12-19" });
    expect(windowDays("month", TODAY)).toEqual({ from: "2026-11-27", to: TODAY });
    expect(windowDays("all", TODAY)).toEqual({ from: null, to: null });
  });
});

describe("tallyAnswers", () => {
  const events = [
    ...ask("2026-12-19", "fog", "11"), // the day before the week starts
    ...ask("2026-12-20", "fog", "10"), // its first day
    ...ask("2026-12-26", "cold", "110"),
    ...ask("2026-12-26", "chart", "0"),
    ...ask("2026-12-26", "fog", "1", { retry: true }), // a second try never counts
  ];

  it("counts everything, first tries only", () => expect(tallyAnswers(events)).toEqual({ answered: 8, correct: 5, wrong: 3, accuracy: 63 }));
  it("counts one course in one window, including both edge days", () => {
    expect(tallyAnswers(events, { subjectId: "weather", ...windowDays("week", TODAY) })).toEqual({ answered: 5, correct: 3, wrong: 2, accuracy: 60 });
  });
  it("counts one topic and one lesson", () => {
    expect(tallyAnswers(events, { conceptId: "fog" })).toMatchObject({ answered: 4, correct: 3, accuracy: 75 });
    expect(tallyAnswers(events, { lessonId: "charts" })).toMatchObject({ answered: 1, correct: 0, accuracy: 0 });
  });
  it("has no percentage without answers, instead of 0%", () => expect(tallyAnswers([])).toEqual({ answered: 0, correct: 0, wrong: 0, accuracy: null }));
});

describe("trend", () => {
  it("compares the last 7 days with the 7 before", () => {
    const events = [...ask("2026-12-15", "fog", "11000"), ...ask("2026-12-24", "fog", "11110")];
    expect(trend(events, TODAY)).toMatchObject({ direction: "up", change: 40, before: { accuracy: 40 }, now: { accuracy: 80 } });
  });
  it("calls a small change steady", () => {
    const events = [...ask("2026-12-15", "fog", "1111111111"), ...ask("2026-12-24", "fog", "11111111111111111110")];
    expect(trend(events, TODAY)).toMatchObject({ direction: "steady", change: -5 });
  });
  it("won't judge from a handful of answers", () => {
    expect(trend([...ask("2026-12-15", "fog", "1111"), ...ask("2026-12-24", "fog", "11110")], TODAY).direction).toBeNull();
  });
});

describe("readiness for the next lesson", () => {
  const ready = (events) => readiness(learner(events), "weather");

  it("has nothing to check before the first lesson", () => expect(ready([])).toMatchObject({ verdict: "first", next: { id: "clouds" } }));
  it("is ready when the lesson before went well", () => {
    expect(ready([...ask("2026-12-26", "fog", "111"), ...ask("2026-12-26", "dew", "11"), finish("2026-12-26", "clouds")])).toMatchObject({ verdict: "ready", next: { id: "fronts" }, waiting: 0, shaky: [] });
  });
  it("points at open mistakes and shaky topics from the lesson before", () => {
    const result = ready([...ask("2026-12-26", "fog", "100"), ...ask("2026-12-26", "dew", "11"), finish("2026-12-26", "clouds")]);
    expect(result).toMatchObject({ verdict: "almost", waiting: 2, shaky: ["Fog"] });
  });
  it("looks at the whole course before a review lesson", () => {
    const result = ready([...ask("2026-12-20", "fog", "0"), finish("2026-12-20", "clouds"), ...ask("2026-12-26", "cold", "111"), finish("2026-12-26", "fronts")]);
    expect(result).toMatchObject({ verdict: "almost", next: { id: "wx-review" }, waiting: 1, shaky: ["Fog"] });
  });
  it("knows when the course is finished", () => {
    expect(ready(["clouds", "fronts", "wx-review"].map((id) => finish("2026-12-26", id)))).toMatchObject({ verdict: "finished", next: null });
  });
});

describe("the sentences carry exactly the numbers worked out above", () => {
  const events = [
    ...ask("2026-12-16", "fog", "10100"),
    ...ask("2026-12-24", "fog", "10"),
    ...ask("2026-12-26", "dew", "1111"),
    ...ask("2026-12-26", "chart", "0"),
    finish("2026-12-24", "clouds"),
    finish("2026-12-26", "charts", "navigation"),
  ];

  it("right answers in a course this week", () => {
    expect(say({ metric: "correct", subjectId: "weather", window: "week" }, events)).toBe("You got 5 of 6 Aviation Weather questions right in the last 7 days. That's 83%.");
    expect(say({ metric: "wrong", window: "week" }, events)).toBe("You missed 2 of 7 questions in the last 7 days. The other 5 were right.");
    expect(say({ metric: "answered", window: "today" }, events)).toBe("You answered 5 questions today, and got 4 of them right.");
  });
  it("says plainly when there is nothing to count, and gives what there is", () => {
    expect(say({ metric: "correct", subjectId: "navigation", window: "last-week" }, events)).toBe(
      "You haven't answered any Navigation and Flight Planning questions between Dec 13 and Dec 19. Over all time it's 0 of 1 right (0%).",
    );
    expect(say({ metric: "correct", window: "all" }, [])).toBe("You haven't answered any questions yet. Your numbers start with your first lesson.");
  });
  it("weakest topics, with how many answers they rest on", () => {
    expect(say({ metric: "weakest" }, events)).toBe("Your weakest topic is Fog: 2 of your last 5 right.\nToo early to judge: Sectional charts, with only 1 answer so far.");
    expect(say({ metric: "weakest", subjectId: "weather" }, events)).toBe("Your weakest topic in Aviation Weather is Fog: 2 of your last 5 right.");
    expect(say({ metric: "weakest", subjectId: "navigation" }, events)).toBe("Too early to say. A topic needs at least 3 answers, and the most you have on one in Navigation and Flight Planning is 1.");
    expect(say({ metric: "weakest" }, [])).toMatch(/haven't answered any questions yet/);
    expect(say({ metric: "weakest" }, ask("2026-12-26", "dew", "1111"))).toBe("No weak topics right now. Every topic you've practiced is mastered.");
  });
  it("strongest topics need at least 3 answers", () => {
    expect(say({ metric: "strongest" }, events)).toBe("Your strongest topic is Dew point: 4 of your last 4 right.");
    expect(say({ metric: "strongest" }, ask("2026-12-26", "dew", "11"))).toBe("Not enough answers to say yet. A topic needs at least 3 answers before I call it strong.");
  });
  it("streak, XP, goal, lessons, mistakes", () => {
    expect(say({ metric: "streak" }, events)).toMatch(/^Your streak is \d+ days?\./);
    expect(say({ metric: "xp" }, events)).toBe("You have 50 XP in total, and earned 25 of it today.");
    expect(say({ metric: "goal" }, events)).toBe("You've reached today's goal: 25 of 20 XP.");
    expect(say({ metric: "lessons" }, events)).toBe("You've finished 2 of 4 lessons.\nAviation Weather: 1 of 3\nNavigation and Flight Planning: 1 of 1");
    expect(say({ metric: "lessons", subjectId: "weather" }, events)).toBe("You've finished 1 of 3 lessons in Aviation Weather.");
    expect(say({ metric: "review" }, events)).toBe("5 questions are waiting on your review list. They leave it once you get them right in a later session.");
    expect(say({ metric: "review" }, [])).toBe("Your review list is empty. Nothing to clear.");
  });
  it("trend", () => {
    expect(say({ metric: "trend" }, events)).toBe("You're improving. You got 71% right in the last 7 days (5 of 7), up from 40% in the 7 days before (2 of 5).");
    expect(say({ metric: "trend" }, ask("2026-12-26", "dew", "1111"))).toBe(
      "I can't tell yet. I compare the last 7 days with the 7 before, and need at least 5 answers in each. You have 4 and 0.",
    );
  });
  it("readiness is about our lessons, never about an exam", () => {
    const text = say({ metric: "ready", subjectId: "weather" }, events);
    expect(text).toBe("Almost. Your next lesson is Fronts. First clear 4 missed questions from Clouds, and practice Fog.");
    expect(say({ metric: "exam" }, events)).toMatch(/can't tell you that/);
    expect(say({ metric: "exam" }, events)).not.toMatch(/\d/);
  });
  it("admits what isn't recorded", () => expect(say({ metric: "time" }, events)).toMatch(/doesn't time lessons/));

  it("offers only links inside PilotPip", () => {
    for (const metric of ["weakest", "strongest", "correct", "wrong", "answered", "accuracy", "streak", "xp", "goal", "lessons", "review", "trend", "ready", "exam", "time", "overview", "next", "achievements"]) {
      const { links = [], text } = answerProgress({ metric }, learner(events));
      expect(text.length).toBeGreaterThan(10);
      expect(text).not.toMatch(/undefined|NaN|null/);
      for (const { href, label } of links) {
        expect(href).toMatch(/^\/[a-z]/);
        expect(label).toBeTruthy();
      }
    }
  });
  it("works for somebody who has done nothing yet", () => {
    for (const metric of ["weakest", "strongest", "accuracy", "streak", "xp", "goal", "lessons", "review", "trend", "ready", "overview", "next", "achievements"]) {
      expect(answerProgress({ metric }, learner([])).text).not.toMatch(/undefined|NaN|null/);
    }
  });
});
