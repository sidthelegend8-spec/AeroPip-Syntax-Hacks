import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { clearOldCalls, deleteCalls, saveCalls, takeDueCalls } from "../calls-db";
import { createTestDb } from "./test-db";

let db;
beforeAll(async () => {
  db = await createTestDb();
});
beforeEach(async () => {
  await db.clear();
});

const LA = "America/Los_Angeles"; // UTC-8 in December
const at = (text) => new Date(text);
const browser = (extra = {}) => ({ endpoint: "https://web.push.apple.com/a", p256dh: "B".repeat(87), auth: "A".repeat(22), hour: 16, timeZone: LA, lastDay: "2026-12-20", ...extra });
const save = (extra, now = at("2026-12-20T20:00:00Z")) => saveCalls(db.run, browser(extra), now);
const due = (time) => takeDueCalls(db.run, { now: at(time), limit: 100 });
const rows = async () => (await db.pg.query("select endpoint, hour, time_zone, last_day::text, called_on::text from pip_calls order by endpoint")).rows;

describe("saving where Pip can call", () => {
  it("keeps one row for each browser, and the newest choices in it", async () => {
    expect(await save()).toBe("saved");
    expect(await save({ hour: 19, lastDay: "2026-12-21" }, at("2026-12-21T20:00:00Z"))).toBe("saved");
    expect(await rows()).toEqual([{ endpoint: "https://web.push.apple.com/a", hour: 19, time_zone: LA, last_day: "2026-12-21", called_on: null }]);
  });

  it("never moves the last study day back, or past today where the learner is", async () => {
    await save({ lastDay: "2026-12-20" });
    await save({ lastDay: "2026-12-01" });
    expect((await rows())[0].last_day).toBe("2026-12-20");
    await save({ endpoint: "https://web.push.apple.com/b", lastDay: "2031-01-01" });
    expect((await rows())[1].last_day).toBe("2026-12-20");
  });

  it("refuses a time zone or an hour it doesn't know", async () => {
    expect(await save({ timeZone: "Mars/Olympus" })).toBe("refused");
    await expect(save({ hour: 3 })).rejects.toThrow();
    expect(await rows()).toEqual([]);
  });

  it("stops at 200 new browsers in ten minutes, but still updates the ones it has", async () => {
    await save();
    await db.pg.query("insert into pip_calls (endpoint, p256dh, auth, hour, time_zone, last_day) select 'x' || n, 'k', 'a', 16, 'UTC', '2026-12-20' from generate_series(1, 199) n");
    expect(await save({ endpoint: "https://web.push.apple.com/new" })).toBe("busy");
    expect(await save({ hour: 19 })).toBe("saved");
    await db.pg.query("update pip_calls set added_at = now() - interval '11 minutes'");
    expect(await save({ endpoint: "https://web.push.apple.com/new" })).toBe("saved");
  });

  it("deletes a browser that turned calls off", async () => {
    await save();
    await save({ endpoint: "https://web.push.apple.com/b" });
    await deleteCalls(db.run, ["https://web.push.apple.com/a"]);
    expect((await rows()).map((r) => r.endpoint)).toEqual(["https://web.push.apple.com/b"]);
  });
});

describe("who is due", () => {
  // The learner studied on December 20. Midnight in Los Angeles is 8:00 UTC, 4 PM is 0:00 UTC the next day.
  beforeEach(() => save());

  it("nobody who studied today", async () => {
    expect(await due("2026-12-21T00:30:00Z")).toEqual([]); // 4:30 PM on the 20th
  });

  it("calls the next day at the chosen hour, not before", async () => {
    expect(await due("2026-12-21T23:59:00Z")).toEqual([]); // 3:59 PM
    const [call] = await due("2026-12-22T00:10:00Z"); // 4:10 PM
    expect(call).toMatchObject({ endpoint: "https://web.push.apple.com/a", p256dh: "B".repeat(87), auth: "A".repeat(22), daysAway: 0 });
    expect(call.seconds).toBe(4 * 3600 + 50 * 60); // until 9 PM, so a phone that was off doesn't ring at night
  });

  it("calls once a day, however often the timer runs", async () => {
    expect(await due("2026-12-22T00:10:00Z")).toHaveLength(1);
    expect(await due("2026-12-22T00:11:00Z")).toEqual([]);
    expect(await due("2026-12-22T01:10:00Z")).toEqual([]);
  });

  it("catches up after a missed run, but never after 9 PM", async () => {
    expect(await due("2026-12-22T05:01:00Z")).toEqual([]); // 9:01 PM
    expect(await due("2026-12-22T04:59:00Z")).toHaveLength(1); // 8:59 PM
  });

  it("calls after 0, 1, 3 and 7 days away, and on no other day", async () => {
    const called = [];
    for (let day = 20; day <= 31; day += 1) {
      const [call] = await due(new Date(Date.UTC(2026, 11, day + 1, 0, 30)).toISOString()); // 4:30 PM on that day
      if (call) called.push([day, call.daysAway]);
    }
    expect(called).toEqual([[21, 0], [22, 1], [24, 3], [28, 7]]);
  });

  it("uses each learner's own clock, daylight saving included", async () => {
    await db.clear();
    await save({ endpoint: "https://web.push.apple.com/tokyo", timeZone: "Asia/Tokyo" });
    await save({ endpoint: "https://web.push.apple.com/summer", lastDay: "2026-07-01" }, at("2026-07-01T20:00:00Z"));
    expect((await due("2026-12-21T07:05:00Z")).map((c) => c.endpoint)).toEqual(["https://web.push.apple.com/tokyo"]); // 4:05 PM in Tokyo
    expect((await due("2026-07-02T23:05:00Z")).map((c) => c.endpoint)).toEqual(["https://web.push.apple.com/summer"]); // 4:05 PM, UTC-7
  });

  it("takes only as many as it is asked for, and the rest next time", async () => {
    await save({ endpoint: "https://web.push.apple.com/b" });
    const now = at("2026-12-22T00:10:00Z");
    const first = await takeDueCalls(db.run, { now, limit: 1 });
    const second = await takeDueCalls(db.run, { now, limit: 1 });
    expect([...first, ...second].map((c) => c.endpoint).sort()).toEqual(["https://web.push.apple.com/a", "https://web.push.apple.com/b"]);
    expect(await takeDueCalls(db.run, { now, limit: 1 })).toEqual([]);
  });
});

it("forgets browsers whose last call never happened, two weeks after they were last used", async () => {
  await db.pg.query("insert into pip_calls (endpoint, p256dh, auth, hour, time_zone, last_day) values ('old', 'k', 'a', 16, 'UTC', current_date - 15), ('recent', 'k', 'a', 16, 'UTC', current_date - 13)");
  await clearOldCalls(db.run);
  expect((await rows()).map((r) => r.endpoint)).toEqual(["recent"]);
});
