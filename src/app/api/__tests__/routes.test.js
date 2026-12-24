import { readFileSync } from "node:fs";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDb } from "@/lib/server/__tests__/test-db";

// The routes, with a real Postgres and Neon's real cookie code. Only the network to Neon's sign-in service is faked.

const BASE = "https://auth.neon.test/neondb/auth";
const SITE = "https://pilotpip.test";
const db = await createTestDb();
const database = { run: db.run };
vi.mock("next/server", async (original) => ({ ...(await original()), connection: async () => {} }));
vi.mock("@/lib/server/db", () => ({ run: (statements) => database.run(statements) }));

let google, session, signOut, progress, account, report, cleanUp;
beforeAll(async () => {
  google = await import("../auth/google/route");
  session = await import("../auth/session/route");
  signOut = await import("../auth/sign-out/route");
  progress = await import("../progress/route");
  account = await import("../account/route");
  report = await import("../report/route");
  cleanUp = await import("../clean-up/route");
});

let people; // sign-in token -> account, as Neon would know it
let neon; // the fake of Neon's sign-in service

function fakeNeon(url, init = {}) {
  const { pathname, searchParams } = new URL(url);
  const headers = new Headers(init.headers);
  const cookie = headers.get("cookie") ?? "";
  const token = cookie.match(/session_token=([\w-]+)/)?.[1] ?? null;
  const answer = (body, cookies = []) => {
    const res = Response.json(body);
    for (const c of cookies) res.headers.append("set-cookie", c);
    return res;
  };
  const signedIn = (t) => {
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 86_400_000).toISOString();
    return { session: { id: "s", token: t, userId: people[t].id, expiresAt, createdAt: now, updatedAt: now }, user: { ...people[t], emailVerified: true, createdAt: now, updatedAt: now } };
  };
  switch (pathname.replace("/neondb/auth/", "")) {
    case "sign-in/social":
      return answer({ url: "https://accounts.google.com/o/oauth2/v2/auth?x=1", redirect: true }, ["__Secure-neon-auth.session_challenge=chal; Path=/; HttpOnly; Secure"]);
    case "get-session": {
      if (searchParams.get("neon_auth_session_verifier") === "good" && cookie.includes("session_challenge=chal")) {
        return answer(signedIn("tok-ava"), ["__Secure-neon-auth.session_token=tok-ava; Path=/; HttpOnly; Secure; Max-Age=604800"]);
      }
      return answer(people[token] ? signedIn(token) : null);
    }
    case "sign-out":
      return answer({ success: true });
    default:
      return new Response("not found", { status: 404 });
  }
}

const ask = (method, path, { body, token, ...headers } = {}) =>
  new Request(`${SITE}${path}`, {
    method,
    headers: {
      host: "pilotpip.test",
      ...(method === "GET" ? {} : { origin: SITE }),
      ...(body === undefined ? {} : { "content-type": "application/json" }),
      ...(token ? { cookie: `theme=dark; __Secure-neon-auth.session_token=${token}` } : {}),
      ...(people[token] ? { "x-account": people[token].id } : {}), // the account the page is showing
      ...headers,
    },
    body: body === undefined || typeof body === "string" ? body : JSON.stringify(body),
  });
const answer = (id, extra = {}) => ({
  id, type: "answer.recorded", at: "2026-12-23T12:00:00.000Z", day: "2026-12-23", questionId: "q", lessonId: "l", subjectId: "s",
  conceptIds: ["c"], correct: true, context: "lesson", sessionId: "x", retry: false, ...extra,
});
const save = (token, body, headers) => progress.POST(ask("POST", "/api/progress", { token, body: { since: 0, ...body }, ...headers }));
const load = async (token) => (await progress.GET(ask("GET", "/api/progress?since=0", { token }))).json();

let ava, ben;
beforeEach(async () => {
  await db.clear();
  database.run = db.run;
  ava = { id: await db.addAccount("Ava Lin"), name: "Ava Lin", email: "ava@example.com", image: "https://lh3.googleusercontent.com/a.png" };
  ben = { id: await db.addAccount("Ben"), name: "Ben", email: "ben@example.com", image: "javascript:alert(1)" };
  people = { "tok-ava": ava, "tok-ben": ben };
  neon = vi.fn(async (url, init) => fakeNeon(url, init));
  vi.stubGlobal("fetch", neon);
  vi.stubEnv("NEON_AUTH_BASE_URL", BASE);
  vi.stubEnv("NEON_AUTH_COOKIE_SECRET", "test-only-secret-that-is-long-enough-1234");
  vi.stubEnv("DATABASE_URL", "postgres://test");
  vi.stubEnv("NEXT_PUBLIC_SIGN_IN", "on");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("signing in", () => {
  it("starts Google sign-in, and always comes back to our own site", async () => {
    const res = await google.POST(ask("POST", "/api/auth/google", { body: { callbackURL: "https://evil.example", provider: "github" } }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ url: "https://accounts.google.com/o/oauth2/v2/auth?x=1" });
    const [url, init] = neon.mock.calls[0];
    expect(String(url)).toBe(`${BASE}/sign-in/social`);
    expect(JSON.parse(init.body)).toEqual({ provider: "google", callbackURL: `${SITE}/auth/callback`, errorCallbackURL: `${SITE}/auth/callback`, disableRedirect: true });
    expect(res.headers.getSetCookie().join()).toMatch(/session_challenge=chal.*HttpOnly.*Secure/);
  });

  it("finishes sign-in only with the code and the cookie from the same browser", async () => {
    const finish = (verifier, cookie) => session.POST(ask("POST", "/api/auth/session", { body: { verifier }, cookie }));
    const res = await finish("good", "__Secure-neon-auth.session_challenge=chal");
    expect(await res.json()).toEqual({ user: { id: ava.id, name: "Ava Lin", email: "ava@example.com", image: ava.image } });
    expect(res.headers.getSetCookie().join()).toMatch(/session_token=tok-ava.*HttpOnly.*Secure.*SameSite=Lax/);
    expect(await (await finish("good", "")).json()).toEqual({ user: null });
    expect(await (await finish("wrong", "__Secure-neon-auth.session_challenge=chal")).json()).toEqual({ user: null });
    for (const bad of [undefined, 5, "", "a".repeat(600)]) expect((await finish(bad, "")).status).toBe(400);
  });

  it("forgets who was signed in before, even if Neon can't confirm the new person a second time", async () => {
    const verifierOnly = async (url, init) => (new URL(url).searchParams.has("neon_auth_session_verifier") ? fakeNeon(url, init) : new Response("busy", { status: 503 }));
    const finish = async () => {
      const cookie = "__Secure-neon-auth.session_challenge=chal; __Secure-neon-auth.local.session_data=someone.elses.cookie";
      const res = await session.POST(ask("POST", "/api/auth/session", { body: { verifier: "good" }, cookie }));
      expect((await res.json()).user.id).toBe(ava.id);
      return res.headers.getSetCookie().filter((c) => c.includes("local.session_data="));
    };
    vi.stubGlobal("fetch", vi.fn(verifierOnly));
    expect(await finish()).toEqual([expect.stringMatching(/session_data=; Path=\/; Max-Age=0/)]);
    vi.stubGlobal("fetch", neon);
    const [old, fresh] = await finish();
    expect(old).toMatch(/session_data=; Path=\/; Max-Age=0/);
    expect(fresh).toMatch(/session_data=ey.*HttpOnly/);
  });

  it("says who is signed in, without giving page scripts the sign-in token", async () => {
    const res = await session.GET(ask("GET", "/api/auth/session", { token: "tok-ava" }));
    const text = await res.text();
    expect(JSON.parse(text)).toEqual({ user: { id: ava.id, name: "Ava Lin", email: "ava@example.com", image: ava.image } });
    expect(text).not.toContain("tok-ava");
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("only passes on a picture with a normal web address", async () => {
    const res = await session.GET(ask("GET", "/api/auth/session", { token: "tok-ben" }));
    expect((await res.json()).user.image).toBeNull();
  });

  it("never contacts Neon for guests", async () => {
    expect(await (await session.GET(ask("GET", "/api/auth/session"))).json()).toEqual({ user: null });
    expect((await progress.GET(ask("GET", "/api/progress?since=0"))).status).toBe(401);
    expect(neon).not.toHaveBeenCalled();
  });

  it("sends Neon only its own cookies, and nothing else about the visitor's request", async () => {
    const extra = { token: "tok-ava", "x-forwarded-for": "203.0.113.9", authorization: "Bearer x" };
    await session.GET(ask("GET", "/api/auth/session?email=a@b.c", extra));
    await google.POST(ask("POST", "/api/auth/google?email=a@b.c", { ...extra, body: {} }));
    expect(neon.mock.calls.length).toBeGreaterThan(0);
    for (const [url, init] of neon.mock.calls) {
      const sent = JSON.stringify([String(url), [...new Headers(init.headers)]]);
      expect(sent).not.toMatch(/theme=dark|203\.0\.113\.9|Bearer|a@b\.c/);
    }
  });

  it("signs out, and clears the cookies even when Neon can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("fetch failed"); }));
    const res = await signOut.POST(ask("POST", "/api/auth/sign-out", { token: "tok-ava" }));
    expect(res.status).toBe(204);
    const cookies = res.headers.getSetCookie().join("\n");
    expect(cookies).toMatch(/__Secure-neon-auth\.session_token=; Path=\/; Max-Age=0; HttpOnly; Secure; SameSite=Lax/);
    expect(cookies).toMatch(/__Secure-neon-auth\.local\.session_data=; Path=\/; Max-Age=0/);
  });

  it("offers no other sign-in request", async () => {
    const { globSync } = await import("node:fs");
    const routes = globSync("src/app/api/**/route.js").map((p) => p.replaceAll("\\", "/").replace("src/app/api/", "")).sort();
    expect(routes).toEqual(["account/route.js", "auth/google/route.js", "auth/session/route.js", "auth/sign-out/route.js", "clean-up/route.js", "progress/route.js", "report/route.js"]);
  });
});

describe("who may do what", () => {
  const changes = () => [
    ["start sign-in", google.POST, "POST"], ["finish sign-in", session.POST, "POST"], ["sign out", signOut.POST, "POST"],
    ["save", progress.POST, "POST"], ["reset", progress.DELETE, "DELETE"], ["delete the account", account.DELETE, "DELETE"],
  ];

  it("refuses every change that comes from another website", async () => {
    await save("tok-ava", { events: [answer("a1")] });
    for (const origin of ["https://evil.example", "null", "https://pilotpip.test.evil.example"]) {
      for (const [name, route, method] of changes()) {
        const res = await route(ask(method, "/api/x", { token: "tok-ava", origin, ...(method === "POST" ? { body: {} } : {}) }));
        expect(res.status, `${name} from ${origin}`).toBe(403);
      }
    }
    expect((await load("tok-ava")).total).toBe(1);
    expect(await db.count(`neon_auth."user"`)).toBe(2);
  });

  it("refuses anyone who isn't signed in, or whose sign-in has ended", async () => {
    for (const token of [undefined, "tok-made-up"]) {
      expect((await progress.GET(ask("GET", "/api/progress?since=0", { token }))).status).toBe(401);
      expect((await save(token, { events: [answer("a1")] })).status).toBe(401);
      expect((await progress.DELETE(ask("DELETE", "/api/progress", { token }))).status).toBe(401);
      expect((await account.DELETE(ask("DELETE", "/api/account", { token }))).status).toBe(401);
    }
    expect(await db.count("progress_events")).toBe(0);
  });

  it("refuses a made-up copy of the signed-in cookie", async () => {
    const forged = `x.${btoa(JSON.stringify({ session: {}, user: { id: ben.id } }))}.x`;
    const cookie = `__Secure-neon-auth.session_token=tok-made-up; __Secure-neon-auth.local.session_data=${forged}`;
    expect((await progress.GET(ask("GET", "/api/progress?since=0", { cookie }))).status).toBe(401);
  });

  it("takes the account from the cookie, whatever the request says", async () => {
    await save("tok-ben", { events: [answer("b1")] });
    const res = await save("tok-ava", { userId: ben.id, user_id: ben.id, events: [answer("a1", { userId: ben.id, user_id: ben.id })] });
    expect(res.status).toBe(200);
    expect((await load("tok-ben")).events.map((e) => e.id)).toEqual(["b1"]);
    const mine = await load("tok-ava");
    expect(mine.events.map((e) => e.id)).toEqual(["a1"]);
    expect(JSON.stringify(mine)).not.toContain(ben.id);
  });

  it("refuses a page that still shows someone else, and changes nobody's progress", async () => {
    await save("tok-ava", { events: [answer("a1")] });
    await save("tok-ben", { events: [answer("b1")] });
    // The page shows Ava, but Ben has signed in on this browser since. The other two are a page that doesn't say.
    for (const shown of [{ "x-account": ava.id }, { "x-account": "" }, { "x-account": undefined }]) {
      const as = (method, path, body) => {
        const request = ask(method, path, { token: "tok-ben", body, ...(shown["x-account"] === undefined ? {} : shown) });
        if (shown["x-account"] === undefined) request.headers.delete("x-account");
        return request;
      };
      expect((await progress.GET(as("GET", "/api/progress?since=0"))).status).toBe(401);
      expect((await progress.POST(as("POST", "/api/progress", { since: 0, events: [answer("a2")] }))).status).toBe(401);
      expect((await progress.DELETE(as("DELETE", "/api/progress"))).status).toBe(401);
      expect((await account.DELETE(as("DELETE", "/api/account"))).status).toBe(401);
    }
    expect((await load("tok-ava")).events.map((e) => e.id)).toEqual(["a1"]);
    expect((await load("tok-ben")).events.map((e) => e.id)).toEqual(["b1"]);
  });

  it("switches off cleanly", async () => {
    for (const [name, value] of [["NEXT_PUBLIC_SIGN_IN", ""], ["NEON_AUTH_COOKIE_SECRET", ""], ["NEON_AUTH_BASE_URL", ""], ["DATABASE_URL", ""]]) {
      vi.stubEnv(name, value);
      expect((await google.POST(ask("POST", "/api/auth/google", { body: {} }))).status, name).toBe(503);
      expect((await progress.GET(ask("GET", "/api/progress?since=0", { token: "tok-ava" }))).status, name).toBe(503);
      vi.stubEnv(name, name === "NEXT_PUBLIC_SIGN_IN" ? "on" : name === "NEON_AUTH_COOKIE_SECRET" ? "test-only-secret-that-is-long-enough-1234" : BASE);
    }
  });
});

describe("progress", () => {
  const profile = { version: 1, displayName: "Ava", dailyGoal: 30, timeZone: "America/Los_Angeles", reminders: { dailyGoal: true, streak: false }, createdAt: "2026-12-01T00:00:00.000Z", onboarded: true };
  const draft = { sessionId: "x", position: 2, retryIds: [], firstTry: { q: true }, startedAt: "2026-12-23T12:00:00.000Z", updatedAt: "2026-12-23T12:00:00.000Z" };

  it("saves, and answers with everything this device hasn't seen", async () => {
    await save("tok-ava", { events: [answer("phone-1")] });
    const at = "2026-12-23T12:00:00.000Z";
    const res = await save("tok-ava", { events: [answer("laptop-1")], profile, profileAt: at, drafts: [{ lessonId: "lift", at, draft }] });
    const body = await res.json();
    expect(body).toMatchObject({ profile, drafts: { lift: draft }, total: 2, more: false, full: false, rejected: [] });
    expect(body.events.map((e) => e.id)).toEqual(["phone-1", "laptop-1"]);
  });

  it("keeps the good events when one is bad, and says which it left out", async () => {
    const events = [answer("ok"), answer("no-day", { day: "yesterday" }), answer("x".repeat(81)), { id: "odd", type: "admin.granted" }, answer("huge", { questionId: "q".repeat(9000) })];
    const xp = { id: "rich", type: "lesson.completed", at: "2026-12-23T12:00:00.000Z", day: "2026-12-23", lessonId: "l", subjectId: "s", sessionId: "x", correctFirstTry: 1, total: 1, accuracy: 1, xp: 5000, firstCompletion: true, goalAtTime: 20 };
    const body = await (await save("tok-ava", { events: [...events, xp] })).json();
    expect(body.events.map((e) => e.id)).toEqual(["ok"]);
    expect(body.rejected).toEqual(["no-day", "x".repeat(81), "odd", "huge", "rich"]);
  });

  it("stores characters Postgres can't, by leaving them out", async () => {
    const res = await save("tok-ava", { events: [answer("a1", { questionId: "q\u0000\ud800" })], profile: { ...profile, displayName: "A\u0000va" }, profileAt: "2026-12-23T12:00:00.000Z" });
    expect(res.status).toBe(200);
    expect((await load("tok-ava")).profile.displayName).toBe("Ava");
  });

  it.each([
    ["broken JSON", "{", 400],
    ["no list of events", { events: "all" }, 400],
    ["too many events", { events: Array.from({ length: 201 }, (_, i) => answer(`a${i}`)) }, 400],
    ["too many half-finished lessons", { drafts: Array.from({ length: 101 }, (_, i) => ({ lessonId: `l${i}`, at: "2026-12-23T12:00:00.000Z", draft: null })) }, 400],
    ["a nonsense position", { since: -1 }, 400],
    ["a huge request", { events: [], padding: "a".repeat(1_000_001) }, 413],
  ])("refuses %s", async (_, body, status) => {
    const request = typeof body === "string" ? ask("POST", "/api/progress", { token: "tok-ava", body }) : null;
    expect((await (request ? progress.POST(request) : save("tok-ava", body))).status).toBe(status);
  });

  it("resets, and leaves the account signed in", async () => {
    await save("tok-ava", { events: [answer("a1")], profile, profileAt: "2026-12-23T12:00:00.000Z" });
    expect((await progress.DELETE(ask("DELETE", "/api/progress", { token: "tok-ava" }))).status).toBe(204);
    expect(await load("tok-ava")).toMatchObject({ profile: null, events: [], total: 0 });
    expect(await db.count(`neon_auth."user"`)).toBe(2);
  });

  it("hides the details when the database fails", async () => {
    database.run = async () => { throw new Error("password authentication failed at ep-secret-host"); };
    const res = await save("tok-ava", { events: [answer("a1")] });
    expect(res.status).toBe(503);
    expect(await res.text()).toBe("");
  });

  it("answers 503, not signed out, when Neon can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("fetch failed"); }));
    expect((await progress.GET(ask("GET", "/api/progress?since=0", { token: "tok-ava" }))).status).toBe(503);
    expect((await session.GET(ask("GET", "/api/auth/session", { token: "tok-ava" }))).status).toBe(503);
  });
});

describe("deleting an account", () => {
  it("deletes it with all its progress, and signs this browser out", async () => {
    await save("tok-ava", { events: [answer("a1")] });
    await save("tok-ben", { events: [answer("b1")] });
    const res = await account.DELETE(ask("DELETE", "/api/account", { token: "tok-ava" }));
    expect(res.status).toBe(204);
    expect(res.headers.getSetCookie().join()).toMatch(/session_token=; Path=\/; Max-Age=0/);
    expect((await db.pg.query(`select name from neon_auth."user"`)).rows).toEqual([{ name: "Ben" }]);
    expect((await db.pg.query("select id from progress_events")).rows).toEqual([{ id: "b1" }]);
  });

  it("asks Neon again first, so an ended sign-in can't delete anything", async () => {
    const res = await session.GET(ask("GET", "/api/auth/session", { token: "tok-ava" }));
    const data = res.headers.getSetCookie().find((c) => c.includes("session_data")).split(";")[0];
    delete people["tok-ava"]; // signed out on another device a moment ago
    const cookie = `__Secure-neon-auth.session_token=tok-ava; ${data}`;
    expect((await account.DELETE(ask("DELETE", "/api/account", { cookie, "x-account": ava.id }))).status).toBe(401);
    expect(await db.count(`neon_auth."user"`)).toBe(2);
  });

  it("signs out other devices that try to save afterwards", async () => {
    const res = await session.GET(ask("GET", "/api/auth/session", { token: "tok-ava" }));
    const data = res.headers.getSetCookie().find((c) => c.includes("session_data")).split(";")[0];
    await account.DELETE(ask("DELETE", "/api/account", { token: "tok-ava" }));
    const cookie = `__Secure-neon-auth.session_token=tok-ava; ${data}`;
    const late = await progress.POST(ask("POST", "/api/progress", { cookie, "x-account": ava.id, body: { since: 0, events: [answer("late")] } }));
    expect(late.status).toBe(401);
    expect(await db.count("progress_events")).toBe(0);
  });
});

describe("reports", () => {
  const good = { kind: "bug", reason: "broken", note: "The slider is stuck", page: "/lab/four-forces" };
  const send = (body, headers) => report.POST(ask("POST", "/api/report", { body, ...headers }));

  it("files a good report, for guests too, without saying who sent it", async () => {
    vi.stubEnv("NEXT_PUBLIC_SIGN_IN", "");
    expect((await send(good, { token: "tok-ava", "x-forwarded-for": "203.0.113.9" })).status).toBe(201);
    const { rows } = await db.pg.query("select * from reports");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ kind: "bug", about: "Four forces lab", note: "The slider is stuck" });
    expect(JSON.stringify(rows)).not.toMatch(/203\.0\.113\.9|ava/i);
  });

  it.each([
    ["broken JSON", "{", {}, 400],
    ["a bad report", { ...good, kind: "hack" }, {}, 400],
    ["a huge body", { ...good, extra: "a".repeat(9000) }, {}, 413],
    ["another website", good, { origin: "https://evil.example" }, 403],
    ["a nonsense origin", good, { origin: "null" }, 403],
    ["a plain form post", good, { "content-type": "text/plain" }, 415],
  ])("refuses %s", async (_, body, headers, status) => {
    expect((await send(body, headers)).status).toBe(status);
    expect(await db.count("reports")).toBe(0);
  });

  it("says when there are too many reports, and when the inbox can't be reached", async () => {
    await db.pg.query("insert into reports (kind, reason, about, page) select 'bug', 'x', 'x', '/' from generate_series(1, 60)");
    expect((await send(good)).status).toBe(429);
    database.run = async () => { throw new Error("secret detail"); };
    const failed = await send(good);
    expect(failed.status).toBe(503);
    expect(await failed.text()).toBe("");
  });

  it("clears reports older than 12 months on a weekly timer, as the Privacy Policy promises", async () => {
    await db.pg.query("insert into reports (kind, reason, about, page, sent_at) values ('bug', 'old', 'x', '/', now() - interval '400 days'), ('bug', 'new', 'x', '/', now())");
    expect((await cleanUp.GET()).status).toBe(204);
    expect((await db.pg.query("select reason from reports")).rows).toEqual([{ reason: "new" }]);
    database.run = async () => { throw new Error("offline"); };
    expect((await cleanUp.GET()).status).toBe(503); // fails loudly, so a problem shows up in Vercel
    const { crons } = JSON.parse(readFileSync("vercel.json", "utf8"));
    expect(crons).toEqual([{ path: "/api/clean-up", schedule: expect.stringMatching(/^\d{1,2} \d{1,2} \* \* [0-6]$/) }]);
  });
});
