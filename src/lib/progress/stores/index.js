import { api } from "@/lib/api";
import { createCloudStore } from "./cloud-store";
import { browserStorageAvailable, createLocalStore, createMemoryStore, memoryStorage } from "./local-store";

/**
 * Open the store for one learner. `namespace` is null for the guest, whose progress stays in this browser, or
 * "user:<id>" for a signed-in learner, whose progress is saved to their account.
 */
export async function openStore({ timeZone, namespace = null, onSignedOut }) {
  const storage = browserStorageAvailable() ? window.localStorage : null;
  if (namespace) return createCloudStore({ storage: storage ?? memoryStorage(), timeZone, namespace, api, onSignedOut });
  return storage ? createLocalStore({ storage, timeZone }) : createMemoryStore({ timeZone });
}

export const PERSISTENCE_COPY = {
  local: "Progress is saved in this browser on this device. Clearing site data or switching devices starts fresh.",
  memory: "Your browser is blocking storage, so progress will be lost when you close this tab.",
  account: "Progress is saved to your account. Sign in with the same Google account on any device to pick it up there.",
};
