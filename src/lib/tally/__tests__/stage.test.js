import { describe, expect, it } from "vitest";
import { TALLY_STAGES, evolutionInSession, tallyProgress } from "../stage";

const range = (prefix, n) => Array.from({ length: n }, (_, i) => `${prefix}${i + 1}`);

// Same shape as the real catalog: 8 Flight Fundamentals lessons, 10 Navigation lessons.
const catalog = {
  subjects: [
    { id: "flight-fundamentals", lessonIds: range("f", 8), conceptIds: range("fc", 5) },
    { id: "navigation", lessonIds: range("n", 10), conceptIds: range("nc", 5) },
  ],
};
const ALL_CONCEPTS = [...range("fc", 5), ...range("nc", 5)];

// A tiny event log builder with strictly increasing timestamps.
function log() {
  const events = [];
  let minute = 0;
  const stamp = () => {
    minute += 1;
    const at = new Date(Date.UTC(2026, 9, 1, 0, minute)).toISOString();
    return { at, day: at.slice(0, 10) };
  };
  const api = {
    events,
    lesson(lessonId, sessionId = `s-${lessonId}`) {
      const subjectId = lessonId.startsWith("f") ? "flight-fundamentals" : "navigation";
      events.push({ type: "lesson.completed", lessonId, subjectId, sessionId, ...stamp() });
      return api;
    },
    lessons(ids) {
      ids.forEach((id) => api.lesson(id));
      return api;
    },
    answer(conceptId, correct = true, retry = false, sessionId = "s") {
      events.push({ type: "answer.recorded", conceptIds: [conceptId], correct, retry, questionId: `q-${conceptId}`, sessionId, ...stamp() });
      return api;
    },
    master(conceptIds, sessionId = "s") {
      for (const c of conceptIds) api.answer(c, true, false, sessionId).answer(c, true, false, sessionId).answer(c, true, false, sessionId);
      return api;
    },
    timed(correct, total = 15) {
      events.push({ type: "practice.completed", mode: "timed", timed: true, correct, total, ...stamp() });
      return api;
    },
    last() {
      return events[events.length - 1];
    },
  };
  return api;
}

const ALL_LESSONS = [...range("f", 8), ...range("n", 10)];

describe("tallyProgress", () => {
  it("starts every learner as a paper plane", () => {
    const t = tallyProgress([], catalog);
    expect(t).toMatchObject({ stage: 0, id: "paper" });
    expect(t.reached).toEqual([{ stage: 0, at: null, sessionId: null }]);
    expect(t.next).toMatchObject({ stage: 1, id: "trainer", current: 0, target: 1 });
  });

  it("becomes a trainer with the first lesson, stamped with that lesson's time", () => {
    const l = log().lesson("f1");
    const t = tallyProgress(l.events, catalog);
    expect(t).toMatchObject({ stage: 1, id: "trainer" });
    expect(t.reached[1]).toEqual({ stage: 1, at: l.last().at, sessionId: "s-f1" });
    expect(t.next).toMatchObject({ stage: 2, current: 1, target: 3 });
  });

  it("counts a replayed lesson once", () => {
    const t = tallyProgress(log().lesson("f1").lesson("f1").lesson("f1").events, catalog);
    expect(t.stage).toBe(1);
  });

  it("evolves in order: 12 lessons without finishing Flight Fundamentals stays a sport plane", () => {
    const t = tallyProgress(log().lessons(["f1", "f2", ...range("n", 10)]).events, catalog);
    expect(t).toMatchObject({ stage: 2, id: "sport" });
    expect(t.next).toMatchObject({ stage: 3, id: "twin", current: 2, target: 8 });
  });

  it("walks the lesson stages: twin, turboprop, regional jet", () => {
    expect(tallyProgress(log().lessons(range("f", 8)).events, catalog).stage).toBe(3);
    expect(tallyProgress(log().lessons([...range("f", 8), ...range("n", 4)]).events, catalog).stage).toBe(4);
    const all = tallyProgress(log().lessons(ALL_LESSONS).events, catalog);
    expect(all).toMatchObject({ stage: 5, id: "regional" });
    expect(all.next).toMatchObject({ stage: 6, current: 0, target: 6 });
  });

  it("needs 60% of concepts mastered for the airliner", () => {
    const l = log().lessons(ALL_LESSONS).master(ALL_CONCEPTS.slice(0, 5));
    expect(tallyProgress(l.events, catalog).stage).toBe(5);
    l.master(["nc1"]);
    expect(tallyProgress(l.events, catalog)).toMatchObject({ stage: 6, id: "airliner" });
  });

  it("needs 90% mastery and a timed set at 80% or better for the final stage", () => {
    const l = log().lessons(ALL_LESSONS).master(ALL_CONCEPTS.slice(0, 9)).timed(11);
    expect(tallyProgress(l.events, catalog).stage).toBe(6);
    l.timed(12);
    const t = tallyProgress(l.events, catalog);
    expect(t).toMatchObject({ stage: 7, id: "super", next: null });
  });

  it("ignores untimed practice and in-lesson retries", () => {
    const l = log().lessons(ALL_LESSONS).master(ALL_CONCEPTS.slice(0, 9));
    l.events.push({ type: "practice.completed", mode: "mixed", timed: false, correct: 10, total: 10, at: "2026-10-02T00:00:00.000Z", day: "2026-10-02" });
    expect(tallyProgress(l.events, catalog).stage).toBe(6);
    const r = log().lessons(ALL_LESSONS).master(ALL_CONCEPTS.slice(0, 5)).answer("nc1", true, true).answer("nc1", true, true).answer("nc1", true, true);
    expect(tallyProgress(r.events, catalog).stage).toBe(5);
  });

  it("never downgrades when mastery later slips", () => {
    const l = log().lessons(ALL_LESSONS).master(ALL_CONCEPTS.slice(0, 6));
    expect(tallyProgress(l.events, catalog).stage).toBe(6);
    l.answer("fc1", false).answer("fc2", false).answer("fc3", false);
    const t = tallyProgress(l.events, catalog);
    expect(t.stage).toBe(6);
    // The next goal still reflects where the learner is now.
    expect(t.next).toMatchObject({ stage: 7, current: 3, target: 9 });
  });

  it("replays events in time order whatever order they arrive in", () => {
    const l = log().lessons(["f1", "f2", "f3"]);
    expect(tallyProgress([...l.events].reverse(), catalog).stage).toBe(2);
  });

  it("needs any two full courses for the regional jet once there are three courses", () => {
    const three = {
      subjects: [...catalog.subjects, { id: "airspace", lessonIds: range("a", 10), conceptIds: range("ac", 5) }],
    };
    const fundamentalsAndAirspace = [...range("f", 8), ...range("a", 10)];
    const t = tallyProgress(log().lessons(fundamentalsAndAirspace).events, three);
    expect(t).toMatchObject({ stage: 5, id: "regional" });
    const almost = tallyProgress(log().lessons([...range("f", 8), ...range("n", 9), ...range("a", 9)]).events, three);
    expect(almost.stage).toBe(4);
    expect(almost.next).toMatchObject({ stage: 5, current: 1, target: 2 });
  });

  it("caps the concept goals at 60 and 120 in a large catalog", () => {
    const big = {
      subjects: [
        { id: "flight-fundamentals", lessonIds: range("f", 8), conceptIds: range("fc", 100) },
        { id: "navigation", lessonIds: range("n", 10), conceptIds: range("nc", 100) },
      ],
    };
    const l = log().lessons(ALL_LESSONS).master(range("fc", 59));
    expect(tallyProgress(l.events, big).next).toMatchObject({ stage: 6, current: 59, target: 60 });
    l.master(["fc60"]);
    const t = tallyProgress(l.events, big);
    expect(t.stage).toBe(6);
    expect(t.next).toMatchObject({ stage: 7, target: 120 });
    expect(t.goals[6]).toBe("Master 60 concepts.");
    expect(t.goals[7]).toBe("Master 120 concepts and score 80% or better on a timed practice.");
  });

  it("states goals with the counts this catalog actually needs", () => {
    const t = tallyProgress([], catalog);
    expect(t.goals[5]).toBe("Complete every lesson in any 2 courses.");
    expect(t.goals[6]).toBe("Master 6 concepts.");
    expect(t.goals[7]).toBe("Master 9 concepts and score 80% or better on a timed practice.");
  });

  it("describes all eight stages with a goal", () => {
    expect(TALLY_STAGES.map((s) => s.id)).toEqual(["paper", "trainer", "sport", "twin", "turboprop", "regional", "airliner", "super"]);
    expect(TALLY_STAGES.every((s) => s.name && s.goal)).toBe(true);
  });
});

describe("evolutionInSession", () => {
  it("reports the evolution a session caused, from and to", () => {
    const t = tallyProgress(log().lessons(["f1", "f2", "f3"]).events, catalog);
    expect(evolutionInSession(t, "s-f3")).toEqual({ from: 1, to: 2 });
    expect(evolutionInSession(t, "s-f2")).toBeNull();
  });

  it("jumps more than one stage when one lesson unlocks several", () => {
    // The 8th Fundamentals lesson is also the 12th lesson: twin and turboprop at once.
    const t = tallyProgress(log().lessons([...range("n", 4), ...range("f", 8)]).events, catalog);
    expect(evolutionInSession(t, "s-f8")).toEqual({ from: 2, to: 4 });
  });

  it("credits an evolution caused by answers inside the session", () => {
    const l = log().lessons(ALL_LESSONS).master(ALL_CONCEPTS.slice(0, 5)).master(["nc1"], "review-1").lesson("f1", "review-1");
    expect(evolutionInSession(tallyProgress(l.events, catalog), "review-1")).toEqual({ from: 5, to: 6 });
  });
});
