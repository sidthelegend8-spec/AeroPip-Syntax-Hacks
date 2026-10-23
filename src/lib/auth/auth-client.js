import { NEXT_KEY, safeNextPath } from "./redirect";

// Google sign-in state for one browser tab, shared by every component through useSyncExternalStore.
// The Supabase client and the auth-settings request are injected so this can be tested without a network.

export const AUTH_INITIAL = Object.freeze({
  status: "loading", // "loading" | "signed-in" | "signed-out"
  user: null,
  configured: false,
  googleEnabled: false,
  busy: false,
  error: null,
});

export function userFromSession(session) {
  const u = session?.user;
  if (!u) return null;
  const meta = u.user_metadata ?? {};
  const name = meta.full_name || meta.name || (u.email ? u.email.split("@")[0] : "Learner");
  return {
    id: u.id,
    email: u.email ?? null,
    name,
    firstName: meta.given_name || name.split(" ")[0],
    avatarUrl: meta.avatar_url || meta.picture || null,
  };
}

/**
 * @param {{
 *   loadSupabase: () => Promise<any | null>,
 *   fetchSettings: () => Promise<any>,
 *   storage?: Storage | null,
 *   origin?: () => string,
 * }} deps
 */
export function createAuthClient({ loadSupabase, fetchSettings, storage = null, origin = () => window.location.origin }) {
  let state = AUTH_INITIAL;
  let supabase = null;
  let started = null;
  const listeners = new Set();
  const set = (patch) => {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  };
  const fromSession = (session) => ({ status: session ? "signed-in" : "signed-out", user: userFromSession(session) });

  async function start() {
    supabase = await loadSupabase();
    if (!supabase) {
      set({ status: "signed-out", configured: false });
      return;
    }
    // Keep state in step with sign-in, sign-out and token changes, including from other tabs.
    supabase.auth.onAuthStateChange((_event, session) => set(fromSession(session)));
    const [{ data }, settings] = await Promise.all([supabase.auth.getSession(), fetchSettings().catch(() => null)]);
    set({ ...fromSession(data.session), configured: true, googleEnabled: Boolean(settings?.external?.google) });
  }

  return {
    getState: () => state,
    getServerState: () => AUTH_INITIAL,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    /** Read the session once per tab. Later calls return the same promise. */
    start() {
      started ??= start().catch(() => set({ status: "signed-out", configured: false }));
      return started;
    },

    /** Leaves the page for Google. `next` is where to land afterwards. */
    async signInWithGoogle({ next } = {}) {
      if (!supabase) return;
      set({ busy: true, error: null });
      try {
        storage?.setItem(NEXT_KEY, safeNextPath(next));
      } catch {
        // Without sessionStorage the learner lands on the dashboard instead.
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${origin()}/auth/callback`, queryParams: { prompt: "select_account" } },
      });
      if (error) set({ busy: false, error: "Google sign-in could not start. Please try again." });
    },

    /** Finishes the redirect from Google. Returns where to go next, or an error message. */
    async completeSignIn(href) {
      await this.start();
      const url = new URL(href);
      const fail = (message) => {
        set({ busy: false, error: message });
        return { ok: false, error: message };
      };
      if (!supabase) return fail("Sign-in isn't available right now.");
      const oauthError = url.searchParams.get("error_description") || url.searchParams.get("error");
      if (oauthError) return fail(oauthError === "access_denied" ? "Sign-in was cancelled." : "Google sign-in didn't complete. Please try again.");
      const code = url.searchParams.get("code");
      if (!code) return fail("This sign-in link is missing its code. Please try signing in again.");
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) return fail("That sign-in link has expired or was already used. Please try again.");
      let next = null;
      try {
        next = storage?.getItem(NEXT_KEY);
        storage?.removeItem(NEXT_KEY);
      } catch {
        next = null;
      }
      set({ ...fromSession(data.session), busy: false, error: null });
      return { ok: true, next: safeNextPath(next) };
    },

    /** Signs out on this device only. Other devices stay signed in. */
    async signOut() {
      if (!supabase) return;
      set({ busy: true });
      await supabase.auth.signOut({ scope: "local" });
      set({ status: "signed-out", user: null, busy: false });
    },

    clearError() {
      set({ error: null });
    },
  };
}
