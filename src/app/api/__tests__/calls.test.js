import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CALL_DAYS } from "@/lib/calls/messages";
import { createTestDb } from "@/lib/server/__tests__/test-db";

// The routes behind Pip's calls, with a real Postgres. Only the push services are faked.

const db = await createTestDb();
vi.mock("next/server", async (original) => ({ ...(await original()), connection: async () => {} }));
vi.mock("@/lib/server/db", () => ({ run: (statements) => db.run(statements), accountsPool: () => null }));
const calls = await import("../calls/route");
const timer = await import("../calls/send/route");
const cleanUp = await import("../clean-up/route");

const SITE = "https://pilotpip.test";
const KEYS = { p256dh: "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4", auth: "BTBZMqHH6r4Tts7J_aSIgg" };
const browser = (extra = {}) => ({ endpoint: "https://web.push.apple.com/a", ...KEYS, hour: 16, timeZone: "UTC", lastDay: "2026-12-20", ...extra });
const ask = (method, body, headers = {}) =>
  new Request(`${SITE}/api/calls`, { method, headers: { host: "pilotpip.test", origin: SITE, "content-type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
const ring = (authorization = "Bearer timer-secret") => timer.GET(new Request(`${SITE}/api/calls/send`, { headers: authorization ? { authorization } : {} }));
const endpoints = async () => (await db.pg.query("select endpoint from pip_calls order by endpoint")).rows.map((r) => r.endpoint);

let push; // the fake of every push service
beforeEach(async () => {
  await db.clear();
  push = vi.fn(async () => new Response(null, { status: 201 }));
  vi.stubGlobal("fetch", push);
  vi.stubEnv("CALLS_SECRET", "yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw"); // the public example in RFC 8291
  vi.stubEnv("CRON_SECRET", "timer-secret");
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-20T12:00:00Z") });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("turning calls on and off", () => {
  it("saves a browser, and forgets it when asked", async () => {
    expect((await calls.POST(ask("POST", browser()))).status).toBe(204);
    expect(await endpoints()).toEqual(["https://web.push.apple.com/a"]);
    expect((await calls.DELETE(ask("DELETE", { endpoint: "https://web.push.apple.com/a" }))).status).toBe(204);
    expect(await endpoints()).toEqual([]);
  });

  it.each([
    ["an address that isn't a push service", { endpoint: "https://169.254.169.254/" }],
    ["made-up keys", { p256dh: `B${"A".repeat(86)}` }],
    ["an hour at night", { hour: 3 }],
    ["an unknown time zone", { timeZone: "Mars/Olympus" }],
    ["a time zone written as an offset, which Postgres reads the other way round", { timeZone: "+05:00" }],
    ["a day that isn't one", { lastDay: "2026-13-45" }],
    ["a missing day", { lastDay: undefined }],
  ])("refuses %s", async (_what, extra) => {
    expect((await calls.POST(ask("POST", browser(extra)))).status).toBe(400);
    expect(await endpoints()).toEqual([]);
  });

  it("answers only our own pages, and only small JSON", async () => {
    expect((await calls.POST(ask("POST", browser(), { origin: "https://evil.test" }))).status).toBe(403);
    expect((await calls.DELETE(ask("DELETE", { endpoint: "x" }, { origin: "https://evil.test" }))).status).toBe(403);
    expect((await calls.POST(ask("POST", "{}", { "content-type": "text/plain" }))).status).toBe(415);
    expect((await calls.POST(ask("POST", "x".repeat(5000)))).status).toBe(413);
  });

  it("is off without the secret, but turning calls off always works", async () => {
    await calls.POST(ask("POST", browser()));
    vi.stubEnv("CALLS_SECRET", "");
    expect((await calls.POST(ask("POST", browser()))).status).toBe(404);
    expect((await calls.DELETE(ask("DELETE", { endpoint: "https://web.push.apple.com/a" }))).status).toBe(204);
  });
});

describe("the timer", () => {
  const add = (n) => db.pg.query("insert into pip_calls (endpoint, p256dh, auth, hour, time_zone, last_day) select 'https://web.push.apple.com/' || n, $1, $2, 16, 'UTC', '2026-12-20' from generate_series(1, $3::int) n", [KEYS.p256dh, KEYS.auth, n]);
  const on = (day) => vi.setSystemTime(new Date(`2026-12-${day}T16:20:00Z`));

  it("answers only to Vercel's timer", async () => {
    await add(1);
    on(21);
    for (const sent of [null, "Bearer wrong", "timer-secret", "Bearer "]) expect((await ring(sent)).status).toBe(401);
    vi.stubEnv("CRON_SECRET", "");
    for (const sent of [null, "Bearer ", "Bearer undefined"]) expect((await ring(sent)).status).toBe(401);
    expect(push).not.toHaveBeenCalled();
  });

  it("calls everyone who is due, once", async () => {
    await add(230); // more than one batch
    on(21);
    expect(await (await ring()).json()).toEqual({ sent: 230, gone: 0, failed: 0 });
    expect(await (await ring()).json()).toEqual({ sent: 0, gone: 0, failed: 0 });
    expect(new Set(push.mock.calls.map(([url]) => url)).size).toBe(230);
    expect(push).toHaveBeenCalledTimes(230);
  });

  it("deletes browsers that are gone, and keeps ones that only failed", async () => {
    await add(3);
    push.mockImplementation(async (url) => new Response(null, { status: { 1: 410, 2: 500, 3: 201 }[url.at(-1)] }));
    on(21);
    expect(await (await ring()).json()).toEqual({ sent: 1, gone: 1, failed: 1 });
    expect(await endpoints()).toEqual(["https://web.push.apple.com/2", "https://web.push.apple.com/3"]);
  });

  it("deletes a browser after the last call", async () => {
    await add(1);
    on(28);
    expect((await (await ring()).json()).sent).toBe(1);
    expect(await endpoints()).toEqual([]);
  });

  it("does nothing while the feature is off", async () => {
    await add(1);
    on(21);
    vi.stubEnv("CALLS_SECRET", "");
    expect((await ring()).status).toBe(204);
    expect(push).not.toHaveBeenCalled();
  });

  it("says nothing about the database when it can't be reached", async () => {
    await db.pg.exec("alter table pip_calls rename to moved");
    const res = await ring();
    await db.pg.exec("alter table moved rename to pip_calls");
    expect(res.status).toBe(503);
    expect(await res.text()).toBe("");
  });
});

it("the weekly clean-up also forgets browsers nobody used for two weeks", async () => {
  await db.pg.query("insert into pip_calls (endpoint, p256dh, auth, hour, time_zone, last_day) values ('old', 'k', 'a', 16, 'UTC', current_date - 15)");
  expect((await cleanUp.GET(new Request(`${SITE}/api/clean-up`))).status).toBe(200);
  expect(await endpoints()).toEqual([]);
});

it("the timer runs once in every hour of the day, and each entry only once a day, which Vercel's free plan needs", () => {
  const { crons } = JSON.parse(readFileSync("vercel.json", "utf8"));
  const hours = crons.filter((c) => c.path === "/api/calls/send").map((c) => c.schedule.match(/^0 (\d+) \* \* \*$/)?.[1]);
  expect(hours).toEqual(Array.from({ length: 24 }, (_, h) => String(h)));
  expect(crons.length).toBeLessThanOrEqual(100);
  expect(CALL_DAYS.length).toBe(4);
});
