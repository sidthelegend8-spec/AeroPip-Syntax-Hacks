import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDb } from "@/lib/server/__tests__/test-db";
import { readProgress, resetProgress, writeProgress } from "@/lib/server/progress-db";
import { readChanges } from "@/lib/server/progress-input";
import { buildAnswerEvent, buildLessonCompletedEvent } from "../../record";
import { createCloudStore } from "../cloud-store";

// Several browsers signed in to one account, each with its own storage, talking to the real database code.

const now = () => new Date("2026-12-23T12:00:00Z");
const ctx = { now: now(), timeZone: "UTC", dailyGoal: 20 };
const answer = () => buildAnswerEvent({ questionId: "q", lessonId: "l1", subjectId: "s", conceptIds: ["c"], correct: true, context: "lesson", sessionId: "x" }, ctx);
const lesson = () => buildLessonCompletedEvent([], { lessonId: "l1", subjectId: "s", sessionId: "x", correctFirstTry: 1, total: 1 }, ctx);
const draft = (position) => ({ sessionId: "x", position, retryIds: [], firstTry: {}, startedAt: now().toISOString(), updatedAt: now().toISOString() });
const ids = (snapshot) => snapshot.events.map((e) => e.id).sort();

export function memoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)), removeItem: (k) => map.delete(k),
    key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; }, map,
  };
}

let db, userId;
beforeAll(async () => {
  db = await createTestDb();
});
beforeEach(async () => {
  await db.clear();
  userId = await db.addAccount("ava");
});
afterEach(() => vi.useRealTimers());

const open = [];
afterEach(() => open.splice(0).forEach((s) => s.stop()));

/** One browser. `net.online = false` cuts it off; `net.calls` lists what it sent. */
function device({ storage = memoryStorage() } = {}) {
  const net = { online: true, status: null, calls: [], signedOut: 0, before: null };
  const api = async (method, path, body, account) => {
    net.calls.push({ method, path, body, account });
    await net.before?.({ method, path, body });
    if (!net.online) return { status: 0, body: null };
    if (net.status) return { status: net.status, body: null };
    const sent = body && JSON.parse(JSON.stringify(body));
    if (method === "DELETE") return { status: 204, body: (await resetProgress(db.run, userId), null) };
    if (method === "GET") return { status: 200, body: await readProgress(db.run, userId, Number(path.split("since=")[1])) };
    const { since, rejected, ...changes } = readChanges(sent);
    const { full } = await writeProgress(db.run, userId, changes);
    return { status: 200, body: { ...(await readProgress(db.run, userId, since)), full, rejected } };
  };
  let clock = now().getTime();
  const store = createCloudStore({ storage, timeZone: "UTC", namespace: `user:${userId}`, api, now: () => new Date((clock += 1000)), watchPage: () => () => {}, onSignedOut: (account) => { net.signedOut += 1; net.refused = account; } });
  open.push(store);
  return { store, net, storage, skip: (ms) => { clock += ms; } };
}
const inCloud = () => readProgress(db.run, userId);

describe("one account on two devices", () => {
  it("names the account it is showing in every request, so the server can refuse a page left open", async () => {
    const { store, net } = device();
    await store.load();
    await store.appendEvents([answer()]);
    await store.flush();
    await store.reset();
    expect(net.calls.map((c) => c.method)).toEqual(["GET", "POST", "DELETE"]);
    expect(net.calls.map((c) => c.account)).toEqual([userId, userId, userId]);
    net.status = 401;
    await store.flush();
    expect(net.refused).toBe(userId);
    net.refused = null;
    await expect(store.reset()).rejects.toThrow();
    expect(net.refused).toBe(userId);
  });

  it("brings progress from one to the other, both ways", async () => {
    const phone = device();
    const laptop = device();
    await phone.store.load();
    await phone.store.appendEvents([answer(), answer()]);
    await phone.store.flush();
    expect((await laptop.store.load()).events).toHaveLength(2);
    await laptop.store.appendEvents([answer()]);
    await laptop.store.flush();
    await phone.store.flush();
    expect(ids(phone.store.refresh())).toEqual(ids(laptop.store.refresh()));
    expect(phone.store.refresh().events).toHaveLength(3);
  });

  it("carries settings and half-finished lessons, and finishing a lesson clears it everywhere", async () => {
    const phone = device();
    const laptop = device();
    const { profile } = await phone.store.load();
    await phone.store.saveProfile({ ...profile, displayName: "Ava", dailyGoal: 30 });
    await phone.store.saveDraft("l1", draft(3));
    await phone.store.flush();
    const seen = await laptop.store.load();
    expect(seen).toMatchObject({ profile: { displayName: "Ava", dailyGoal: 30, learnerId: `user:${userId}` }, drafts: { l1: { position: 3 } } });
    laptop.skip(60_000);
    await laptop.store.saveDraft("l1", null);
    await laptop.store.flush();
    await phone.store.flush();
    expect(phone.store.refresh().drafts).toEqual({});
  });

  it("follows a reset made on the other device", async () => {
    const phone = device();
    const laptop = device();
    const { profile } = await phone.store.load();
    await phone.store.saveProfile({ ...profile, displayName: "Ava", onboarded: true });
    await phone.store.appendEvents([answer(), answer()]);
    await phone.store.flush();
    await laptop.store.load();
    await phone.store.reset();
    const after = answer();
    await phone.store.appendEvents([after]);
    await phone.store.flush();
    await laptop.store.flush();
    expect(ids(laptop.store.refresh())).toEqual([after.id]);
    expect(laptop.store.refresh().profile).toMatchObject({ displayName: "", onboarded: false });
  });

  it("does not bring old progress back after a reset", async () => {
    const phone = device();
    await phone.store.load();
    await phone.store.appendEvents([answer()]);
    await phone.store.reset();
    await phone.store.flush();
    expect(await inCloud()).toMatchObject({ total: 0, profile: null });
  });
});

describe("a bad connection", () => {
  it("keeps working offline and sends everything later, once", async () => {
    const phone = device();
    await phone.store.load();
    phone.net.online = false;
    const events = [answer(), answer(), lesson()];
    for (const e of events) await phone.store.appendEvents([e]);
    expect(await phone.store.flush()).toBe(false);
    expect(phone.store.waiting()).toBe(true);
    expect(phone.store.refresh().events).toHaveLength(3);

    const reopened = device({ storage: phone.storage }); // the tab was closed and opened again, still offline
    reopened.net.online = false;
    expect((await reopened.store.load()).events).toHaveLength(3);
    reopened.net.online = true;
    expect(await reopened.store.flush()).toBe(true);
    expect(reopened.store.waiting()).toBe(false);
    expect(ids(await inCloud())).toEqual(events.map((e) => e.id).sort());
  });

  it("counts an answer once when the reply to it was lost", async () => {
    const phone = device();
    await phone.store.load();
    await phone.store.appendEvents([answer()]);
    const body = { since: 0, events: phone.store.refresh().events };
    await writeProgress(db.run, userId, readChanges(body)); // arrived, but the phone never heard back
    await phone.store.flush();
    expect((await inCloud()).total).toBe(1);
    expect(phone.store.refresh().events).toHaveLength(1);
  });

  it("does not lose what happens while a save is on its way", async () => {
    const phone = device();
    const { profile } = await phone.store.load();
    await phone.store.saveProfile({ ...profile, dailyGoal: 10 });
    await phone.store.appendEvents([answer()]);
    const late = answer();
    let once = true;
    phone.net.before = async ({ method }) => {
      if (method !== "POST" || !once) return;
      once = false;
      await phone.store.appendEvents([late]);
      await phone.store.saveProfile({ ...profile, dailyGoal: 50 });
    };
    expect(await phone.store.flush()).toBe(true);
    expect((await inCloud()).total).toBe(2);
    expect((await inCloud()).profile.dailyGoal).toBe(50);
    expect(phone.store.refresh().profile.dailyGoal).toBe(50);
  });

  it("asks to try again when a new device can't reach the account, rather than showing it empty", async () => {
    const phone = device();
    phone.net.online = false;
    await expect(phone.store.load()).rejects.toMatchObject({ code: "network" });
    phone.net.online = true;
    expect((await phone.store.load()).events).toEqual([]);
  });

  it("doesn't pretend a reset worked", async () => {
    const phone = device();
    await phone.store.load();
    await phone.store.appendEvents([answer()]);
    phone.net.online = false;
    await expect(phone.store.reset()).rejects.toMatchObject({ code: "network" });
    expect(phone.store.refresh().events).toHaveLength(1);
  });
});

describe("long histories and bad data", () => {
  it("brings a history of several pages to a new device", async () => {
    await db.pg.query(
      `insert into progress_events (user_id, id, event) select $1, 'e' || n, $2::jsonb || jsonb_build_object('id', 'e' || n) from generate_series(1, 2300) n`,
      [userId, JSON.stringify(answer())],
    );
    const phone = device();
    expect((await phone.store.load()).events).toHaveLength(2300);
    const calls = phone.net.calls.length;
    await phone.store.flush();
    expect(phone.net.calls.length).toBe(calls + 1); // nothing is downloaded twice
  });

  it("sends a long offline session in several requests", async () => {
    const phone = device();
    await phone.store.load();
    await phone.store.appendEvents(Array.from({ length: 250 }, answer));
    expect(await phone.store.flush()).toBe(true);
    expect((await inCloud()).total).toBe(250);
    for (const { body } of phone.net.calls) expect(body?.events?.length ?? 0).toBeLessThanOrEqual(100);
  });

  it("is not blocked by an event the server refuses", async () => {
    const phone = device();
    await phone.store.load();
    const good = answer();
    await phone.store.appendEvents([{ ...answer(), id: "x".repeat(200) }, good]);
    expect(await phone.store.flush()).toBe(true);
    expect(ids(phone.store.refresh())).toEqual([good.id]);
  });

  it("downloads the account again when this browser's copy is damaged", async () => {
    const phone = device();
    await phone.store.load();
    await phone.store.appendEvents([answer()]);
    await phone.store.flush();
    phone.storage.setItem(`contrail.progress.v1:user:${userId}`, "{broken");
    const again = device({ storage: phone.storage });
    const loaded = await again.store.load();
    expect(loaded.events).toHaveLength(1);
    expect(loaded.recovered).toBeUndefined();
  });
});

describe("leaving", () => {
  it("removes the copy on this device once everything is in the account", async () => {
    const phone = device();
    await phone.store.load();
    await phone.store.appendEvents([answer()]);
    await phone.store.flush();
    expect(phone.store.leave()).toBe("cleared");
    expect([...phone.storage.map.keys()]).toEqual([]);
    expect((await inCloud()).total).toBe(1);
  });

  it("keeps it when something hasn't been sent, and sends it at the next sign-in", async () => {
    const phone = device();
    await phone.store.load();
    phone.net.online = false;
    await phone.store.appendEvents([answer()]);
    expect(phone.store.leave()).toBe("kept");
    const again = device({ storage: phone.storage });
    await again.store.load();
    expect(await again.store.flush()).toBe(true);
    expect((await inCloud()).total).toBe(1);
  });

  it("keeps it when the note of what was sent is damaged, because something may be unsent", async () => {
    const phone = device();
    await phone.store.load();
    phone.net.online = false;
    await phone.store.appendEvents([answer()]);
    const note = [...phone.storage.map.keys()].find((key) => key.startsWith("contrail.sync"));
    for (const damaged of ['{"last":0,"eve', '{"events":null}', "null"]) {
      phone.storage.setItem(note, damaged);
      expect(phone.store.leave()).toBe("kept");
    }
  });

  it("removes everything, sent or not, when the account is deleted", async () => {
    const phone = device();
    await phone.store.load();
    phone.net.online = false;
    await phone.store.appendEvents([answer()]);
    phone.store.discard();
    expect(phone.store.leave()).toBe("cleared");
    expect([...phone.storage.map.keys()]).toEqual([]);
  });

  it("says so when the sign-in has ended, and keeps what wasn't sent", async () => {
    const phone = device();
    await phone.store.load();
    await phone.store.appendEvents([answer()]);
    phone.net.status = 401;
    expect(await phone.store.flush()).toBe(false);
    expect(phone.net.signedOut).toBe(1);
    expect(phone.store.leave()).toBe("kept");
  });

  it("changes nothing if a reply arrives after leaving", async () => {
    const phone = device();
    await phone.store.load();
    await phone.store.appendEvents([answer()]);
    phone.net.before = () => { phone.store.discard(); phone.store.leave(); };
    await phone.store.flush();
    expect([...phone.storage.map.keys()]).toEqual([]);
  });
});

describe("guest progress moving in", () => {
  it("sends what the guest did, and only that", async () => {
    const phone = device();
    const mine = answer();
    await phone.store.load();
    await phone.store.appendEvents([mine]);
    await phone.store.flush();
    const guest = answer();
    const current = phone.store.refresh();
    await phone.store.replaceAll({ ...current, events: [...current.events, guest], drafts: { l1: draft(2) } });
    await phone.store.flush();
    expect(phone.net.calls.at(-1).body.events.map((e) => e.id)).toEqual([guest.id]);
    expect(phone.net.calls.at(-1).body.profile).toBeUndefined();
    expect(await inCloud()).toMatchObject({ total: 2, drafts: { l1: { position: 2 } } });
  });
});

describe("when it sends", () => {
  const empty = { profile: null, drafts: {}, events: [], last: 0, total: 0, more: false, full: false, rejected: [] };
  async function timed() {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const page = {};
    const api = vi.fn(async (_method, _path, body) => ({ status: 200, body: { ...empty, events: body?.events ?? [], total: body?.events?.length ?? 0 } }));
    let clock = now().getTime();
    const store = createCloudStore({ storage: memoryStorage(), timeZone: "UTC", namespace: "user:u", api, now: () => new Date(clock), watchPage: (on) => { Object.assign(page, on); return () => {}; }, onSignedOut: () => {} });
    open.push(store);
    await store.load();
    api.mockClear();
    const pass = async (ms) => { clock += ms; await vi.advanceTimersByTimeAsync(ms); };
    return { store, api, page, pass };
  }

  it("waits up to 30 seconds with answers, and about 2 after a lesson", async () => {
    const { store, api, pass } = await timed();
    await store.appendEvents([answer()]);
    await pass(10_000);
    await store.appendEvents([answer()]);
    expect(api).not.toHaveBeenCalled();
    await pass(20_000);
    expect(api).toHaveBeenCalledTimes(1);
    expect(api.mock.calls[0][2].events).toHaveLength(2);
    api.mockClear();
    await store.appendEvents([lesson()]);
    await pass(2_000);
    expect(api).toHaveBeenCalledTimes(1);
  });

  it("sends at once when the page is hidden or closed, and only if there is something to send", async () => {
    const { store, api, page, pass } = await timed();
    page.onHide();
    await pass(0);
    expect(api).not.toHaveBeenCalled();
    await store.appendEvents([answer()]);
    page.onHide();
    await pass(0);
    expect(api).toHaveBeenCalledTimes(1);
  });

  it("looks for news when the page comes back after a minute", async () => {
    const { api, page, pass } = await timed();
    await pass(5_000);
    page.onShow();
    await pass(0);
    expect(api).not.toHaveBeenCalled();
    await pass(60_000);
    page.onShow();
    await pass(0);
    expect(api).toHaveBeenCalledTimes(1);
    expect(api.mock.calls[0][0]).toBe("GET");
  });

  it("slows down while it can't get through", async () => {
    const { store, api, pass } = await timed();
    api.mockImplementation(async () => ({ status: 503, body: null }));
    await store.appendEvents([answer()]);
    await pass(30 * 60_000);
    expect(api.mock.calls.length).toBeGreaterThan(4);
    expect(api.mock.calls.length).toBeLessThan(12);
  });
});
