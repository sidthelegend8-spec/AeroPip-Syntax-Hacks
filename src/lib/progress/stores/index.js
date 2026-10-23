import { browserStorageAvailable, createLocalStore, createMemoryStore } from "./local-store";

/**
 * Where progress is saved. The browser is the default. Supabase saving is opt-in with
 * NEXT_PUBLIC_PROGRESS_STORE=supabase, separate from the Supabase settings used for Google sign-in.
 */
export function cloudConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const enabled = process.env.NEXT_PUBLIC_PROGRESS_STORE === "supabase";
  return enabled && url && publishableKey ? { url, publishableKey } : null;
}

/** Open the store for one learner: `namespace` is null for the guest or "user:<id>" for an account. */
export async function openStore({ timeZone, namespace = null }) {
  const cloud = cloudConfig();
  if (cloud) {
    const { createSupabaseStore } = await import("./supabase-store");
    return createSupabaseStore({ ...cloud, timeZone });
  }
  if (browserStorageAvailable()) return createLocalStore({ storage: window.localStorage, timeZone, namespace });
  return createMemoryStore({ timeZone, namespace });
}

export const PERSISTENCE_COPY = {
  local: "Progress is saved in this browser on this device. Clearing site data or switching devices starts fresh.",
  memory: "Your browser is blocking storage, so progress will be lost when you close this tab.",
  cloud: "Progress is saved to your profile in the cloud.",
  account: "Your progress is saved in this browser under your Google account. Sign in with the same account here to pick it up again.",
};
