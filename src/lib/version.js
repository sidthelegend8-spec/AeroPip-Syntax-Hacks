// Notices when a newer PilotPip was published while this tab was open. It asks when the tab is looked at again,
// at most every 15 minutes, for a tiny file that never changes between releases.

const EVERY = 15 * 60_000;

/** Calls `onNew` once when the server runs a different version from this page. Returns a function that stops watching. */
export function watchVersion(onNew, { mine = process.env.NEXT_PUBLIC_VERSION, page = document, ask = askServer, now = Date.now } = {}) {
  if (!mine) return () => {};
  let last = now();
  let done = false;
  const check = async () => {
    if (done || page.visibilityState !== "visible" || now() - last < EVERY) return;
    last = now();
    const current = await ask();
    if (done || !current || current === mine) return;
    stop();
    onNew();
  };
  const stop = () => {
    done = true;
    page.removeEventListener("visibilitychange", check);
  };
  page.addEventListener("visibilitychange", check);
  return stop;
}

async function askServer() {
  try {
    const res = await fetch("/api/version", { cache: "no-store" });
    return res.ok ? (await res.json()).version : null;
  } catch {
    return null;
  }
}
