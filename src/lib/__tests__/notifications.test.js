import { describe, expect, it } from "vitest";
import { reminderFor } from "../notifications";

const profile = (reminders = { dailyGoal: true, streak: true }) => ({ reminders });
const progress = (over = {}) => ({
  streak: { current: 0, atRisk: false },
  goalMet: false,
  todayXp: 0,
  dailyGoal: 20,
  lessonsCompleted: 0,
  ...over,
});

describe("reminderFor", () => {
  it("prompts to protect a streak at risk", () => {
    expect(reminderFor(progress({ streak: { current: 4, atRisk: true } }), profile()).kind).toBe("streak");
  });

  it("prompts when part of the goal is done", () => {
    const r = reminderFor(progress({ todayXp: 10 }), profile());
    expect(r.kind).toBe("goal");
    expect(r.text).toContain("10 XP");
  });

  it("leaves a returning learner who has not started today to Pip's card", () => {
    expect(reminderFor(progress({ lessonsCompleted: 2 }), profile())).toBeNull();
    expect(reminderFor(progress({ lessonsCompleted: 2, streak: { current: 4, atRisk: true } }), profile())).toBeNull();
  });

  it("stays quiet for brand-new learners, met goals and disabled reminders", () => {
    expect(reminderFor(progress(), profile())).toBeNull();
    expect(reminderFor(progress({ goalMet: true, todayXp: 30 }), profile())).toBeNull();
    expect(reminderFor(progress({ streak: { current: 4, atRisk: true }, todayXp: 5 }), profile({ dailyGoal: false, streak: false }))).toBeNull();
  });
});
