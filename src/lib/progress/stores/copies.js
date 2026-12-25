// Where progress is kept in this browser, and how the copy of an account's progress is removed. Every page loads this
// small file with the sign-in code. The stores themselves load only where progress is shown.

export const STORAGE_KEY = "contrail.progress.v1";
const SYNC_KEY = "contrail.sync.v1";
const ACCOUNT_COPY = /^contrail\.(?:progress|sync)\.v1:(user:[^.]+)/;

/** Storage key for a learner. Guests use the original key, so existing guest progress keeps working. */
export const storageKeyFor = (namespace) => (namespace ? `${STORAGE_KEY}:${namespace}` : STORAGE_KEY);
export const syncKeyFor = (namespace) => `${SYNC_KEY}:${namespace}`;

// `last` and `count` are how far this browser has read the account's events (null: never). The rest is unsent.
export const NEVER_SYNCED = { last: null, count: 0, events: [], profileAt: null, drafts: {} };
export const isWaiting = (sync) => sync.events.length > 0 || sync.profileAt !== null || Object.keys(sync.drafts).length > 0;

/** The note of what was sent, or null if it is damaged. */
function noteOf(storage, namespace) {
  const saved = storage.getItem(syncKeyFor(namespace));
  if (saved === null) return NEVER_SYNCED;
  try {
    const note = { ...NEVER_SYNCED, ...JSON.parse(saved) };
    return saved.startsWith("{") && Array.isArray(note.events) && note.drafts && typeof note.drafts === "object" ? note : null;
  } catch {
    return null;
  }
}
export const readSync = (storage, namespace) => noteOf(storage, namespace) ?? NEVER_SYNCED;

const keysIn = (storage) => Array.from({ length: storage.length }, (_, i) => storage.key(i));
const backupsOf = (storage, namespace) => keysIn(storage).filter((key) => key?.startsWith(`${storageKeyFor(namespace)}.backup-`));

/**
 * Removes an account's copy from this device ("cleared"), unless something in it hasn't reached the account yet, or
 * that can't be told ("kept": it is sent at the next sign-in here).
 */
export function clearCopy(storage, namespace) {
  const note = noteOf(storage, namespace);
  if (!note || isWaiting(note)) return "kept";
  for (const key of [storageKeyFor(namespace), syncKeyFor(namespace), ...backupsOf(storage, namespace)]) storage.removeItem(key);
  return "cleared";
}

/**
 * Clears the copies of everyone but `accountId`, who is signed in now (null: nobody). Guest progress is not touched.
 * Nobody asked for this, so it also leaves a copy that has no note, or has a backup the page promised to keep.
 */
export function clearOtherCopies(storage, accountId) {
  const people = new Set(keysIn(storage).map((key) => key?.match(ACCOUNT_COPY)?.[1]));
  people.delete(undefined);
  people.delete(`user:${accountId}`);
  for (const namespace of people) {
    if (storage.getItem(syncKeyFor(namespace)) !== null && backupsOf(storage, namespace).length === 0) clearCopy(storage, namespace);
  }
}
