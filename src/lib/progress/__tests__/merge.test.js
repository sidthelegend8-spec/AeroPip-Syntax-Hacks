import { describe, expect, it } from "vitest";
import { hasProgress, mergeGuestIntoAccount } from "../merge";

const profile = (over = {}) => ({
  version: 1,
  learnerId: "guest-1",
  displayName: "",
  dailyGoal: 20,
  timeZone: "UTC",
  reminders: { dailyGoal: true, streak: true },
  createdAt: "2026-10-01T00:00:00.000Z",
  onboarded: false,
  ...over,
});
const ev = (id, at) => ({ id, at, type: "answer.recorded" });

describe("hasProgress", () => {
  it("is true once there are events or the profile is set up", () => {
    expect(hasProgress({ profile: profile(), events: [] })).toBe(false);
    expect(hasProgress({ profile: profile({ onboarded: true }), events: [] })).toBe(true);
    expect(hasProgress({ profile: profile(), events: [ev("a", "2026-10-02T00:00:00Z")] })).toBe(true);
  });
});

describe("mergeGuestIntoAccount", () => {
  it("gives a fresh account the guest's progress and settings, keeping the account id", () => {
    const account = { profile: profile({ learnerId: "user:u1", createdAt: "2026-10-20T00:00:00.000Z" }), events: [], drafts: {} };
    const guest = {
      profile: profile({ dailyGoal: 30, displayName: "Ava", onboarded: true }),
      events: [ev("a", "2026-10-02T00:00:00Z")],
      drafts: { l1: { position: 2 } },
    };
    const merged = mergeGuestIntoAccount(account, guest);
    expect(merged.profile).toMatchObject({ learnerId: "user:u1", dailyGoal: 30, displayName: "Ava", onboarded: true, createdAt: "2026-10-20T00:00:00.000Z" });
    expect(merged.events).toEqual(guest.events);
    expect(merged.drafts).toEqual({ l1: { position: 2 } });
  });

  it("keeps an existing account's settings, adds new guest events in time order and skips duplicates", () => {
    const account = {
      profile: profile({ learnerId: "user:u1", dailyGoal: 50, onboarded: true }),
      events: [ev("a", "2026-10-02T00:00:00Z"), ev("c", "2026-10-04T00:00:00Z")],
      drafts: { l1: { position: 5 } },
    };
    const guest = {
      profile: profile({ dailyGoal: 10, onboarded: true }),
      events: [ev("a", "2026-10-02T00:00:00Z"), ev("b", "2026-10-03T00:00:00Z")],
      drafts: { l1: { position: 1 }, l2: { position: 3 } },
    };
    const merged = mergeGuestIntoAccount(account, guest);
    expect(merged.profile.dailyGoal).toBe(50);
    expect(merged.events.map((e) => e.id)).toEqual(["a", "b", "c"]);
    expect(merged.drafts).toEqual({ l1: { position: 5 }, l2: { position: 3 } });
  });

  it("never replaces a setting that was already chosen in an account without lessons", () => {
    const account = { profile: profile({ learnerId: "user:u1", displayName: "Captain Ava", reminders: { dailyGoal: false, streak: true } }), events: [], drafts: {} };
    const guest = { profile: profile({ dailyGoal: 30, onboarded: true }), events: [ev("a", "2026-10-02T00:00:00Z")], drafts: {} };
    expect(mergeGuestIntoAccount(account, guest).profile).toMatchObject({
      learnerId: "user:u1", displayName: "Captain Ava", reminders: { dailyGoal: false, streak: true }, dailyGoal: 30, onboarded: true,
    });
  });
});
