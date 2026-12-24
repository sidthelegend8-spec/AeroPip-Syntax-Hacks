import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { LIMITS, deleteAccount, readProgress, resetProgress, writeProgress } from "../progress-db";
import { createTestDb } from "./test-db";

const answer = (id, extra = {}) => ({ id, type: "answer.recorded", at: "2026-12-23T12:00:00.000Z", day: "2026-12-23", correct: true, ...extra });
const profile = (name) => ({ displayName: name, dailyGoal: 20 });
const draft = (position) => ({ sessionId: "s", position });
const ids = (progress) => progress.events.map((e) => e.id);

let db;
let ava;
let ben;
beforeAll(async () => {
  db = await createTestDb();
});
beforeEach(async () => {
  await db.clear();
  ava = await db.addAccount("ava");
  ben = await db.addAccount("ben");
});

describe("saving and reading", () => {
  it("starts empty", async () => {
    expect(await readProgress(db.run, ava)).toEqual({ profile: null, drafts: {}, events: [], last: 0, total: 0, more: false });
  });

  it("gives back what was saved", async () => {
    const saved = await writeProgress(db.run, ava, {
      events: [answer("a1"), answer("a2")],
      profile: profile("Ava"),
      profileAt: "2026-12-23T12:00:00Z",
      drafts: [{ lessonId: "lift", at: "2026-12-23T12:00:00Z", draft: draft(2) }],
    });
    expect(saved).toEqual({ full: false });
    const progress = await readProgress(db.run, ava);
    expect(progress).toMatchObject({ profile: profile("Ava"), drafts: { lift: draft(2) }, total: 2, more: false });
    expect(ids(progress)).toEqual(["a1", "a2"]);
  });

  it("sends only what arrived since last time", async () => {
    await writeProgress(db.run, ava, { events: [answer("a1")] });
    const { last } = await readProgress(db.run, ava);
    await writeProgress(db.run, ava, { events: [answer("a2")] });
    const next = await readProgress(db.run, ava, last);
    expect(ids(next)).toEqual(["a2"]);
    expect(next.total).toBe(2);
    expect(ids(await readProgress(db.run, ava, next.last))).toEqual([]);
    expect((await readProgress(db.run, ava, next.last)).last).toBe(next.last);
  });

  it("counts an answer once, however often it is sent", async () => {
    await writeProgress(db.run, ava, { events: [answer("a1")] });
    await writeProgress(db.run, ava, { events: [answer("a1", { correct: false }), answer("a2"), answer("a2")] });
    const progress = await readProgress(db.run, ava);
    expect(ids(progress)).toEqual(["a1", "a2"]);
    expect(progress.events[0].correct).toBe(true);
  });

  it("reads a long history in pages", async () => {
    const many = Array.from({ length: LIMITS.page + 5 }, (_, i) => answer(`a${i}`));
    for (let i = 0; i < many.length; i += 200) await writeProgress(db.run, ava, { events: many.slice(i, i + 200) });
    const first = await readProgress(db.run, ava);
    expect(first).toMatchObject({ more: true, total: many.length });
    const second = await readProgress(db.run, ava, first.last);
    expect(second.more).toBe(false);
    expect([...ids(first), ...ids(second)]).toEqual(many.map((e) => e.id));
  });
});

describe("the newest change wins", () => {
  it("keeps newer settings when an older device catches up", async () => {
    await writeProgress(db.run, ava, { profile: profile("New"), profileAt: "2026-12-23T12:00:00Z" });
    await writeProgress(db.run, ava, { profile: profile("Old"), profileAt: "2026-12-20T12:00:00Z" });
    expect((await readProgress(db.run, ava)).profile).toEqual(profile("New"));
  });

  it("does not let a device with a wrong clock lock out the others", async () => {
    await writeProgress(db.run, ava, { profile: profile("From 2040"), profileAt: "2040-01-01T00:00:00Z" });
    await writeProgress(db.run, ava, { profile: profile("Now"), profileAt: new Date(Date.now() + 5000).toISOString() });
    expect((await readProgress(db.run, ava)).profile).toEqual(profile("Now"));
  });

  it("does the same for half-finished lessons, including removing them", async () => {
    const at = (h) => `2026-12-23T${h}:00:00Z`;
    await writeProgress(db.run, ava, { drafts: [{ lessonId: "lift", at: at(12), draft: draft(5) }] });
    await writeProgress(db.run, ava, { drafts: [{ lessonId: "lift", at: at(11), draft: draft(1) }] });
    await writeProgress(db.run, ava, { drafts: [{ lessonId: "lift", at: at(11), draft: null }] });
    expect((await readProgress(db.run, ava)).drafts).toEqual({ lift: draft(5) });
    await writeProgress(db.run, ava, { drafts: [{ lessonId: "lift", at: at(13), draft: null }] });
    expect((await readProgress(db.run, ava)).drafts).toEqual({});
  });
});

describe("one learner can never touch another's progress", () => {
  beforeEach(async () => {
    for (const [who, name] of [[ava, "Ava"], [ben, "Ben"]]) {
      await writeProgress(db.run, who, {
        events: [answer("shared-id", { owner: name })],
        profile: profile(name),
        profileAt: "2026-12-23T12:00:00Z",
        drafts: [{ lessonId: "lift", at: "2026-12-23T12:00:00Z", draft: { ...draft(1), owner: name } }],
      });
    }
  });
  const bens = { profile: profile("Ben"), drafts: { lift: { owner: "Ben" } }, events: [{ owner: "Ben" }], total: 1 };

  it("reads only its own rows, even when the IDs match", async () => {
    expect(await readProgress(db.run, ava)).toMatchObject({ profile: profile("Ava"), events: [{ owner: "Ava" }], total: 1 });
    expect(await readProgress(db.run, ben)).toMatchObject(bens);
  });

  it("changes only its own rows", async () => {
    await writeProgress(db.run, ava, {
      events: [answer("shared-id", { owner: "attacker" }), answer("a2", { user_id: ben })],
      profile: { ...profile("attacker"), user_id: ben },
      profileAt: new Date().toISOString(),
      drafts: [{ lessonId: "lift", at: new Date().toISOString(), draft: null }],
    });
    expect(await readProgress(db.run, ben)).toMatchObject(bens);
  });

  it("resets only its own rows", async () => {
    await resetProgress(db.run, ava);
    expect(await readProgress(db.run, ava)).toMatchObject({ profile: null, drafts: {}, events: [], total: 0 });
    expect(await readProgress(db.run, ben)).toMatchObject(bens);
  });

  it("deletes the whole account and nothing of anyone else's", async () => {
    await db.pg.query(`insert into sign_ins (user_id, token, expires_at) values ($1, 'a', now()), ($2, 'b', now())`, [ava, ben]);
    await deleteAccount(db.run, ava);
    for (const table of ["learners", "sign_ins", "profiles", "progress_events", "lesson_drafts"]) {
      expect(await db.count(table), table).toBe(1);
    }
    expect(await readProgress(db.run, ben)).toMatchObject(bens);
  });
});

describe("limits", () => {
  it("stops an account at its limit without losing what is there", async () => {
    await db.pg.query(
      `insert into progress_events (user_id, id, event) select $1, 'old' || n, '{"type":"answer.recorded"}' from generate_series(1, $2::int) n`,
      [ava, LIMITS.eventsPerAccount - 1],
    );
    expect(await writeProgress(db.run, ava, { events: [answer("x1"), answer("x2")] })).toEqual({ full: true });
    expect(await writeProgress(db.run, ava, { events: [answer("x1")] })).toEqual({ full: false });
    expect(await writeProgress(db.run, ava, { events: [answer("x1")] })).toEqual({ full: false });
    expect(await db.count("progress_events")).toBe(LIMITS.eventsPerAccount);
  });

  it("stops an account that fills up with large answers, before its number of answers does", async () => {
    // Random text, because Postgres would shrink a repeated letter to almost nothing.
    await db.pg.query(
      `insert into progress_events (user_id, id, event)
       select $1, 'big' || n, jsonb_build_object('type', 'answer.recorded', 'note', (select string_agg(md5(random()::text || n || i), '') from generate_series(1, 200) i))
       from generate_series(1, $2::int) n`,
      [ava, Math.ceil(LIMITS.eventBytesPerAccount / 6000)],
    );
    expect(await writeProgress(db.run, ava, { events: [answer("x1")] })).toEqual({ full: true });
    expect(await writeProgress(db.run, ben, { events: [answer("x1")] })).toEqual({ full: false });
  });

  it("keeps a sensible number of half-finished lessons, and still updates those", async () => {
    const at = "2026-12-23T12:00:00Z";
    const made = (from, count) => Array.from({ length: count }, (_, i) => ({ lessonId: `made-up-${from + i}`, at, draft: draft(1) }));
    await writeProgress(db.run, ava, { drafts: made(0, LIMITS.draftsPerAccount - 1) });
    await writeProgress(db.run, ava, { drafts: made(1000, 3) });
    expect(await db.count("lesson_drafts")).toBe(LIMITS.draftsPerAccount);
    await writeProgress(db.run, ava, { drafts: [{ lessonId: "made-up-0", at, draft: draft(7) }] });
    expect((await readProgress(db.run, ava)).drafts["made-up-0"]).toEqual(draft(7));
    await writeProgress(db.run, ben, { drafts: made(0, 1) });
    expect(Object.keys((await readProgress(db.run, ben)).drafts)).toEqual(["made-up-0"]);
  });

  it.each([
    ["too much XP", answer("x", { type: "lesson.completed", xp: 26 })],
    ["an unknown type", answer("x", { type: "admin.granted" })],
    ["a huge event", answer("x", { note: "a".repeat(9000) })],
  ])("refuses %s, and saves nothing from that request", async (_, bad) => {
    await expect(writeProgress(db.run, ava, { events: [answer("good"), bad] })).rejects.toThrow();
    expect(await db.count("progress_events")).toBe(0);
  });

  it("says so when the account no longer exists", async () => {
    await deleteAccount(db.run, ava);
    await expect(writeProgress(db.run, ava, { events: [answer("a1")] })).rejects.toMatchObject({ code: "no-account" });
  });

  it("treats text as text, never as SQL", async () => {
    const nasty = `'; drop table profiles; --`;
    await writeProgress(db.run, ava, { events: [answer(nasty)], drafts: [{ lessonId: nasty, at: "2026-12-23T12:00:00Z", draft: draft(1) }] });
    expect(ids(await readProgress(db.run, ava))).toEqual([nasty]);
    expect(await db.count("profiles")).toBe(0);
  });
});
