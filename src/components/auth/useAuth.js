"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createAuthClient } from "@/lib/auth/auth-client";
import { fetchAuthSettings, getSupabase } from "@/lib/auth/supabase-browser";

function sessionStore() {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

// One auth client per tab, read by every component through useSyncExternalStore.
export const authClient = createAuthClient({
  loadSupabase: getSupabase,
  fetchSettings: fetchAuthSettings,
  storage: typeof window === "undefined" ? null : sessionStore(),
});

export function useAuth() {
  const state = useSyncExternalStore(authClient.subscribe, authClient.getState, authClient.getServerState);
  useEffect(() => {
    authClient.start();
  }, []);
  return {
    ...state,
    /** True when a "Sign in with Google" button would work. */
    canSignIn: state.status === "signed-out" && state.configured && state.googleEnabled,
    signInWithGoogle: (opts) => authClient.signInWithGoogle(opts),
    signOut: () => authClient.signOut(),
    clearError: () => authClient.clearError(),
  };
}
