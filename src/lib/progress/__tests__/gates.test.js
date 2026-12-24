import { describe, expect, it } from "vitest";
import { gateRows } from "../gates";

const lesson = (order, extra) => ({ id: `l${order}`, order, title: `Lesson title ${order}`, estimatedMinutes: 6, ...extra });
const subject = { id: "s", lessons: [lesson(1), lesson(2), lesson(3), lesson(4, { isReview: true })], lessonIds: ["l1", "l2", "l3", "l4"] };
const rows = (done, options) =>
  gateRows(subject, { completedLessonIds: new Set(done), lessons: Object.fromEntries(done.map((id) => [id, { bestAccuracy: 0.834 }])) }, { isCurrentSubject: true, ...options });

describe("the gates on a course's path", () => {
  it("lights every finished gate and the next one, and locks the rest", () => {
    expect(rows(["l1"]).map((r) => [r.state, r.lit])).toEqual([["completed", true], ["current", true], ["locked", false], ["locked", false]]);
  });

  it("offers the next lesson, or resumes the one already started", () => {
    expect(rows(["l1"])[1]).toMatchObject({ action: "Start lesson", label: "Lesson 2: Lesson title 2, up next", href: "/learn/s/l2" });
    expect(rows(["l1"], { drafts: { l2: {} } })[1]).toMatchObject({ action: "Resume lesson", label: "Lesson 2: Lesson title 2, in progress" });
  });

  it("shows a whole-number score only on finished lessons", () => {
    expect(rows(["l1"]).map((r) => r.score)).toEqual([83, null, null, null]);
  });

  it("marks the course review with an R", () => {
    expect(rows([])[3]).toMatchObject({ sign: "R", note: "6 min, whole course", label: "Review: Lesson title 4, locked" });
  });

  it("says a course that is open but not the current one is ready to start, without lighting it", () => {
    expect(rows([], { isCurrentSubject: false })[0]).toMatchObject({ state: "available", lit: false, note: "6 min, ready to start" });
  });
});
