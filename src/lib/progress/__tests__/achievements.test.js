import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, evaluateAchievements } from "../achievements";

const catalog = {
  subjects: [
    { id: "flight-fundamentals", lessonIds: ["f1", "f2"], conceptIds: ["c1", "c2"] },
    { id: "navigation", lessonIds: ["n1", "n2", "n3", "n4"], conceptIds: ["n-c1"] },
    { id: "airspace", lessonIds: ["a1", "a2"], conceptIds: ["a-c1"] },
    { id: "weather", lessonIds: ["w1", "w2"], conceptIds: ["w-c1"] },
    { id: "performance", lessonIds: ["p1", "p2"], conceptIds: ["p-c1"] },
  ],
};

let seq = 0;
function at(day) {
  return `${day}T12:00:${String(seq++ % 60).padStart(2, "0")}Z`;
}
const lesson = (lessonId, subjectId, day, opts = {}) => ({
  type: "lesson.completed",
  lessonId,
  subjectId,
  day,
  at: at(day),
  xp: opts.xp ?? 20,
  correctFirstTry: opts.correct ?? 3,
  total: opts.total ?? 4,
  goalAtTime: opts.goal ?? 20,
  firstCompletion: true,
});
const answer = (questionId, conceptId, correct, sessionId, day = "2026-10-01") => ({
  type: "answer.recorded",
  questionId,
  lessonId: "f1",
  subjectId: "flight-fundamentals",
  conceptIds: [conceptId],
  correct,
  sessionId,
  day,
  at: at(day),
});

const unlocked = (events) =>
  Object.fromEntries(
    evaluateAchievements(events, catalog)
      .filter((a) => a.unlockedAt)
      .map((a) => [a.id, a.unlockedAt]),
  );

describe("evaluateAchievements", () => {
  it("defines every achievement with a title and description", () => {
    for (const a of ACHIEVEMENTS) {
      expect(a.title).toBeTruthy();
      expect(a.description).toBeTruthy();
    }
  });

  it("returns nothing unlocked with no events", () => {
    expect(unlocked([])).toEqual({});
  });

  it("unlocks First Flight at the first completed lesson", () => {
    const first = lesson("f1", "flight-fundamentals", "2026-10-01");
    expect(unlocked([first])["first-flight"]).toBe(first.at);
  });

  it("unlocks Airborne at exactly five distinct lessons", () => {
    const four = ["f1", "f2", "n1", "n2"].map((id, i) =>
      lesson(id, id.startsWith("f") ? "flight-fundamentals" : "navigation", `2026-10-0${i + 1}`),
    );
    expect(unlocked(four).airborne).toBeUndefined();
    const replay = lesson("f1", "flight-fundamentals", "2026-10-06");
    expect(unlocked([...four, replay]).airborne).toBeUndefined();
    const fifth = lesson("n3", "navigation", "2026-10-07");
    expect(unlocked([...four, replay, fifth]).airborne).toBe(fifth.at);
  });

  it("unlocks Navigation Ready on the first navigation lesson", () => {
    const f = lesson("f1", "flight-fundamentals", "2026-10-01");
    const n = lesson("n1", "navigation", "2026-10-02");
    expect(unlocked([f])["navigation-ready"]).toBeUndefined();
    expect(unlocked([f, n])["navigation-ready"]).toBe(n.at);
  });

  it("unlocks streak achievements at 3 and 7 consecutive days", () => {
    const days = ["2026-10-01", "2026-10-02", "2026-10-03", "2026-10-04", "2026-10-05", "2026-10-06", "2026-10-07"];
    const events = days.map((d) => lesson("f1", "flight-fundamentals", d));
    const result = unlocked(events);
    expect(result["consistent-pilot"]).toBe(events[2].at);
    expect(result["week-on-course"]).toBe(events[6].at);
    expect(unlocked(events.slice(0, 2))["consistent-pilot"]).toBeUndefined();
  });

  it("unlocks Perfect Approach only for a lesson with every first try correct", () => {
    expect(unlocked([lesson("f1", "flight-fundamentals", "2026-10-01", { correct: 3, total: 4 })])["perfect-approach"]).toBeUndefined();
    const perfect = lesson("f2", "flight-fundamentals", "2026-10-02", { correct: 4, total: 4 });
    expect(unlocked([perfect])["perfect-approach"]).toBe(perfect.at);
  });

  it("unlocks Goal Reached when one day's XP meets that day's goal", () => {
    const a1 = lesson("f1", "flight-fundamentals", "2026-10-01", { xp: 15, goal: 30 });
    const a2 = lesson("f2", "flight-fundamentals", "2026-10-02", { xp: 15, goal: 30 });
    expect(unlocked([a1, a2])["goal-reached"]).toBeUndefined();
    const a3 = lesson("n1", "navigation", "2026-10-02", { xp: 15, goal: 30 });
    expect(unlocked([a1, a2, a3])["goal-reached"]).toBe(a3.at);
  });

  it("unlocks Debrief after ten review clears", () => {
    const events = [];
    for (let i = 0; i < 10; i++) {
      events.push(answer(`q${i}`, "c1", false, "s-miss"));
      events.push(answer(`q${i}`, "c1", true, "s-review"));
    }
    expect(unlocked(events.slice(0, -1)).debrief).toBeUndefined();
    expect(unlocked(events).debrief).toBe(events.at(-1).at);
  });

  it("requires all lessons and 80% concept mastery for Fundamentals Mastered", () => {
    const lessons = [lesson("f1", "flight-fundamentals", "2026-10-01"), lesson("f2", "flight-fundamentals", "2026-10-02")];
    const masterC1 = [1, 2, 3].map((i) => answer(`m1-${i}`, "c1", true, `s${i}`));
    expect(unlocked([...lessons, ...masterC1])["fundamentals-mastered"]).toBeUndefined(); // 50% mastered
    const masterC2 = [1, 2, 3].map((i) => answer(`m2-${i}`, "c2", true, `s${i}`, "2026-10-03"));
    const all = [...lessons, ...masterC1, ...masterC2];
    expect(unlocked(all)["fundamentals-mastered"]).toBe(all.at(-1).at);
  });

  it("unlocks Cross-Country Ready when every navigation lesson is complete", () => {
    const events = ["n1", "n2", "n3"].map((id, i) => lesson(id, "navigation", `2026-10-0${i + 1}`));
    expect(unlocked(events)["cross-country-ready"]).toBeUndefined();
    const last = lesson("n4", "navigation", "2026-10-05");
    expect(unlocked([...events, last])["cross-country-ready"]).toBe(last.at);
  });

  it("unlocks Cleared to Enter when every Airspace and Airports lesson is complete", () => {
    const first = lesson("a1", "airspace", "2026-10-01");
    expect(unlocked([first])["cleared-to-enter"]).toBeUndefined();
    const last = lesson("a2", "airspace", "2026-10-02");
    expect(unlocked([first, last])["cleared-to-enter"]).toBe(last.at);
  });

  it("unlocks Weather Wise when every Aviation Weather lesson is complete", () => {
    const first = lesson("w1", "weather", "2026-10-01");
    expect(unlocked([first])["weather-wise"]).toBeUndefined();
    const last = lesson("w2", "weather", "2026-10-02");
    expect(unlocked([first, last])["weather-wise"]).toBe(last.at);
  });

  it("unlocks Within Limits when every Performance and Weight and Balance lesson is complete", () => {
    const first = lesson("p1", "performance", "2026-10-01");
    expect(unlocked([first])["within-limits"]).toBeUndefined();
    const last = lesson("p2", "performance", "2026-10-02");
    expect(unlocked([first, last])["within-limits"]).toBe(last.at);
  });

  it("leaves out a course's badge when that course is not in the catalog", () => {
    const twoCourses = { subjects: catalog.subjects.filter((s) => !["airspace", "weather", "performance"].includes(s.id)) };
    const everyLesson = [
      ...["f1", "f2"].map((id) => lesson(id, "flight-fundamentals", "2026-10-01")),
      ...["n1", "n2", "n3", "n4"].map((id) => lesson(id, "navigation", "2026-10-02")),
    ];
    const ids = evaluateAchievements(everyLesson, twoCourses).map((a) => a.id);
    expect(ids).not.toContain("cleared-to-enter");
    expect(ids).not.toContain("weather-wise");
    expect(ids).not.toContain("within-limits");
    expect(ids).toContain("cross-country-ready");
    expect(ids).toContain("first-flight");
  });

  it("ignores retry answers for mastery", () => {
    const lessons = [lesson("f1", "flight-fundamentals", "2026-10-01"), lesson("f2", "flight-fundamentals", "2026-10-02")];
    const retries = [1, 2, 3].flatMap((i) => [
      { ...answer(`r1-${i}`, "c1", true, `s${i}`), retry: true },
      { ...answer(`r2-${i}`, "c2", true, `s${i}`), retry: true },
    ]);
    expect(unlocked([...lessons, ...retries])["fundamentals-mastered"]).toBeUndefined();
  });
});
