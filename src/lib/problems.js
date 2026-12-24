// What to say when something breaks, and the short code that ties a report to the crash.

/** FNV-1a, as six capital hex digits. Not a secret, only a short name for one crash. */
function shortCode(text) {
  let hash = 0x811c9dc5;
  for (const char of text) hash = Math.imul(hash ^ char.codePointAt(0), 0x01000193) >>> 0;
  return hash.toString(16).padStart(8, "0").slice(-6).toUpperCase();
}

export const ERROR_CODE = /^[0-9A-Z]{4,16}$/;

/** The server's own digest when there is one (it finds the entry in the server log), otherwise a code for this crash. */
export function errorCode(error) {
  const digest = typeof error?.digest === "string" ? error.digest.toUpperCase() : "";
  if (ERROR_CODE.test(digest)) return digest;
  const where = typeof error?.stack === "string" ? error.stack.split("\n").slice(0, 3).join() : "";
  return shortCode(`${error?.name}:${error?.message ?? error}:${where}`);
}

/** A page file that is gone usually means a newer PilotPip was published while this tab was open. */
export function isOldVersion(error) {
  return error?.name === "ChunkLoadError" || /loading (css )?chunk|dynamically imported module/i.test(error?.message ?? "");
}

export const SAVE_PROBLEMS = {
  "storage-full": { text: "Your browser storage is full, so new progress can't be saved.", action: "Download my progress" },
  default: { text: "Your last answer didn't save.", action: "Try again" },
};
