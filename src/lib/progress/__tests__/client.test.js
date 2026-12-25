import { describe, expect, it, vi } from "vitest";
import { buildAnswerEvent } from "../record";
import { createProgressClient } from "../client";
import { createLocalStore } from "../stores/local-store";

const catalog = { subjects: [{ id: "s", lessonIds: ["l1", "l2"], conceptIds: ["c"] }] };
const now = () => new Date("2026-10-21T12:00:00Z");
const GUEST = { key: "guest", timeZone: "UTC" };
const ACCOUNT = { key: "user:u1", timeZone: "UTC", displayName: "Ava" };

function sharedStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

function setup() {
  const storage = sharedStorage();
  const open = vi.fn(async ({ timeZone, namespace }) => createLocalStore({ storage, timeZone, namespace }));
  const client = createProgressClient({ open, now });
  const ready = () => vi.waitFor(() => expect(client.getState().status).toBe("ready"));
  return { client, open, storage, ready };
}

const answer = () =>
  buildAnswerEvent(
    { questionId: "q", lessonId: "l1", subjectId: "s", conceptIds: ["c"], correct: true, context: "lesson", sessionId: "x" },
    { now: now(), timeZone: "UTC" },
  );

describe("progress client", () => {
  it("starts in a loading state that matches the server snapshot", () => {
    const { client } = setup();
    expect(client.getState()).toBe(client.getServerState());
    expect(client.getState().status).toBe("loading");
  });

  it("loads a learner once, however many providers ask", async () => {
    const { client, open, ready } = setup();
    client.setLearner(GUEST);
    client.setLearner(GUEST);
    await ready();
    client.setLearner(GUEST);
    expect(open).toHaveBeenCalledTimes(1);
    expect(client.getState()).toMatchObject({ status: "ready", mode: "local", today: "2026-10-21", learnerKey: "guest" });
  });

  it("gives every subscriber the same, latest state after an action", async () => {
    const { client, ready } = setup();
    client.setLearner(GUEST);
    await ready();
    const visible = vi.fn();
    const hidden = vi.fn();
    client.subscribe(visible);
    client.subscribe(hidden);
    const result = await client.actions(catalog).completeLesson({ lessonId: "l1", subjectId: "s", sessionId: "x", correctFirstTry: 2, total: 2 });
    expect(result.event.xp).toBe(25);
    expect(result.newAchievements.map((a) => a.id)).toContain("first-flight");
    expect(visible).toHaveBeenCalled();
    expect(hidden).toHaveBeenCalled();
    expect(client.getState().data.events).toHaveLength(1);
  });

  it("moves guest progress into the account on sign-in and leaves a fresh guest behind", async () => {
    const { client, ready } = setup();
    client.setLearner(GUEST);
    await ready();
    await client.actions(catalog).recordAnswer({ questionId: "q", lessonId: "l1", subjectId: "s", conceptIds: ["c"], correct: true, context: "lesson", sessionId: "x" });
    await client.actions(catalog).updateProfile({ dailyGoal: 30, onboarded: true });

    client.setLearner(ACCOUNT);
    await vi.waitFor(() => expect(client.getState().learnerKey).toBe("user:u1"));
    await ready();
    expect(client.getState()).toMatchObject({ notice: "adopted", data: { profile: { dailyGoal: 30, displayName: "Ava", learnerId: "user:u1" } } });
    expect(client.getState().data.events).toHaveLength(1);

    client.setLearner(GUEST);
    await vi.waitFor(() => expect(client.getState().learnerKey).toBe("guest"));
    await ready();
    expect(client.getState().data.events).toHaveLength(0);
    expect(client.getState().notice).toBe("signed-out");

    client.setLearner(ACCOUNT);
    await vi.waitFor(() => expect(client.getState().learnerKey).toBe("user:u1"));
    await ready();
    expect(client.getState().data.events).toHaveLength(1);
    expect(client.getState().notice).toBeNull();
  });

  it("also moves what a guest did in another tab while the account was loading", async () => {
    const storage = sharedStorage();
    const otherTab = createLocalStore({ storage, timeZone: "UTC", namespace: null });
    const late = answer();
    let sent = false;
    const open = async ({ timeZone, namespace }) => {
      const store = createLocalStore({ storage, timeZone, namespace });
      const load = async () => {
        if (!sent) await otherTab.appendEvents([late]);
        sent = true;
        return store.load();
      };
      return namespace ? { ...store, load } : store;
    };
    await otherTab.appendEvents([answer()]);
    const client = createProgressClient({ open, now });
    client.setLearner(ACCOUNT);
    await vi.waitFor(() => expect(client.getState().status).toBe("ready"));
    expect(client.getState().data.events.map((e) => e.id)).toContain(late.id);
  });

  it("uses the Google first name only when the account has no name yet", async () => {
    const { client, ready } = setup();
    client.setLearner(ACCOUNT);
    await ready();
    expect(client.getState().data.profile.displayName).toBe("Ava");
    await client.actions(catalog).updateProfile({ displayName: "Captain A" });
    client.setLearner(GUEST);
    await vi.waitFor(() => expect(client.getState().learnerKey).toBe("guest"));
    client.setLearner(ACCOUNT);
    await vi.waitFor(() => expect(client.getState().learnerKey).toBe("user:u1"));
    await ready();
    expect(client.getState().data.profile.displayName).toBe("Captain A");
  });

  it("ignores a switch that was overtaken by a newer one", async () => {
    const { client, ready } = setup();
    client.setLearner(ACCOUNT);
    client.setLearner(GUEST);
    await ready();
    await new Promise((r) => setTimeout(r, 20));
    expect(client.getState().learnerKey).toBe("guest");
  });

  it("clears a lesson draft when the lesson completes", async () => {
    const { client, ready } = setup();
    client.setLearner(GUEST);
    await ready();
    const actions = client.actions(catalog);
    const draft = { sessionId: "x", position: 2, retryIds: [], firstTry: {}, startedAt: now().toISOString(), updatedAt: now().toISOString() };
    await actions.saveDraft("l1", draft);
    expect(client.getState().data.drafts.l1).toEqual(draft);
    await actions.completeLesson({ lessonId: "l1", subjectId: "s", sessionId: "x", correctFirstTry: 1, total: 2 });
    expect(client.getState().data.drafts.l1).toBeUndefined();
  });

  it("reports a failed save without losing the in-memory update", async () => {
    const { client, ready } = setup();
    client.setLearner(GUEST);
    await ready();
    await client.actions(catalog).updateProfile({ dailyGoal: 999 });
    expect(client.getState().saveError).toBe("write-failed");
  });

  it("keeps what could not be saved, and saves it in order on the next try", async () => {
    const { client, storage, ready } = setup();
    client.setLearner(GUEST);
    await ready();
    const actions = client.actions(catalog);
    const save = storage.setItem;
    storage.setItem = () => {
      throw Object.assign(new Error("full"), { name: "QuotaExceededError" });
    };
    await actions.updateProfile({ displayName: "Ava" });
    await actions.updateProfile({ displayName: "Avery" });
    expect(client.getState()).toMatchObject({ saveError: "storage-full", data: { profile: { displayName: "Avery" } } });
    await actions.retrySave();
    expect(client.getState().saveError).toBe("storage-full");

    storage.setItem = save;
    await actions.retrySave();
    expect(client.getState().saveError).toBeNull();
    expect(JSON.parse(storage.getItem("contrail.progress.v1")).profile.displayName).toBe("Avery");
  });

  it("surfaces load errors and can retry", async () => {
    let fail = true;
    const storage = sharedStorage();
    const open = vi.fn(async ({ timeZone, namespace }) => {
      if (fail) throw new Error("blocked");
      return createLocalStore({ storage, timeZone, namespace });
    });
    const client = createProgressClient({ open, now });
    client.setLearner(GUEST);
    await vi.waitFor(() => expect(client.getState().status).toBe("error"));
    fail = false;
    await client.retryLoad();
    expect(client.getState().status).toBe("ready");
    client.stop();
    expect(answer().type).toBe("answer.recorded");
  });
});

describe("progress client with an account", () => {
  /** An account store whose connection can be cut, on top of the ordinary browser store. */
  function withAccount() {
    const storage = sharedStorage();
    const account = { waiting: false, left: "cleared", resetFails: false, changed: null, discarded: false };
    const open = vi.fn(async ({ timeZone, namespace }) => {
      const store = createLocalStore({ storage, timeZone, namespace });
      if (!namespace) return store;
      return {
        ...store,
        mode: "account",
        waiting: () => account.waiting,
        leave: vi.fn(() => account.left),
        discard: () => { account.discarded = true; },
        flush: async () => !account.waiting,
        reset: async () => {
          if (account.resetFails) throw new Error("offline");
          return store.reset();
        },
        subscribe: (fn) => { account.changed = fn; return () => {}; },
      };
    });
    const client = createProgressClient({ open, now });
    const show = async (learner) => {
      client.setLearner(learner);
      await vi.waitFor(() => expect(client.getState()).toMatchObject({ status: "ready", learnerKey: learner.key }));
    };
    return { client, account, show };
  }

  it("shows whether progress has reached the account", async () => {
    const { client, account, show } = withAccount();
    await show(ACCOUNT);
    expect(client.getState()).toMatchObject({ mode: "account", waiting: false });
    account.waiting = true;
    await client.actions(catalog).updateProfile({ dailyGoal: 30 });
    expect(client.getState().waiting).toBe(true);
    account.waiting = false;
    account.changed();
    expect(client.getState().waiting).toBe(false);
  });

  it.each([["cleared", "signed-out"], ["kept", "signed-out-unsent"]])("tells a learner who signs out what happened to their copy (%s)", async (left, notice) => {
    const { client, account, show } = withAccount();
    account.left = left;
    await show(ACCOUNT);
    await show(GUEST);
    expect(client.getState().notice).toBe(notice);
    expect(client.getState().waiting).toBe(false);
  });

  it("stops listening for an account it couldn't load", async () => {
    const stop = vi.fn();
    const open = async () => ({ load: async () => { throw new Error("offline"); }, stop });
    const client = createProgressClient({ open, now });
    client.setLearner(ACCOUNT);
    await vi.waitFor(() => expect(client.getState().status).toBe("error"));
    expect(stop).toHaveBeenCalledOnce();
  });

  it("says when a reset didn't happen, and keeps showing the progress", async () => {
    const { client, account, show } = withAccount();
    await show(ACCOUNT);
    const actions = client.actions(catalog);
    await actions.recordAnswer({ questionId: "q", lessonId: "l1", subjectId: "s", conceptIds: ["c"], correct: true, context: "lesson", sessionId: "x" });
    account.resetFails = true;
    expect(await actions.reset()).toBe(false);
    expect(client.getState().data.events).toHaveLength(1);
    account.resetFails = false;
    expect(await actions.reset()).toBe(true);
    expect(client.getState().data.events).toHaveLength(0);
  });

  it("can send everything before signing out, and forget everything before deleting", async () => {
    const { client, account, show } = withAccount();
    await show(ACCOUNT);
    expect(await client.actions(catalog).sendNow()).toBe(true);
    client.actions(catalog).accountDeleted();
    expect(account.discarded).toBe(true);
    await show(GUEST);
    expect(client.getState().notice).toBe("account-deleted");
    await show(ACCOUNT);
    await show(GUEST);
    expect(client.getState().notice).toBe("signed-out");
  });
});
