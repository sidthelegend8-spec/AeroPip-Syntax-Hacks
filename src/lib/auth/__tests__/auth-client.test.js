import { describe, expect, it, vi } from "vitest";
import { ACCOUNT_KEY, AUTH_INITIAL, accountFromUser, createAuthClient } from "../auth-client";
import { NEXT_KEY, safeNextPath } from "../redirect";
import { memoryStorage as browserStorage } from "@/lib/progress/stores/local-store";

const user = { id: "u-1", name: "Ava Lin", email: "ava@example.com", image: "https://example.com/a.png" };

function memoryStorage(entries = {}) {
  const m = new Map(Object.entries(entries));
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
}
const signedInBefore = () => memoryStorage({ [ACCOUNT_KEY]: JSON.stringify(accountFromUser(user)) });

/** `answers` maps "METHOD /path" to { status, body }. Anything else is a lost connection. */
function make(answers = {}, { storage = memoryStorage(), session = memoryStorage(), enabled = true } = {}) {
  const api = vi.fn(async (method, path) => answers[`${method} ${path}`] ?? { status: 0, body: null });
  const openPage = vi.fn();
  return { client: createAuthClient({ enabled, api, storage, session, openPage }), api, openPage, storage, session };
}

describe("safeNextPath", () => {
  it("only allows same-site paths", () => {
    expect(safeNextPath("/practice")).toBe("/practice");
    expect(safeNextPath("/learn/flight-fundamentals/lift-and-drag")).toBe("/learn/flight-fundamentals/lift-and-drag");
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "/\n/evil.example", "/auth/callback", null]) {
      expect(safeNextPath(bad), JSON.stringify(bad)).toBe("/learn");
    }
  });
});

describe("accountFromUser", () => {
  it("keeps what the screens need", () => {
    expect(accountFromUser(user)).toEqual({ id: "u-1", email: "ava@example.com", name: "Ava Lin", firstName: "Ava", avatarUrl: "https://example.com/a.png" });
    expect(accountFromUser(null)).toBeNull();
  });
  it("falls back to the email name", () => {
    expect(accountFromUser({ id: "x", name: "", email: "sam@example.com", image: null })).toMatchObject({ name: "sam", firstName: "sam", avatarUrl: null });
  });
});

describe("opening the site", () => {
  it("starts in the same loading state as the server", () => {
    expect(make().client.getState()).toBe(AUTH_INITIAL);
  });

  it("treats a guest as signed out at once, without a request", async () => {
    const { client, api } = make();
    await client.start();
    expect(client.getState()).toMatchObject({ status: "signed-out", available: true, user: null });
    expect(api).not.toHaveBeenCalled();
  });

  it("hides sign-in while it is switched off, and keeps the account for later", async () => {
    const { client, api, storage } = make({}, { enabled: false, storage: signedInBefore() });
    await client.start();
    expect(client.getState()).toMatchObject({ status: "signed-out", available: false });
    expect(api).not.toHaveBeenCalled();
    expect(storage.getItem(ACCOUNT_KEY)).not.toBeNull();
  });

  it("shows the account at once and checks it in the background", async () => {
    const { client } = make({ "GET /api/auth/session": { status: 200, body: { user: { ...user, name: "Ava L" } } } }, { storage: signedInBefore() });
    const started = client.start();
    expect(client.getState()).toMatchObject({ status: "signed-in", user: { name: "Ava Lin" } });
    await started;
    expect(client.getState().user.name).toBe("Ava L");
  });

  it.each([["offline", undefined], ["with our server down", { status: 503, body: null }]])("stays signed in %s", async (_, answer) => {
    const { client } = make(answer ? { "GET /api/auth/session": answer } : {}, { storage: signedInBefore() });
    await client.start();
    expect(client.getState().status).toBe("signed-in");
  });

  it("signs out when the sign-in has ended", async () => {
    const { client, storage } = make({ "GET /api/auth/session": { status: 200, body: { user: null } } }, { storage: signedInBefore() });
    await client.start();
    expect(client.getState()).toMatchObject({ status: "signed-out", user: null });
    expect(storage.getItem(ACCOUNT_KEY)).toBeNull();
  });

  it("asks the server when the browser blocks storage", async () => {
    const { client } = make({ "GET /api/auth/session": { status: 200, body: { user } } }, { storage: null });
    await client.start();
    expect(client.getState().status).toBe("signed-in");
  });

  it("ignores a damaged saved account", async () => {
    const { client } = make({}, { storage: memoryStorage({ [ACCOUNT_KEY]: "{oops" }) });
    await client.start();
    expect(client.getState().status).toBe("signed-out");
  });
});

// Public pages show who is signed in without opening anyone's progress, so nothing else there removes a saved copy.
describe("someone's progress on a shared computer", () => {
  const COPY = "contrail.progress.v1:user:u-1", SYNC = "contrail.sync.v1:user:u-1", GUEST = "contrail.progress.v1";
  const shared = (sync = {}) => {
    const storage = browserStorage();
    storage.setItem(ACCOUNT_KEY, JSON.stringify(accountFromUser(user)));
    storage.setItem(COPY, "Ava's answers");
    storage.setItem(`${COPY}.backup-1`, "Ava's answers");
    storage.setItem(SYNC, JSON.stringify({ last: 4, count: 4, events: [], profileAt: null, drafts: {}, ...sync }));
    storage.setItem(GUEST, "a guest's answers");
    return storage;
  };
  const left = (storage) => [COPY, `${COPY}.backup-1`, SYNC, GUEST].filter((key) => storage.getItem(key) !== null);
  const ended = { "GET /api/auth/session": { status: 200, body: { user: null } } };

  it("is removed when their sign-in turns out to have ended", async () => {
    const storage = shared();
    storage.removeItem(`${COPY}.backup-1`);
    await make(ended, { storage }).client.start();
    expect(left(storage)).toEqual([GUEST]);
  });

  it("is removed when someone else signs in", async () => {
    const storage = shared();
    storage.removeItem(`${COPY}.backup-1`);
    const { client } = make({ "GET /api/auth/session": { status: 200, body: { user: { ...user, id: "u-2" } } } }, { storage });
    await client.completeSignIn("https://pilotpip.test/auth/callback");
    expect(left(storage)).toEqual([GUEST]);
  });

  it.each([
    ["their sign-in still works", { "GET /api/auth/session": { status: 200, body: { user } } }, {}],
    ["nobody could check", {}, {}],
    ["an answer hasn't reached their account", ended, { events: ["e-1"] }],
    ["a setting hasn't reached their account", ended, { profileAt: "2026-12-24T12:00:00.000Z" }],
    ["a half-finished lesson hasn't reached their account", ended, { drafts: { lift: "2026-12-24T12:00:00.000Z" } }],
  ])("stays while %s", async (_, answers, sync) => {
    const storage = shared(sync);
    storage.removeItem(`${COPY}.backup-1`);
    await make(answers, { storage }).client.start();
    expect(left(storage)).toEqual([COPY, SYNC, GUEST]);
  });

  // What a browser that damaged its own data leaves behind. Something in it may never have reached the account.
  it.each([
    ["cut short", '{"last":4,"count":4,"eve'],
    ["the wrong shape", '{"events":null}'],
    ["not an object", "null"],
    ["missing", null],
  ])("stays when the note of what was sent is %s, and the last person is still forgotten", async (_, note) => {
    const storage = shared();
    if (note) storage.setItem(SYNC, note);
    else storage.removeItem(SYNC);
    storage.removeItem(`${COPY}.backup-1`);
    const { client } = make(ended, { storage });
    await client.start();
    expect(storage.getItem(COPY)).toBe("Ava's answers");
    expect(client.getState().status).toBe("signed-out");
    expect(storage.getItem(ACCOUNT_KEY)).toBeNull();
  });

  it("stays when there is a backup of a damaged copy, which the page promised to keep", async () => {
    const storage = shared();
    await make(ended, { storage }).client.start();
    expect(left(storage)).toHaveLength(4);
  });
});

describe("signing in", () => {
  it("opens Google and remembers where to return", async () => {
    const { client, openPage, session } = make({ "POST /api/auth/google": { status: 200, body: { url: "https://accounts.google.com/x" } } });
    await client.start();
    await client.signInWithGoogle({ next: "/practice" });
    expect(openPage).toHaveBeenCalledWith("https://accounts.google.com/x");
    expect(session.getItem(NEXT_KEY)).toBe("/practice");
    expect(client.getState().busy).toBe(true);
    client.pageShown(); // back from Google with the Back button
    expect(client.getState().busy).toBe(false);
  });

  it.each([
    ["no connection", undefined, /connection/],
    ["too many at once", { status: 429, body: null }, /minute/],
    ["a problem on our side", { status: 503, body: null }, /right now/],
    ["an unsafe address", { status: 200, body: { url: "javascript:alert(1)" } }, /right now/],
  ])("explains %s", async (_, answer, message) => {
    const { client, openPage } = make(answer ? { "POST /api/auth/google": answer } : {});
    await client.start();
    await client.signInWithGoogle();
    expect(client.getState()).toMatchObject({ busy: false, error: expect.stringMatching(message) });
    expect(openPage).not.toHaveBeenCalled();
  });

  it("finishes sign-in and returns the saved destination", async () => {
    const session = memoryStorage({ [NEXT_KEY]: "/lessons" });
    const { client, api, storage } = make({ "GET /api/auth/session": { status: 200, body: { user } } }, { session });
    expect(await client.completeSignIn("https://pilotpip.test/auth/callback")).toEqual({ ok: true, next: "/lessons" });
    expect(api).toHaveBeenCalledWith("GET", "/api/auth/session");
    expect(client.getState()).toMatchObject({ status: "signed-in", user: { email: "ava@example.com" } });
    expect(JSON.parse(storage.getItem(ACCOUNT_KEY)).id).toBe("u-1");
    expect(session.getItem(NEXT_KEY)).toBeNull();
  });

  it("explains a cancelled or failed sign-in", async () => {
    const at = (query, answer) => make(answer ? { "GET /api/auth/session": answer } : {}).client.completeSignIn(`https://pilotpip.test/auth/callback${query}`);
    expect(await at("?error=cancelled")).toEqual({ ok: false, error: "Sign-in was cancelled." });
    expect((await at("?error=failed")).error).toMatch(/didn't complete/);
    expect((await at("?error=Call this number", { status: 200, body: { user } })).error).toMatch(/didn't complete/);
    expect((await at("", { status: 200, body: { user: null } })).error).toMatch(/blocks cookies/);
    expect((await at("", { status: 503, body: null })).error).toMatch(/right now/);
    expect((await at("")).error).toMatch(/connection/);
    const off = make({}, { enabled: false }).client;
    expect((await off.completeSignIn("https://pilotpip.test/auth/callback")).error).toMatch(/isn't available/);
  });
});

describe("signing out and deleting the account", () => {
  const started = async (answers) => {
    const made = make({ "GET /api/auth/session": { status: 200, body: { user } }, ...answers }, { storage: signedInBefore() });
    await made.client.start();
    return made;
  };

  it("signs out", async () => {
    const { client, storage } = await started({ "POST /api/auth/sign-out": { status: 204, body: null } });
    expect(await client.signOut()).toBe(true);
    expect(client.getState()).toMatchObject({ status: "signed-out", user: null, busy: false });
    expect(storage.getItem(ACCOUNT_KEY)).toBeNull();
  });

  it("doesn't claim to be signed out when it couldn't reach the server", async () => {
    const { client } = await started({});
    expect(await client.signOut()).toBe(false);
    expect(client.getState()).toMatchObject({ status: "signed-in", busy: false, error: expect.stringMatching(/connection/) });
  });

  it("deletes the account, clearing this device before anything else reacts", async () => {
    const { client, api } = await started({ "DELETE /api/account": { status: 204, body: null } });
    const clear = vi.fn(() => expect(client.getState().status).toBe("signed-in"));
    expect(await client.deleteAccount(clear)).toBe(true);
    expect(clear).toHaveBeenCalledOnce();
    expect(client.getState().status).toBe("signed-out");
    expect(api).toHaveBeenLastCalledWith("DELETE", "/api/account", undefined, "u-1"); // only the account on screen
  });

  it.each([[0, /connection/], [503, /right now/], [401, /sign in again/i]])("explains why an account wasn't deleted (%i)", async (status, message) => {
    const { client } = await started({ "DELETE /api/account": { status, body: null } });
    const clear = vi.fn();
    expect(await client.deleteAccount(clear)).toBe(false);
    expect(clear).not.toHaveBeenCalled();
    expect(client.getState().error).toMatch(message);
  });

  it("follows another tab", async () => {
    const { client, storage } = await started({});
    storage.removeItem(ACCOUNT_KEY);
    client.otherTabChanged();
    expect(client.getState().status).toBe("signed-out");
    storage.setItem(ACCOUNT_KEY, JSON.stringify(accountFromUser({ ...user, id: "u-2" })));
    client.otherTabChanged();
    expect(client.getState()).toMatchObject({ status: "signed-in", user: { id: "u-2" } });
  });

  const someoneElse = (storage) => storage.setItem(ACCOUNT_KEY, JSON.stringify(accountFromUser({ ...user, id: "u-2" })));

  it("catches up when the Back button brings back an old page", async () => {
    const { client, storage } = await started({});
    someoneElse(storage);
    client.pageShown();
    expect(client.getState()).toMatchObject({ status: "signed-in", user: { id: "u-2" }, busy: false });
  });

  it.each([
    ["full", () => ({ ...memoryStorage(), setItem: () => { throw new Error("full"); } })],
    ["blocked", () => null],
  ])("stays signed in after the Back button when browser storage is %s", async (_, storage) => {
    const { client } = make({ "GET /api/auth/session": { status: 200, body: { user } } }, { storage: storage() });
    await client.start();
    await client.completeSignIn("https://pilotpip.test/auth/callback");
    expect(client.getState().status).toBe("signed-in");
    client.pageShown();
    expect(client.getState()).toMatchObject({ status: "signed-in", user: { id: "u-1" } });
  });

  it("shows who is signed in now when an old page may not delete the account", async () => {
    const { client, storage } = await started({ "DELETE /api/account": { status: 401, body: null } });
    someoneElse(storage);
    expect(await client.deleteAccount(vi.fn())).toBe(false);
    expect(client.getState()).toMatchObject({ status: "signed-in", user: { id: "u-2" }, busy: false, error: expect.stringMatching(/wasn't deleted/) });
  });

  it("shows whoever signed in since, instead of signing them out, when an old page is refused", async () => {
    const { client, storage } = await started({});
    someoneElse(storage);
    client.sessionEnded("u-1");
    expect(client.getState()).toMatchObject({ status: "signed-in", user: { id: "u-2" } });
    client.sessionEnded("u-2");
    expect(client.getState()).toMatchObject({ status: "signed-out", user: null, ended: true });
    expect(storage.getItem(ACCOUNT_KEY)).toBeNull();
  });

  it("knows a sign-in that ran out from one the learner ended, until the next sign-in", async () => {
    const { client } = await started({ "POST /api/auth/sign-out": { status: 204, body: null } });
    expect(client.getState().ended).toBe(false);
    await client.signOut();
    expect(client.getState()).toMatchObject({ status: "signed-out", ended: false });

    const again = await started({});
    again.client.sessionEnded("u-1");
    expect(again.client.getState().ended).toBe(true);
    someoneElse(again.storage);
    again.client.otherTabChanged();
    expect(again.client.getState()).toMatchObject({ status: "signed-in", ended: false });
  });

  // On public pages the header follows the new person, but the last person's progress stays open until a learning page.
  it("keeps the new person signed in when only the last person's leftover progress is refused", async () => {
    const { client, storage } = await started({});
    someoneElse(storage);
    client.otherTabChanged();
    client.sessionEnded("u-1");
    expect(client.getState()).toMatchObject({ status: "signed-in", user: { id: "u-2" } });
    expect(JSON.parse(storage.getItem(ACCOUNT_KEY)).id).toBe("u-2");
  });
});
