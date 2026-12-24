import { z } from "zod";
import { draftSchema, eventSchema, newProfile, profileSchema } from "../events";
import { StoreError } from "./store-error";

// Browser persistence. Progress lives in this browser's localStorage on this device only,
// and the UI says so.

export const STORAGE_KEY = "contrail.progress.v1";

const docSchema = z.object({
  version: z.literal(1),
  profile: profileSchema,
  events: z.array(z.unknown()),
  drafts: z.record(z.string(), z.unknown()).default({}),
});

export function freshProfile(timeZone, learnerId) {
  const profile = newProfile({ timeZone });
  return learnerId ? { ...profile, learnerId } : profile;
}

function freshDoc(timeZone, learnerId) {
  return { version: 1, profile: freshProfile(timeZone, learnerId), events: [], drafts: {} };
}

/** Storage key for a learner. Guests use the original key, so existing guest progress keeps working. */
export function storageKeyFor(namespace) {
  return namespace ? `${STORAGE_KEY}:${namespace}` : STORAGE_KEY;
}

function parseDoc(raw) {
  let json;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  const parsed = docSchema.safeParse(json);
  if (!parsed.success) return null;
  const events = [];
  let dropped = 0;
  for (const e of parsed.data.events) {
    const result = eventSchema.safeParse(e);
    if (result.success) events.push(result.data);
    else dropped += 1;
  }
  const drafts = {};
  for (const [lessonId, d] of Object.entries(parsed.data.drafts)) {
    const result = draftSchema.safeParse(d);
    if (result.success) drafts[lessonId] = result.data;
  }
  return { doc: { version: 1, profile: parsed.data.profile, events, drafts }, dropped };
}

function snapshot(doc, extra = {}) {
  return { profile: doc.profile, events: [...doc.events], drafts: { ...doc.drafts }, ...extra };
}

/** `namespace` separates learners on one device: null for the guest, "user:<id>" for an account. */
export function createLocalStore({ storage, timeZone, namespace = null }) {
  const key = storageKeyFor(namespace);
  const fresh = () => freshDoc(timeZone, namespace);
  let doc = null;

  function write(next) {
    try {
      storage.setItem(key, JSON.stringify(next));
      doc = next;
    } catch (err) {
      if (err?.name === "QuotaExceededError") throw new StoreError("storage-full", "Browser storage is full.");
      throw new StoreError("write-failed", err?.message || "Could not save progress.");
    }
  }

  function read() {
    const raw = storage.getItem(key);
    if (raw == null) {
      const next = fresh();
      write(next);
      return snapshot(next);
    }
    const parsed = parseDoc(raw);
    if (!parsed) {
      try {
        storage.setItem(`${key}.backup-${Date.now()}`, raw);
      } catch {
        // If the backup cannot be written we still recover, but the raw data is lost.
      }
      const next = fresh();
      write(next);
      return snapshot(next, { recovered: true });
    }
    doc = parsed.doc;
    return snapshot(doc, parsed.dropped ? { droppedEvents: parsed.dropped } : {});
  }

  const current = () => doc ?? (read(), doc);

  return {
    mode: "local",
    async load() {
      return read();
    },
    /** The latest saved copy, including changes made in another tab. */
    refresh: read,
    /** Saves a whole copy that has already been checked. */
    write: ({ profile, events, drafts }) => write({ version: 1, profile, events, drafts }),
    async appendEvents(events) {
      const valid = events.map((e) => eventSchema.parse(e));
      const base = current();
      write({ ...base, events: [...base.events, ...valid] });
    },
    async saveProfile(profile) {
      const valid = profileSchema.parse(profile);
      write({ ...current(), profile: valid });
    },
    async saveDraft(lessonId, draft) {
      const base = current();
      const drafts = { ...base.drafts };
      if (draft) drafts[lessonId] = draftSchema.parse(draft);
      else delete drafts[lessonId];
      write({ ...base, drafts });
    },
    async reset() {
      const next = fresh();
      write(next);
      return snapshot(next);
    },
    /** Replace everything at once (used when guest progress moves into an account). */
    async replaceAll({ profile, events, drafts }) {
      write({
        version: 1,
        profile: profileSchema.parse(profile),
        events: events.map((e) => eventSchema.parse(e)),
        drafts: Object.fromEntries(Object.entries(drafts).map(([id, d]) => [id, draftSchema.parse(d)])),
      });
    },
    exportData() {
      return { exportedAt: new Date().toISOString(), storage: "browser", ...current() };
    },
    subscribe(onChange) {
      if (typeof window === "undefined") return () => {};
      const handler = (e) => {
        if (e.key === key) onChange();
      };
      window.addEventListener("storage", handler);
      return () => window.removeEventListener("storage", handler);
    },
  };
}

/** Stands in for localStorage when the browser blocks it. Nothing survives closing the tab. */
export function memoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
    key: (i) => [...map.keys()][i] ?? null,
    get length() {
      return map.size;
    },
  };
}

export function createMemoryStore({ timeZone, namespace = null }) {
  return { ...createLocalStore({ storage: memoryStorage(), timeZone, namespace }), mode: "memory", subscribe: () => () => {} };
}

export function browserStorageAvailable() {
  try {
    const probe = "contrail.probe";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}
