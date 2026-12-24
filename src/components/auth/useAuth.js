"use client";

import { useEffect, useSyncExternalStore } from "react";
import { api } from "@/lib/api";
import { ACCOUNT_KEY, createAuthClient } from "@/lib/auth/auth-client";

/** The browser's storage, or null on the server and where the browser blocks it. */
function browserStorage(name) {
  try {
    return typeof window === "undefined" ? null : window[name];
  } catch {
    return null;
  }
}

// One auth client per tab, read by every component through useSyncExternalStore.
export const authClient = createAuthClient({
  enabled: process.env.NEXT_PUBLIC_SIGN_IN === "on",
  api,
  storage: browserStorage("localStorage"),
  session: browserStorage("sessionStorage"),
  openPage: (url) => window.location.assign(url),
});

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => (e.key === ACCOUNT_KEY || e.key === null) && authClient.otherTabChanged());
  window.addEventListener("pageshow", (e) => e.persisted && authClient.pageShown());
}

export function useAuth() {
  const state = useSyncExternalStore(authClient.subscribe, authClient.getState, authClient.getServerState);
  useEffect(() => {
    authClient.start();
  }, []);
  return {
    ...state,
    /** True when a "Sign in with Google" button would work. */
    canSignIn: state.status === "signed-out" && state.available,
    signInWithGoogle: authClient.signInWithGoogle,
    signOut: authClient.signOut,
    deleteAccount: authClient.deleteAccount,
    clearError: authClient.clearError,
  };
}
