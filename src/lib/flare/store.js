// The chat, kept in this browser's IndexedDB. There is one at a time, and it belongs to whoever is learning here now:
// when someone signs in or out, the chat before it is deleted. It is never sent anywhere.

const DATABASE = "pilotpip-flare";
const TABLE = "chat";
const KEY = "now";
const FORMAT = 1;

function withTable(browser, mode, work) {
  return new Promise((resolve, reject) => {
    const opening = browser.indexedDB.open(DATABASE, 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore(TABLE);
    opening.onerror = () => reject(opening.error);
    opening.onblocked = () => reject(new Error("blocked"));
    opening.onsuccess = () => {
      const database = opening.result;
      const transaction = database.transaction(TABLE, mode);
      const request = work(transaction.objectStore(TABLE));
      const close = (finish) => () => {
        database.close();
        finish();
      };
      transaction.oncomplete = close(() => resolve(request.result));
      transaction.onabort = close(() => reject(transaction.error));
    };
  });
}

/** Reads and writes the one record. */
export const browserBox = (browser = globalThis) => ({
  get: () => withTable(browser, "readonly", (table) => table.get(KEY)),
  put: (record) => withTable(browser, "readwrite", (table) => table.put(record, KEY)),
  delete: () => withTable(browser, "readwrite", (table) => table.delete(KEY)),
});

/** Private windows can refuse storage. Then the chat lasts until the tab is closed. */
const quietly = (promise) => promise.catch(() => undefined);

/** Is this a message we could have saved? A damaged one would break the panel, and links may only lead to our own pages. */
const ours = (href) => href === undefined || /^\/(?!\/)/.test(href);
const sound = (message) =>
  typeof message?.text === "string" &&
  (message.links ?? []).every?.(({ href }) => ours(href)) === true &&
  (message.sources ?? []).every?.(({ href, sections }) => ours(href) && Array.isArray(sections)) === true;

export function createChats(box = browserBox()) {
  return {
    /** This learner's saved messages. Somebody else's, and damaged ones, are deleted instead. */
    async open(learner) {
      const saved = await quietly(box.get());
      if (!saved) return [];
      if (saved.format === FORMAT && saved.learner === learner && Array.isArray(saved.messages) && saved.messages.every(sound)) return saved.messages;
      await quietly(box.delete());
      return [];
    },
    save: (learner, messages) => quietly(box.put({ format: FORMAT, learner, messages })),
    remove: () => quietly(box.delete()),
  };
}
