import { describe, expect, it } from "vitest";
import { buildAnswerEvent } from "../../record";
import { STORAGE_KEY, storageKeyFor } from "../copies";
import { createLocalStore, createMemoryStore } from "../local-store";

function fakeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    key: (i) => [...map.keys()][i] ?? null,
    get length() {
      return map.size;
    },
    dump: () => Object.fromEntries(map),
  };
}

const ctx = { now: new Date("2026-10-21T12:00:00Z"), timeZone: "UTC" };
const answer = () =>
  buildAnswerEvent(
    { questionId: "q", lessonId: "l", subjectId: "s", conceptIds: ["c"], correct: true, context: "lesson", sessionId: "x" },
    ctx,
  );

describe("local store", () => {
  it("creates a guest profile on first load and persists it", async () => {
    const storage = fakeStorage();
    const store = createLocalStore({ storage, timeZone: "UTC" });
    const state = await store.load();
    expect(state.profile.learnerId).toMatch(/^guest-/);
    expect(state.events).toEqual([]);
    expect(JSON.parse(storage.getItem(STORAGE_KEY)).profile.learnerId).toBe(state.profile.learnerId);
    const again = await createLocalStore({ storage, timeZone: "UTC" }).load();
    expect(again.profile.learnerId).toBe(state.profile.learnerId);
  });

  it("appends events and survives a reload", async () => {
    const storage = fakeStorage();
    const store = createLocalStore({ storage, timeZone: "UTC" });
    await store.load();
    const e = answer();
    await store.appendEvents([e]);
    const reloaded = await createLocalStore({ storage, timeZone: "UTC" }).load();
    expect(reloaded.events).toEqual([e]);
  });

  it("saves and clears lesson drafts", async () => {
    const storage = fakeStorage();
    const store = createLocalStore({ storage, timeZone: "UTC" });
    await store.load();
    const draft = { sessionId: "s", position: 3, retryIds: ["q1"], firstTry: { q1: false }, startedAt: ctx.now.toISOString(), updatedAt: ctx.now.toISOString() };
    await store.saveDraft("lesson-a", draft);
    expect((await store.load()).drafts["lesson-a"]).toEqual(draft);
    await store.saveDraft("lesson-a", null);
    expect((await store.load()).drafts["lesson-a"]).toBeUndefined();
  });

  it("updates the profile", async () => {
    const store = createLocalStore({ storage: fakeStorage(), timeZone: "UTC" });
    const { profile } = await store.load();
    await store.saveProfile({ ...profile, displayName: "Ava", dailyGoal: 30 });
    expect((await store.load()).profile).toMatchObject({ displayName: "Ava", dailyGoal: 30 });
  });

  it("rejects an invalid profile without saving it", async () => {
    const store = createLocalStore({ storage: fakeStorage(), timeZone: "UTC" });
    const { profile } = await store.load();
    await expect(store.saveProfile({ ...profile, dailyGoal: 999 })).rejects.toThrow();
    expect((await store.load()).profile.dailyGoal).toBe(20);
  });

  it("backs up unreadable data and starts fresh", async () => {
    const storage = fakeStorage({ [STORAGE_KEY]: "{not json" });
    const state = await createLocalStore({ storage, timeZone: "UTC" }).load();
    expect(state.recovered).toBe(true);
    expect(state.events).toEqual([]);
    const backups = Object.keys(storage.dump()).filter((k) => k.startsWith(`${STORAGE_KEY}.backup`));
    expect(backups).toHaveLength(1);
    expect(storage.getItem(backups[0])).toBe("{not json");
  });

  it("drops individual malformed events but keeps the rest", async () => {
    const good = answer();
    const doc = { version: 1, profile: null, events: [good, { type: "answer.recorded", nonsense: true }], drafts: {} };
    const storage = fakeStorage();
    const store = createLocalStore({ storage, timeZone: "UTC" });
    const { profile } = await store.load();
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...doc, profile }));
    const state = await createLocalStore({ storage, timeZone: "UTC" }).load();
    expect(state.events).toEqual([good]);
    expect(state.droppedEvents).toBe(1);
  });

  it("resets to a fresh profile", async () => {
    const storage = fakeStorage();
    const store = createLocalStore({ storage, timeZone: "UTC" });
    const first = await store.load();
    await store.appendEvents([answer()]);
    const fresh = await store.reset();
    expect(fresh.events).toEqual([]);
    expect(fresh.profile.learnerId).not.toBe(first.profile.learnerId);
  });

  it("reports a full storage quota as a store error", async () => {
    const storage = fakeStorage();
    const store = createLocalStore({ storage, timeZone: "UTC" });
    await store.load();
    storage.setItem = () => {
      const err = new Error("full");
      err.name = "QuotaExceededError";
      throw err;
    };
    await expect(store.appendEvents([answer()])).rejects.toMatchObject({ code: "storage-full" });
  });
});

describe("learner namespaces", () => {
  it("keeps each account's progress apart from the guest's", async () => {
    const storage = fakeStorage();
    const guest = createLocalStore({ storage, timeZone: "UTC" });
    const account = createLocalStore({ storage, timeZone: "UTC", namespace: "user:u1" });
    await guest.load();
    const { profile } = await account.load();
    expect(profile.learnerId).toBe("user:u1");
    await account.appendEvents([answer()]);
    expect((await guest.load()).events).toHaveLength(0);
    expect((await createLocalStore({ storage, timeZone: "UTC", namespace: "user:u1" }).load()).events).toHaveLength(1);
    expect(storageKeyFor("user:u1")).toBe(`${STORAGE_KEY}:user:u1`);
    expect(storageKeyFor(null)).toBe(STORAGE_KEY);
  });

  it("replaces everything at once and validates it", async () => {
    const storage = fakeStorage();
    const store = createLocalStore({ storage, timeZone: "UTC", namespace: "user:u1" });
    const { profile } = await store.load();
    const e = answer();
    await store.replaceAll({ profile: { ...profile, onboarded: true }, events: [e], drafts: {} });
    expect(await store.load()).toMatchObject({ profile: { onboarded: true, learnerId: "user:u1" }, events: [e] });
    await expect(store.replaceAll({ profile, events: [{ nonsense: true }], drafts: {} })).rejects.toThrow();
    expect((await store.load()).events).toEqual([e]);
  });
});

describe("memory store", () => {
  it("works without browser storage and says it is temporary", async () => {
    const store = createMemoryStore({ timeZone: "UTC" });
    expect(store.mode).toBe("memory");
    await store.load();
    await store.appendEvents([answer()]);
    expect((await store.load()).events).toHaveLength(1);
  });
});
