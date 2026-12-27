// Gets Flare's model from Hugging Face in pieces, checks each piece, and keeps it in this browser. Runs in worker.js.
// Every piece must match a SHA-256 from src/lib/flare/model.js, so a changed or damaged file can never be loaded.
// A stopped download carries on where it left off, because finished pieces stay.

export const PIECE = 16 * 1024 * 1024;
const BOX = "flare-model";
const LOCAL = "/flare/model/"; // where the library thinks the model is. Nothing is ever fetched from there.

/** @param {{ piece?: number }} model @param {{ size: number, pieces: string[] }} file */
export const piecesOf = ({ piece = PIECE }, file) => file.pieces.map((sha256, i) => ({ sha256, i, from: i * piece, to: Math.min((i + 1) * piece, file.size) - 1 }));

const keyOf = (model, file, i) => `${LOCAL}${model.repo}/${model.revision}/${file.path}?piece=${i}`;
const allPieces = (model) => model.files.flatMap((file) => piecesOf(model, file).map((piece) => ({ ...piece, file })));

async function sha256(buffer) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", buffer));
  return btoa(String.fromCharCode(...digest));
}

async function fetchPiece(model, { file, from, to }, { fetch, signal }) {
  let buffer;
  try {
    const response = await fetch(`${model.host}/${model.repo}/resolve/${model.revision}/${file.path}`, {
      headers: { Range: `bytes=${from}-${to}` },
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store", // we keep it ourselves
      signal,
    });
    if (response.status !== 206) throw new Error(`status ${response.status}`);
    buffer = await response.arrayBuffer();
  } catch (cause) {
    throw new Error(signal?.aborted ? "stopped" : "network", { cause });
  }
  return buffer;
}

/**
 * Downloads whatever is still missing.
 * @throws an Error whose message is "network", "checksum", "space" or "stopped"
 */
export async function download(model, { fetch = globalThis.fetch, caches = globalThis.caches, signal, onProgress } = {}) {
  const box = await caches.open(BOX);
  const total = model.files.reduce((sum, file) => sum + file.size, 0);
  let done = 0;
  for (const piece of allPieces(model)) {
    const key = keyOf(model, piece.file, piece.i);
    const size = piece.to - piece.from + 1;
    if (!(await box.match(key))) {
      if (signal?.aborted) throw new Error("stopped");
      const buffer = await fetchPiece(model, piece, { fetch, signal });
      if (buffer.byteLength !== size || (await sha256(buffer)) !== piece.sha256) throw new Error("checksum");
      try {
        await box.put(key, new Response(buffer));
      } catch (cause) {
        throw new Error("space", { cause });
      }
    }
    done += size;
    onProgress?.(done, total);
  }
}

/** Is the whole model on this device? */
export async function stored(model, { caches = globalThis.caches } = {}) {
  if (!(await caches.has(BOX))) return false; // opening it would make an empty one
  const box = await caches.open(BOX);
  const found = await Promise.all(allPieces(model).map(({ file, i }) => box.match(keyOf(model, file, i))));
  return found.every(Boolean);
}

export const remove = ({ caches = globalThis.caches } = {}) => caches.delete(BOX);

/** Stands in for `fetch` inside the library: it can read our checked files and nothing else, near or far. */
export const modelFetch =
  (model, { caches = globalThis.caches } = {}) =>
  async (url) => {
    const file = model.files.find(({ path }) => String(url) === `${LOCAL}${model.repo}/${path}`);
    if (!file) return new Response(null, { status: 404 });
    const box = await caches.open(BOX);
    const blobs = [];
    for (const { i } of piecesOf(model, file)) blobs.push(await (await box.match(keyOf(model, file, i))).blob());
    return new Response(new Blob(blobs), { headers: { "content-length": String(file.size) } });
  };
