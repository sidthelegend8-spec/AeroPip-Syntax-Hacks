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

function freshDoc(timeZone) {
  return { version: 1, profile: newProfile({ timeZone }), events: [], drafts: {} };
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

export function createLocalStore({ storage, timeZone }) {
  let doc = null;

  function write(next) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(next));
      doc = next;
    } catch (err) {
      if (err?.name === "QuotaExceededError") throw new StoreError("storage-full", "Browser storage is full.");
      throw new StoreError("write-failed", err?.message || "Could not save progress.");
    }
  }

  function read() {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw == null) {
      const next = freshDoc(timeZone);
      write(next);
      return snapshot(next);
    }
    const parsed = parseDoc(raw);
    if (!parsed) {
      try {
        storage.setItem(`${STORAGE_KEY}.backup-${Date.now()}`, raw);
      } catch {
        // If the backup cannot be written we still recover, but the raw data is lost.
      }
      const next = freshDoc(timeZone);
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
      const next = freshDoc(timeZone);
      write(next);
      return snapshot(next);
    },
    exportData() {
      return { exportedAt: new Date().toISOString(), storage: "browser", ...current() };
    },
    subscribe(onChange) {
      if (typeof window === "undefined") return () => {};
      const handler = (e) => {
        if (e.key === STORAGE_KEY) onChange();
      };
      window.addEventListener("storage", handler);
      return () => window.removeEventListener("storage", handler);
    },
  };
}

/** Used when the browser blocks localStorage. Nothing survives closing the tab. */
export function createMemoryStore({ timeZone }) {
  const map = new Map();
  const storage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
  };
  return { ...createLocalStore({ storage, timeZone }), mode: "memory", subscribe: () => () => {} };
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
