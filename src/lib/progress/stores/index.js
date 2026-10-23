import { browserStorageAvailable, createLocalStore, createMemoryStore } from "./local-store";

/** Persistence is configured by environment: Supabase when its public env vars are set, otherwise this browser. */
export function cloudConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && publishableKey ? { url, publishableKey } : null;
}

/** Open the store for this tab. The progress client calls this once and shares the result. */
export async function openStore({ timeZone }) {
  const cloud = cloudConfig();
  if (cloud) {
    const { createSupabaseStore } = await import("./supabase-store");
    return createSupabaseStore({ ...cloud, timeZone });
  }
  if (browserStorageAvailable()) return createLocalStore({ storage: window.localStorage, timeZone });
  return createMemoryStore({ timeZone });
}

export const PERSISTENCE_COPY = {
  local: "Progress is saved in this browser on this device. Clearing site data or switching devices starts fresh.",
  memory: "Your browser is blocking storage, so progress will be lost when you close this tab.",
  cloud: "Progress is saved to your guest profile in the cloud.",
};
