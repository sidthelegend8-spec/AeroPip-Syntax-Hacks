import { describe, expect, it } from "vitest";
import { buildAnswerEvent, buildLessonCompletedEvent } from "../../record";
import { eventToRow, profileToRow, rowToEvent, rowToProfile } from "../supabase-mappers";

const ctx = { now: new Date("2026-10-21T12:00:00Z"), timeZone: "UTC", dailyGoal: 20 };

describe("supabase mappers", () => {
  it("round-trips a lesson completion through a row", () => {
    const event = buildLessonCompletedEvent([], { lessonId: "l", subjectId: "s", sessionId: "x", correctFirstTry: 3, total: 4 }, ctx);
    const row = eventToRow(event);
    expect(row).toMatchObject({ id: event.id, type: "lesson.completed", occurred_at: event.at, day: event.day, xp: event.xp });
    expect(row.payload).not.toHaveProperty("id");
    expect(row.payload).toMatchObject({ lessonId: "l", accuracy: 0.75 });
    expect(rowToEvent({ ...row, occurred_at: "2026-10-21T12:00:00+00:00" })).toEqual(event);
  });

  it("round-trips an answer, which carries no XP", () => {
    const event = buildAnswerEvent(
      { questionId: "q", lessonId: "l", subjectId: "s", conceptIds: ["c"], correct: false, context: "review", sessionId: "x" },
      ctx,
    );
    expect(rowToEvent(eventToRow(event))).toEqual(event);
  });

  it("drops rows that no longer match the schema", () => {
    expect(rowToEvent({ id: "1", type: "lesson.completed", occurred_at: "2026-10-21T12:00:00Z", day: "2026-10-21", xp: 5, payload: {} })).toBeNull();
  });

  it("maps profiles both ways", () => {
    const row = {
      user_id: "u1",
      display_name: "Ava",
      daily_goal: 30,
      time_zone: "America/Denver",
      reminders: { dailyGoal: true, streak: false },
      onboarded: true,
      created_at: "2026-10-01T00:00:00+00:00",
    };
    const profile = rowToProfile(row);
    expect(profile).toMatchObject({ learnerId: "u1", displayName: "Ava", dailyGoal: 30, timeZone: "America/Denver" });
    expect(profileToRow(profile, "u1")).toMatchObject({ user_id: "u1", display_name: "Ava", daily_goal: 30, onboarded: true });
  });
});
