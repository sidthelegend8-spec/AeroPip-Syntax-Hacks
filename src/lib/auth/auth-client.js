import { clearOtherCopies } from "@/lib/progress/stores/copies";
import { NEXT_KEY, safeNextPath } from "./redirect";

// Google sign-in state for one browser tab, shared by every component through useSyncExternalStore.
// The sign-in itself is an HttpOnly cookie this code can't read. What is kept here is only who the account belongs to,
// so signed-in learners see their progress at once and offline, and guests cost no request at all.

export const ACCOUNT_KEY = "contrail.account.v1";

export const AUTH_INITIAL = Object.freeze({
  status: "loading", // "loading" | "signed-in" | "signed-out"
  user: null,
  available: false, // sign-in is switched on
  ended: false, // the last sign-in ran out by itself
  busy: false,
  error: null,
});

const SESSION = "/api/auth/session";
const PROBLEMS = {
  0: "Check your connection and try again.",
  401: "Your sign-in has ended. Please sign in again first.",
  429: "Too many people are signing in. Please try again in a minute.",
};
const problem = (what, status) => `${what} ${PROBLEMS[status] ?? "It isn't working right now. Please try again later."}`;

/** The account as the screens use it. */
export function accountFromUser(user) {
  if (!user) return null;
  const name = user.name || user.email?.split("@")[0] || "Learner";
  return { id: user.id, email: user.email ?? null, name, firstName: name.split(" ")[0], avatarUrl: user.image ?? null };
}

/**
 * @param {{
 *   enabled: boolean,
 *   api: (method: string, path: string, body?: object, account?: string) => Promise<{ status: number, body: any }>,
 *   storage: Storage | null, session: Storage | null,
 *   openPage: (url: string) => void,
 * }} deps `storage` remembers the account on this device, `session` where to return after Google. Null if blocked.
 */
export function createAuthClient({ enabled, api, storage, session, openPage }) {
  let state = AUTH_INITIAL;
  let started = null;
  let noted = Boolean(storage); // the browser's note of who is signed in is up to date
  const listeners = new Set();
  const set = (patch) => {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  };

  function savedAccount() {
    try {
      const account = JSON.parse(storage.getItem(ACCOUNT_KEY));
      return typeof account?.id === "string" && typeof account.name === "string" ? account : null;
    } catch {
      return null;
    }
  }

  const show = (account, ended = false) => set({ status: account ? "signed-in" : "signed-out", user: account, ended });
  /** Our server said who is signed in. Nobody else's progress stays on this device: it may be a shared computer. */
  function remember(account, ended) {
    try {
      if (account) storage?.setItem(ACCOUNT_KEY, JSON.stringify(account));
      else storage?.removeItem(ACCOUNT_KEY);
      noted = Boolean(storage);
    } catch {
      noted = false; // Storage is full. The learner is signed in until this tab closes.
    }
    try {
      if (storage) clearOtherCopies(storage, account?.id ?? null);
    } catch {
      // Storage is blocked. Whose progress is on this device can't be read either.
    }
    show(account, ended);
  }

  async function start() {
    if (!enabled) return show(null);
    set({ available: true });
    const saved = savedAccount();
    if (saved || storage) show(saved);
    if (!saved && storage) return;
    const { status, body } = await api("GET", SESSION);
    // No answer (offline, or our server is down) is no reason to sign anyone out.
    if (status === 200 && (state.user?.id ?? null) === (saved?.id ?? null)) remember(accountFromUser(body.user));
    else if (state.status === "loading") show(null);
  }

  /** Runs one request that keeps the buttons busy. Resolves to true if it worked. */
  async function change(method, path, what, onDone) {
    set({ busy: true, error: null });
    const { status } = await api(method, path, undefined, state.user?.id);
    if (status !== 204) {
      set({ busy: false, error: problem(what, status) });
      if (status === 401) sessionEnded(state.user?.id);
      return false;
    }
    onDone?.();
    set({ busy: false });
    remember(null);
    return true;
  }

  /** Someone signed in or out elsewhere in this browser. Resolves to true if this page showed the wrong person. */
  function catchUp() {
    const saved = savedAccount();
    if (!saved && !noted) return false; // a missing note says nothing if it couldn't be written
    const wrong = enabled && (saved?.id ?? null) !== (state.user?.id ?? null);
    if (wrong) show(saved);
    return wrong;
  }

  /** The server refused `account`: its sign-in has ended, or someone else has signed in since. They stay signed in. */
  function sessionEnded(account) {
    if (!catchUp() && state.user?.id === account) remember(null, true);
  }

  return {
    getState: () => state,
    getServerState: () => AUTH_INITIAL,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    /** Finds out who is signed in, once per tab. Later calls return the same promise. */
    start() {
      started ??= start();
      return started;
    },

    /** Leaves the page for Google. `next` is where to land afterwards. */
    async signInWithGoogle({ next } = {}) {
      if (!enabled) return;
      set({ busy: true, error: null });
      try {
        session?.setItem(NEXT_KEY, safeNextPath(next));
      } catch {
        // Without sessionStorage the learner lands on the dashboard instead.
      }
      const { status, body } = await api("POST", "/api/auth/google", {});
      if (status === 200 && URL.canParse(body?.url) && new URL(body.url).protocol === "https:") openPage(body.url);
      else set({ busy: false, error: problem("Google sign-in could not start.", status) });
    },

    /** Our server has already checked with Google. This finds out who it is. Resolves to where to go next, or an error. */
    async completeSignIn(href) {
      const fail = (error) => {
        set({ busy: false, error });
        return { ok: false, error };
      };
      if (!enabled) return fail("Sign-in isn't available right now.");
      const { searchParams } = new URL(href);
      const refused = searchParams.get("error");
      if (refused) return fail(refused === "cancelled" ? "Sign-in was cancelled." : "Google sign-in didn't complete. Please try again.");
      const { status, body } = await api("GET", SESSION);
      if (status !== 200) return fail(problem("Sign-in didn't finish.", status));
      if (!body.user) return fail("You're not signed in yet. If your browser blocks cookies, allow them for PilotPip and try again.");
      let next = null;
      try {
        next = session?.getItem(NEXT_KEY);
        session?.removeItem(NEXT_KEY);
      } catch {
        next = null;
      }
      set({ busy: false, error: null, available: true });
      remember(accountFromUser(body.user));
      return { ok: true, next: safeNextPath(next) };
    },

    /** Signs out on this device only. Other devices stay signed in. */
    signOut: () => change("POST", "/api/auth/sign-out", "You're still signed in."),

    /** Deletes the account for good. `clearDevice` runs once it is gone, before the screens change. */
    deleteAccount: (clearDevice) => change("DELETE", "/api/account", "Your account wasn't deleted.", clearDevice),

    sessionEnded,

    /** Another tab signed in or out. */
    otherTabChanged: catchUp,

    /** The page came back from the browser's memory, for example after Back from Google. It may be out of date. */
    pageShown() {
      if (state.busy) set({ busy: false });
      catchUp();
    },

    clearError: () => set({ error: null }),
  };
}
