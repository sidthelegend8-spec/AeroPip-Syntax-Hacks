import { describe, expect, it, vi } from "vitest";
import { AUTH_INITIAL, createAuthClient, userFromSession } from "../auth-client";
import { NEXT_KEY, safeNextPath } from "../redirect";

const session = {
  user: {
    id: "u-1",
    email: "ava@example.com",
    user_metadata: { full_name: "Ava Lin", given_name: "Ava", avatar_url: "https://example.com/a.png" },
  },
};

function fakeSupabase({ initial = null, exchangeError = null } = {}) {
  let listener = null;
  const sb = {
    auth: {
      onAuthStateChange: vi.fn((cb) => {
        listener = cb;
        return { data: { subscription: { unsubscribe() {} } } };
      }),
      getSession: vi.fn(async () => ({ data: { session: initial } })),
      signInWithOAuth: vi.fn(async () => ({ error: null })),
      exchangeCodeForSession: vi.fn(async () => (exchangeError ? { data: {}, error: exchangeError } : { data: { session }, error: null })),
      signOut: vi.fn(async () => {
        listener?.("SIGNED_OUT", null);
        return { error: null };
      }),
    },
    emit: (event, s) => listener?.(event, s),
  };
  return sb;
}

function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
}

const make = (sb, { google = true, storage = memoryStorage() } = {}) =>
  createAuthClient({
    loadSupabase: async () => sb,
    fetchSettings: async () => ({ external: { google } }),
    storage,
    origin: () => "https://contrail.test",
  });

describe("safeNextPath", () => {
  it("only allows same-site paths", () => {
    expect(safeNextPath("/practice")).toBe("/practice");
    expect(safeNextPath("/learn/flight-fundamentals/lift-and-drag")).toBe("/learn/flight-fundamentals/lift-and-drag");
    expect(safeNextPath("https://evil.example")).toBe("/learn");
    expect(safeNextPath("//evil.example")).toBe("/learn");
    expect(safeNextPath("/\\evil.example")).toBe("/learn");
    expect(safeNextPath("/auth/callback")).toBe("/learn");
    expect(safeNextPath(null)).toBe("/learn");
  });
});

describe("userFromSession", () => {
  it("maps Google profile fields", () => {
    expect(userFromSession(session)).toEqual({
      id: "u-1",
      email: "ava@example.com",
      name: "Ava Lin",
      firstName: "Ava",
      avatarUrl: "https://example.com/a.png",
    });
    expect(userFromSession(null)).toBeNull();
  });

  it("falls back to the email name", () => {
    expect(userFromSession({ user: { id: "x", email: "sam@example.com", user_metadata: {} } })).toMatchObject({ name: "sam", firstName: "sam" });
  });
});

describe("auth client", () => {
  it("starts in the same loading state as the server", () => {
    const client = make(fakeSupabase());
    expect(client.getState()).toBe(AUTH_INITIAL);
  });

  it("reports signed out, and whether Google is enabled", async () => {
    const client = make(fakeSupabase());
    await client.start();
    expect(client.getState()).toMatchObject({ status: "signed-out", configured: true, googleEnabled: true, user: null });
    const disabled = make(fakeSupabase(), { google: false });
    await disabled.start();
    expect(disabled.getState().googleEnabled).toBe(false);
  });

  it("is signed out and unconfigured when Supabase isn't set up", async () => {
    const client = createAuthClient({ loadSupabase: async () => null, fetchSettings: async () => ({}) });
    await client.start();
    expect(client.getState()).toMatchObject({ status: "signed-out", configured: false, googleEnabled: false });
  });

  it("restores an existing session", async () => {
    const client = make(fakeSupabase({ initial: session }));
    await client.start();
    expect(client.getState()).toMatchObject({ status: "signed-in", user: { id: "u-1", firstName: "Ava" } });
  });

  it("starts Google sign-in with the callback URL and remembers where to return", async () => {
    const sb = fakeSupabase();
    const storage = memoryStorage();
    const client = make(sb, { storage });
    await client.start();
    await client.signInWithGoogle({ next: "/practice" });
    expect(sb.auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: { redirectTo: "https://contrail.test/auth/callback", queryParams: { prompt: "select_account" } },
    });
    expect(storage.getItem(NEXT_KEY)).toBe("/practice");
  });

  it("completes sign-in from the callback and returns the saved destination", async () => {
    const storage = memoryStorage();
    storage.setItem(NEXT_KEY, "/lessons");
    const client = make(fakeSupabase(), { storage });
    const result = await client.completeSignIn("https://contrail.test/auth/callback?code=abc");
    expect(result).toEqual({ ok: true, next: "/lessons" });
    expect(client.getState()).toMatchObject({ status: "signed-in", user: { email: "ava@example.com" } });
    expect(storage.getItem(NEXT_KEY)).toBeNull();
  });

  it("explains a cancelled or failed sign-in", async () => {
    const client = make(fakeSupabase());
    expect(await client.completeSignIn("https://contrail.test/auth/callback?error=access_denied")).toEqual({ ok: false, error: "Sign-in was cancelled." });
    expect((await client.completeSignIn("https://contrail.test/auth/callback")).ok).toBe(false);
    const expired = make(fakeSupabase({ exchangeError: { message: "invalid" } }));
    expect((await expired.completeSignIn("https://contrail.test/auth/callback?code=old")).error).toMatch(/expired/);
  });

  it("signs out on this device only", async () => {
    const sb = fakeSupabase({ initial: session });
    const client = make(sb);
    await client.start();
    await client.signOut();
    expect(sb.auth.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(client.getState()).toMatchObject({ status: "signed-out", user: null, busy: false });
  });

  it("follows auth changes from other tabs", async () => {
    const sb = fakeSupabase();
    const client = make(sb);
    await client.start();
    sb.emit("SIGNED_IN", session);
    expect(client.getState().status).toBe("signed-in");
  });
});
