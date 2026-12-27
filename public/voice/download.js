// Gets the speech model from our own site in pieces, checks each piece, and keeps it in this browser. Runs in worker.js.
// Every piece must match its SHA-256 from src/lib/voice/model.mjs, so a changed or damaged file can never be loaded.
// A stopped download carries on where it left off, because finished pieces stay.

export const PIECE = 16 * 1024 * 1024;
const LOCAL = "/voice/local/"; // where the library thinks the model is. Nothing is ever fetched from there.

/** @param {{ piece?: number }} model @param {{ size: number, pieces: string[] }} file */
export const piecesOf = ({ piece = PIECE }, file) => file.pieces.map((sha256, i) => ({ sha256, i, from: i * piece, to: Math.min((i + 1) * piece, file.size) - 1 }));

const keyOf = (model, file, i) => `${LOCAL}${model.repo}/${model.revision}/${file.path}?piece=${i}`;
const allPieces = (model) => model.files.flatMap((file) => piecesOf(model, file).map((piece) => ({ ...piece, file })));

async function sha256(buffer) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", buffer));
  return btoa(String.fromCharCode(...digest));
}

async function fetchPiece(model, { file, i }, fetch) {
  try {
    const response = await fetch(`${model.host}/${file.path}.${i}`, { credentials: "omit", cache: "no-store" }); // we keep it ourselves
    if (response.status !== 200) throw new Error(`status ${response.status}`);
    return await response.arrayBuffer();
  } catch (cause) {
    throw new Error("network", { cause });
  }
}

const memory = new Map(); // pieces this browser would not store, as in some private windows. Gone when the tab closes.

async function openBox(model, caches) {
  const box = await caches.open(model.box).catch(() => null);
  return {
    match: async (key) => (memory.has(key) ? new Response(memory.get(key)) : box?.match(key)),
    put: (key, buffer) => (box ? box.put(key, new Response(buffer)) : Promise.reject()).catch(() => void memory.set(key, new Blob([buffer]))),
  };
}

/**
 * Downloads whatever is still missing.
 * @throws an Error whose message is "network" or "checksum"
 */
export async function download(model, { fetch = globalThis.fetch, caches = globalThis.caches, onProgress } = {}) {
  const box = await openBox(model, caches);
  const total = model.files.reduce((sum, file) => sum + file.size, 0);
  let done = 0;
  for (const piece of allPieces(model)) {
    const key = keyOf(model, piece.file, piece.i);
    const size = piece.to - piece.from + 1;
    if (!(await box.match(key))) {
      const buffer = await fetchPiece(model, piece, fetch);
      if (buffer.byteLength !== size || (await sha256(buffer)) !== piece.sha256) throw new Error("checksum");
      await box.put(key, buffer);
    }
    done += size;
    onProgress?.(done, total);
  }
}

/** Stands in for `fetch` inside the library: it can read our checked files and nothing else, near or far. */
export const modelFetch =
  (model, { caches = globalThis.caches } = {}) =>
  async (url) => {
    const file = model.files.find(({ path }) => String(url) === `${LOCAL}${model.repo}/${path}`);
    if (!file) return new Response(null, { status: 404 });
    const box = await openBox(model, caches);
    const blobs = [];
    for (const { i } of piecesOf(model, file)) blobs.push(await (await box.match(keyOf(model, file, i))).blob());
    return new Response(new Blob(blobs), { headers: { "content-length": String(file.size) } });
  };
