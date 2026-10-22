import { describe, expect, it } from "vitest";
import { reviewLedger } from "../review";

let t = 0;
const ans = (questionId, correct, sessionId) => ({
  type: "answer.recorded",
  questionId,
  lessonId: "l1",
  subjectId: "s1",
  conceptIds: ["c1"],
  correct,
  sessionId,
  at: new Date(Date.UTC(2026, 9, 21, 12, 0, t++)).toISOString(),
});

describe("reviewLedger", () => {
  it("adds a question when it is answered incorrectly", () => {
    const { queue } = reviewLedger([ans("q1", false, "s1"), ans("q2", true, "s1")]);
    expect(queue.map((q) => q.questionId)).toEqual(["q1"]);
  });

  it("keeps it after a correct retry in the same session", () => {
    const { queue, clears } = reviewLedger([ans("q1", false, "s1"), ans("q1", true, "s1")]);
    expect(queue.map((q) => q.questionId)).toEqual(["q1"]);
    expect(clears).toEqual([]);
  });

  it("clears it after a correct answer in a later session", () => {
    const events = [ans("q1", false, "s1"), ans("q1", true, "s2")];
    const { queue, clears } = reviewLedger(events);
    expect(queue).toEqual([]);
    expect(clears).toHaveLength(1);
    expect(clears[0]).toMatchObject({ questionId: "q1", at: events[1].at });
  });

  it("puts it back if it is missed again", () => {
    const events = [ans("q1", false, "s1"), ans("q1", true, "s2"), ans("q1", false, "s3")];
    expect(reviewLedger(events).queue.map((q) => q.questionId)).toEqual(["q1"]);
  });

  it("requires a session different from the most recent miss", () => {
    const events = [ans("q1", false, "s1"), ans("q1", false, "s2"), ans("q1", true, "s2")];
    expect(reviewLedger(events).queue).toHaveLength(1);
  });

  it("carries question context and orders the queue by most recent miss", () => {
    const { queue } = reviewLedger([ans("q1", false, "s1"), ans("q2", false, "s1")]);
    expect(queue[0]).toMatchObject({ questionId: "q2", lessonId: "l1", subjectId: "s1", conceptIds: ["c1"] });
  });

  it("ignores events that are not answers", () => {
    expect(reviewLedger([{ type: "lesson.completed" }]).queue).toEqual([]);
  });
});
