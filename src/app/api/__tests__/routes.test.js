import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDb } from "@/lib/server/__tests__/test-db";

// The routes, with a real Postgres and Better Auth's real code. Only Google is faked.

const SITE = "https://pilotpip.test";
const RETURN = `${SITE}/api/auth/callback/google`;
const db = await createTestDb();
const database = { run: db.run, connect: db.pool.connect };
vi.mock("next/server", async (original) => ({ ...(await original()), connection: async () => {} }));
vi.mock("@/lib/server/db", () => ({
  run: (statements) => database.run(statements),
  accountsPool: () => ({ connect: () => database.connect(), end: async () => {} }),
}));

let google, callback, session, signOut, progress, account, report, cleanUp;
beforeAll(async () => {
  google = await import("../auth/google/route");
  callback = await import("../auth/callback/google/route");
  session = await import("../auth/session/route");
  signOut = await import("../auth/sign-out/route");
  progress = await import("../progress/route");
  account = await import("../account/route");
  report = await import("../report/route");
  cleanUp = await import("../clean-up/route");
});

const AVA = { sub: "google-ava", name: "Ava Lin", email: "Ava@example.com", email_verified: true, picture: "https://lh3.googleusercontent.com/a.png" };
const BEN = { sub: "google-ben", name: "Ben", email: "ben@example.com", email_verified: true, picture: "javascript:alert(1)" };

let people; // who -> { id, cookie } for a browser that is signed in
let codes; // one-time code -> what Google says about the person
let googleAsked; // the fake of Google

const part = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
async function fakeGoogle(input, init) {
  const url = String(input?.url ?? input);
  if (url !== "https://oauth2.googleapis.com/token") throw new Error(`Unexpected request to ${url}`);
  const person = codes[new URLSearchParams(String(init.body)).get("code")];
  if (!person) return Response.json({ error: "invalid_grant" }, { status: 400 });
  const id_token = `${part({ alg: "RS256", kid: "k" })}.${part({ iss: "https://accounts.google.com", aud: "client-id", ...person })}.c2ln`;
  return Response.json({ access_token: "google-access-token", refresh_token: "google-refresh-token", id_token, expires_in: 3600, scope: "email profile openid", token_type: "Bearer" });
}

const ask = (method, path, { body, token, ...headers } = {}) =>
  new Request(`${SITE}${path}`, {
    method,
    headers: {
      host: "pilotpip.test",
      ...(method === "GET" ? {} : { origin: SITE }),
      ...(body === undefined ? {} : { "content-type": "application/json" }),
      ...(token ? { cookie: people[token]?.cookie ?? `${SIGNED_IN}=${token}` } : {}),
      ...(people[token] ? { "x-account": people[token].id } : {}), // the account the page is showing
      ...headers,
    },
    body: body === undefined || typeof body === "string" ? body : JSON.stringify(body),
  });

const SIGNED_IN = "__Secure-pilotpip.session_token";
const STATE = "__Secure-pilotpip.oauth_state";
/** What a browser would send back after `res`: every cookie that was set and not cleared. */
const cookiesFrom = (res) => res.headers.getSetCookie().filter((c) => !/Max-Age=0/i.test(c)).map((c) => c.split(";")[0]).join("; ");
const named = (res, name) => res.headers.getSetCookie().filter((c) => c.startsWith(`${name}=`));

async function start(headers) {
  const res = await google.POST(ask("POST", "/api/auth/google", { body: {}, ...headers }));
  const { url } = await res.json();
  return { res, url: new URL(url), state: new URL(url).searchParams.get("state"), cookie: cookiesFrom(res) };
}
const comeBack = (query, cookie = "") => callback.GET(ask("GET", `/api/auth/callback/google?${new URLSearchParams(query)}`, { cookie }));

/** Signs `person` in the way a browser would, all the way through. */
async function signIn(person) {
  codes.good = person;
  const { state, cookie } = await start();
  const res = await comeBack({ state, code: "good" }, cookie);
  return { res, cookie: cookiesFrom(res) };
}

const answer = (id, extra = {}) => ({
  id, type: "answer.recorded", at: "2026-12-23T12:00:00.000Z", day: "2026-12-23", questionId: "q", lessonId: "l", subjectId: "s",
  conceptIds: ["c"], correct: true, context: "lesson", sessionId: "x", retry: false, ...extra,
});
const save = (token, body, headers) => progress.POST(ask("POST", "/api/progress", { token, body: { since: 0, ...body }, ...headers }));
const load = async (token) => (await progress.GET(ask("GET", "/api/progress?since=0", { token }))).json();

let ava, ben;
beforeEach(async () => {
  await db.clear();
  Object.assign(database, { run: db.run, connect: vi.fn(db.pool.connect) });
  codes = {};
  people = {};
  googleAsked = vi.fn(fakeGoogle);
  vi.stubGlobal("fetch", googleAsked);
  vi.stubEnv("GOOGLE_CLIENT_ID", "client-id");
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "client-secret");
  vi.stubEnv("SIGN_IN_SECRET", "test-only-secret-that-is-long-enough-1234");
  vi.stubEnv("DATABASE_URL", "postgres://test");
  vi.stubEnv("NEXT_PUBLIC_SIGN_IN", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
  for (const [who, person] of [["tok-ava", AVA], ["tok-ben", BEN]]) {
    const { cookie } = await signIn(person);
    const { rows } = await db.pg.query("select id from learners where email = $1", [person.email.toLowerCase()]);
    people[who] = { id: rows[0].id, cookie };
  }
  ava = people["tok-ava"];
  ben = people["tok-ben"];
  googleAsked.mockClear();
  database.connect.mockClear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("signing in", () => {
  it("starts at Google, and always comes back to our own site", async () => {
    const res = await google.POST(ask("POST", "/api/auth/google", { body: { callbackURL: "https://evil.example", provider: "github", scopes: ["drive"] } }));
    expect(res.status).toBe(200);
    const url = new URL((await res.json()).url);
    expect(url.origin + url.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      client_id: "client-id", response_type: "code", redirect_uri: RETURN, scope: "email profile openid",
      prompt: "select_account", code_challenge_method: "S256", code_challenge: expect.stringMatching(/^[\w-]{43}$/), state: expect.stringMatching(/^[\w-]{32}$/),
    });
    expect(url.searchParams.has("access_type")).toBe(false); // no lasting access to anyone's Google account
    expect(String(url)).not.toMatch(/evil|client-secret/);
    expect(named(res, STATE)).toEqual([expect.stringMatching(/HttpOnly.*SameSite=Lax/i)]);
    expect(named(res, STATE)[0]).toMatch(/; Secure/);
    expect(named(res, STATE)[0]).toMatch(/Max-Age=600/);
  });

  it("writes nothing to the database when someone only starts", async () => {
    await start();
    expect(database.connect).not.toHaveBeenCalled();
  });

  it("logs Google's reason when Google refuses, and nothing private with it", async () => {
    const { state, cookie } = await start();
    await comeBack({ state, code: "a-code-google-does-not-know" }, cookie);
    const logged = console.error.mock.calls.flat().join("\n");
    expect(logged).toContain("invalid_grant");
    expect(logged).not.toMatch(/a-code-google-does-not-know|client-secret/);
    expect(logged).not.toContain(state);
  });

  it("finishes, and signs this browser in for a week", async () => {
    codes.fresh = { ...AVA, sub: "google-cam", name: "Cam", email: "cam@example.com" };
    const { state, cookie } = await start();
    const res = await comeBack({ state, code: "fresh" }, cookie);
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe(`${SITE}/auth/callback`);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const [signedIn] = named(res, SIGNED_IN);
    for (const rule of [/Max-Age=604800/, /Path=\//, /HttpOnly/, /Secure/, /SameSite=Lax/i]) expect(signedIn).toMatch(rule);
    expect(named(res, STATE)[0]).toMatch(/Max-Age=0/);

    const who = await session.GET(ask("GET", "/api/auth/session", { cookie: cookiesFrom(res) }));
    expect((await who.json()).user).toMatchObject({ name: "Cam", email: "cam@example.com" });
    expect((await db.pg.query("select name, email_verified from learners where email = 'cam@example.com'")).rows).toEqual([{ name: "Cam", email_verified: true }]);
  });

  it("proves to Google that it is us, and that it started this sign-in", async () => {
    const { state, cookie, url } = await start();
    codes.good = AVA;
    await comeBack({ state, code: "good" }, cookie);
    expect(googleAsked).toHaveBeenCalledOnce();
    const sent = Object.fromEntries(new URLSearchParams(String(googleAsked.mock.calls[0][1].body)));
    expect(sent).toMatchObject({ grant_type: "authorization_code", code: "good", redirect_uri: RETURN, client_id: "client-id", client_secret: "client-secret" });
    expect(createHash("sha256").update(sent.code_verifier).digest("base64url")).toBe(url.searchParams.get("code_challenge"));
  });

  it("opens the same account every time", async () => {
    await save("tok-ava", { events: [answer("a1")] });
    const { cookie } = await signIn(AVA);
    const mine = await progress.GET(ask("GET", "/api/progress?since=0", { cookie, "x-account": ava.id }));
    expect((await mine.json()).events.map((e) => e.id)).toEqual(["a1"]);
    expect(await db.count("learners")).toBe(2);
    expect(await db.count("google_accounts")).toBe(2);
    expect(await db.count("sign_ins")).toBe(3);
  });

  const refused = async (query, cookie, error = "failed") => {
    const before = await db.count("sign_ins");
    const res = await comeBack(query, cookie);
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe(`${SITE}/auth/callback?error=${error}`);
    expect(named(res, SIGNED_IN)).toEqual([]);
    expect(await db.count("sign_ins")).toBe(before);
    expect(await db.count("learners")).toBe(2);
  };

  it("works only in the browser that started it, and only for ten minutes", async () => {
    codes.good = AVA;
    const mine = await start();
    const other = await start();
    await refused({ state: mine.state, code: "good" }, "");
    await refused({ state: mine.state, code: "good" }, other.cookie);
    await refused({ state: "made-up", code: "good" }, mine.cookie);
    await refused({ code: "good" }, mine.cookie);
    await refused({}, "");
    vi.useFakeTimers({ now: Date.now() + 11 * 60_000, toFake: ["Date"] });
    await refused({ state: mine.state, code: "good" }, mine.cookie).finally(() => vi.useRealTimers());
    expect(googleAsked).not.toHaveBeenCalled();
  });

  it.each([
    ["a code Google doesn't know", {}],
    ["an email Google hasn't verified", { good: { ...AVA, sub: "google-x", email: "x@example.com", email_verified: false } }],
    ["no email at all", { good: { ...AVA, sub: "google-x", email: undefined } }],
    ["the email of someone else's account", { good: { ...AVA, sub: "google-new-owner" } }],
  ])("refuses %s", async (_, google) => {
    Object.assign(codes, { good: undefined }, google);
    const { state, cookie } = await start();
    await refused({ state, code: "good" }, cookie);
  });

  it("stops letting someone in whose email is no longer verified", async () => {
    codes.good = { ...AVA, email_verified: false };
    const { state, cookie } = await start();
    await refused({ state, code: "good" }, cookie);
  });

  it("says when the person pressed Cancel at Google, and never repeats what an address says", async () => {
    const { state, cookie } = await start();
    await refused({ state, error: "access_denied" }, cookie, "cancelled");
    await refused({ state, error: "<script>", error_description: "Call this number" }, cookie);
  });

  it("goes back to the page with an error when the database is down or sign-in is off", async () => {
    codes.good = AVA;
    const { state, cookie } = await start();
    database.connect = async () => { throw new Error("password authentication failed at ep-secret-host"); };
    const down = await comeBack({ state, code: "good" }, cookie);
    expect(down.headers.get("location")).toBe(`${SITE}/auth/callback?error=failed`);
    expect(named(down, SIGNED_IN)).toEqual([]);
    vi.stubEnv("NEXT_PUBLIC_SIGN_IN", "");
    expect((await comeBack({ state, code: "good" }, cookie)).headers.get("location")).toBe(`${SITE}/auth/callback?error=failed`);
  });

  it("keeps nothing Google gives us beyond the name, email, picture and account ID", async () => {
    await signIn(AVA);
    const all = await Promise.all(["learners", "google_accounts", "sign_ins"].map(async (t) => (await db.pg.query(`select * from ${t}`)).rows));
    expect(JSON.stringify(all)).not.toMatch(/google-access-token|google-refresh-token|c2ln|203\.0\.113/);
  });

  it("sends people to the main address first, the only one Google knows", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://pilotpip.example/");
    const res = await google.POST(ask("POST", "/api/auth/google", { body: {} }));
    expect(await res.json()).toEqual({ url: "https://pilotpip.example/settings" });
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", SITE);
    expect((await start()).url.host).toBe("accounts.google.com");
  });

  it("says who is signed in, without giving page scripts the sign-in token", async () => {
    const res = await session.GET(ask("GET", "/api/auth/session", { token: "tok-ava" }));
    const text = await res.text();
    expect(JSON.parse(text)).toEqual({ user: { id: ava.id, name: "Ava Lin", email: "ava@example.com", image: AVA.picture } });
    const { rows } = await db.pg.query("select token from sign_ins");
    for (const { token } of rows) expect(text).not.toContain(token);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("only passes on a picture with a normal web address", async () => {
    const res = await session.GET(ask("GET", "/api/auth/session", { token: "tok-ben" }));
    expect((await res.json()).user.image).toBeNull();
  });

  it("never asks the database about guests", async () => {
    expect(await (await session.GET(ask("GET", "/api/auth/session"))).json()).toEqual({ user: null });
    expect((await progress.GET(ask("GET", "/api/progress?since=0"))).status).toBe(401);
    expect(database.connect).not.toHaveBeenCalled();
  });

  it("lasts as long as someone keeps coming back", async () => {
    await db.pg.query("update sign_ins set expires_at = now() + interval '2 days' where user_id = $1", [ava.id]);
    const res = await progress.GET(ask("GET", "/api/progress?since=0", { token: "tok-ava" }));
    expect(res.status).toBe(200);
    expect(named(res, SIGNED_IN)[0]).toMatch(/Max-Age=604800/);
    expect((await db.pg.query("select expires_at > now() + interval '6 days' as longer from sign_ins where user_id = $1", [ava.id])).rows).toEqual([{ longer: true }]);
  });

  it("ends by itself after a week away", async () => {
    await db.pg.query("update sign_ins set expires_at = now() - interval '1 second' where user_id = $1", [ava.id]);
    expect(await (await session.GET(ask("GET", "/api/auth/session", { token: "tok-ava" }))).json()).toEqual({ user: null });
    expect((await progress.GET(ask("GET", "/api/progress?since=0", { token: "tok-ava" }))).status).toBe(401);
  });

  it("signs out here at once, even if someone copied the cookie", async () => {
    const res = await signOut.POST(ask("POST", "/api/auth/sign-out", { token: "tok-ava" }));
    expect(res.status).toBe(204);
    expect(named(res, SIGNED_IN)[0]).toMatch(/Max-Age=0/);
    expect((await progress.GET(ask("GET", "/api/progress?since=0", { token: "tok-ava" }))).status).toBe(401);
    expect((await load("tok-ben")).total).toBe(0);
  });

  it("clears the cookie even when the database can't be reached", async () => {
    database.connect = async () => { throw new Error("offline"); };
    const res = await signOut.POST(ask("POST", "/api/auth/sign-out", { token: "tok-ava" }));
    expect(res.status).toBe(204);
    expect(named(res, SIGNED_IN)[0]).toMatch(/Max-Age=0/);
  });

  it("offers no other sign-in request", async () => {
    const { globSync } = await import("node:fs");
    const routes = globSync("src/app/api/**/route.js").map((p) => p.replaceAll("\\", "/").replace("src/app/api/", "")).sort();
    expect(routes).toEqual([
      "account/route.js", "auth/callback/google/route.js", "auth/google/route.js", "auth/session/route.js", "auth/sign-out/route.js",
      "calls/route.js", "calls/send/route.js", "clean-up/route.js", "progress/route.js", "report/route.js", "version/route.js",
    ]);
    expect(Object.keys(callback)).toEqual(["GET"]);
    expect(Object.keys(session)).toEqual(["GET"]);
  });
});

describe("who may do what", () => {
  const changes = () => [
    ["start sign-in", google.POST, "POST"], ["sign out", signOut.POST, "POST"],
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
    expect(await db.count("learners")).toBe(2);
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

  it("doesn't read what a stranger sends until it knows who they are", async () => {
    for (const headers of [{}, { cookie: `${SIGNED_IN}=made-up` }, { cookie: ava.cookie, "x-account": ben.id }]) {
      const request = ask("POST", "/api/progress", { body: { since: 0, padding: "a".repeat(900_000) }, ...headers });
      expect((await progress.POST(request)).status).toBe(401);
      expect(request.bodyUsed).toBe(false);
    }
  });

  it("refuses a made-up cookie, even one built from a real row in the database", async () => {
    const { rows } = await db.pg.query("select token from sign_ins where user_id = $1", [ben.id]);
    const signature = ava.cookie.split(encodeURIComponent("."))[1] ?? ava.cookie.split(".").at(-1);
    for (const value of [rows[0].token, `${rows[0].token}.${signature}`, `${rows[0].token}.${btoa("x".repeat(32))}`]) {
      const cookie = `${SIGNED_IN}=${encodeURIComponent(value)}; __Secure-pilotpip.session_data=${btoa(JSON.stringify({ user: { id: ben.id } }))}`;
      expect((await progress.GET(ask("GET", "/api/progress?since=0", { cookie, "x-account": ben.id }))).status).toBe(401);
    }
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

  it.each(["NEXT_PUBLIC_SIGN_IN", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "SIGN_IN_SECRET", "DATABASE_URL"])("switches off cleanly without %s", async (name) => {
    vi.stubEnv(name, "");
    expect((await google.POST(ask("POST", "/api/auth/google", { body: {} }))).status).toBe(503);
    expect((await progress.GET(ask("GET", "/api/progress?since=0", { token: "tok-ava" }))).status).toBe(503);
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
    expect(await db.count("learners")).toBe(2);
  });

  it("hides the details when the database fails", async () => {
    database.run = async () => { throw new Error("password authentication failed at ep-secret-host"); };
    const res = await save("tok-ava", { events: [answer("a1")] });
    expect(res.status).toBe(503);
    expect(await res.text()).toBe("");
  });

  it("answers 503, not signed out, when the database can't be reached", async () => {
    database.connect = async () => { throw new Error("password authentication failed at ep-secret-host"); };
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
    expect(named(res, SIGNED_IN)[0]).toMatch(/session_token=; Max-Age=0/);
    expect((await db.pg.query("select name from learners")).rows).toEqual([{ name: "Ben" }]);
    expect((await db.pg.query("select id from progress_events")).rows).toEqual([{ id: "b1" }]);
  });

  it("can't be done with a sign-in that has ended", async () => {
    await signOut.POST(ask("POST", "/api/auth/sign-out", { token: "tok-ava" }));
    expect((await account.DELETE(ask("DELETE", "/api/account", { token: "tok-ava" }))).status).toBe(401);
    expect(await db.count("learners")).toBe(2);
  });

  it("signs out every other device at once", async () => {
    const { cookie } = await signIn(AVA);
    await account.DELETE(ask("DELETE", "/api/account", { token: "tok-ava" }));
    const late = await progress.POST(ask("POST", "/api/progress", { cookie, "x-account": ava.id, body: { since: 0, events: [answer("late")] } }));
    expect(late.status).toBe(401);
    expect(await db.count("progress_events")).toBe(0);
    expect((await db.pg.query("select user_id from sign_ins")).rows).toEqual([{ user_id: ben.id }]);
  });

  it("starts empty if the person signs up again", async () => {
    await save("tok-ava", { events: [answer("a1")] });
    await account.DELETE(ask("DELETE", "/api/account", { token: "tok-ava" }));
    const { cookie } = await signIn(AVA);
    const { user } = await (await session.GET(ask("GET", "/api/auth/session", { cookie }))).json();
    expect(user.id).not.toBe(ava.id);
    expect((await (await progress.GET(ask("GET", "/api/progress?since=0", { cookie, "x-account": user.id }))).json()).total).toBe(0);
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

  const weekly = (path = "/api/clean-up", headers) => cleanUp.GET(ask("GET", path, headers));

  it("does its weekly cleaning at most once a day, however often strangers open it", async () => {
    // Vercel's network keeps a 200 answer that says so, and answers from there without waking the database.
    const res = await weekly();
    expect([res.status, res.headers.get("cache-control"), res.headers.getSetCookie()]).toEqual([200, "public, max-age=0, s-maxage=86400", []]);
    database.run = vi.fn();
    // These would get past that kept answer.
    for (const request of [weekly("/api/clean-up?1"), weekly(undefined, { authorization: "x" }), weekly(undefined, { range: "bytes=0-1" })]) {
      expect((await request).status).toBe(400);
    }
    expect(database.run).not.toHaveBeenCalled();
  });

  it("still runs on its timer if the owner ever gives Vercel a CRON_SECRET, which it then sends along", async () => {
    vi.stubEnv("CRON_SECRET", "timer-secret");
    expect((await weekly(undefined, { authorization: "Bearer timer-secret" })).status).toBe(200);
    expect((await weekly(undefined, { authorization: "Bearer guess" })).status).toBe(400);
    vi.stubEnv("CRON_SECRET", "");
    expect((await weekly(undefined, { authorization: "Bearer " })).status).toBe(400);
    expect((await weekly(undefined, { authorization: "Bearer undefined" })).status).toBe(400);
  });

  it("also clears sign-ins that ran out, on the same timer", async () => {
    await db.pg.query("update sign_ins set expires_at = now() - interval '1 day' where user_id = $1", [ava.id]);
    expect((await weekly()).status).toBe(200);
    expect((await db.pg.query("select user_id from sign_ins")).rows).toEqual([{ user_id: ben.id }]);
    expect(await db.count("learners")).toBe(2);
  });

  it("clears reports older than 12 months on a weekly timer, as the Privacy Policy promises", async () => {
    await db.pg.query("insert into reports (kind, reason, about, page, sent_at) values ('bug', 'old', 'x', '/', now() - interval '400 days'), ('bug', 'new', 'x', '/', now())");
    expect((await weekly()).status).toBe(200);
    expect((await db.pg.query("select reason from reports")).rows).toEqual([{ reason: "new" }]);
    database.run = async () => { throw new Error("offline"); };
    const failed = await weekly();
    expect([failed.status, failed.headers.get("cache-control")]).toEqual([503, "no-store"]); // fails loudly, so a problem shows up in Vercel
    const { crons } = JSON.parse(readFileSync("vercel.json", "utf8"));
    const cleanUps = crons.filter((c) => c.path === "/api/clean-up");
    expect(cleanUps).toEqual([{ path: "/api/clean-up", schedule: expect.stringMatching(/^\d{1,2} \d{1,2} \* \* [0-6]$/) }]);
  });
});
