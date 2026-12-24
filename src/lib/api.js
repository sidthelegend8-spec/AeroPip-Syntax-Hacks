// Calls to our own server (src/app/api). It never throws: status 0 means there was no answer.

const MAX_WAIT = 15_000;
const KEEPALIVE_LIMIT = 60_000; // bytes; browsers refuse to keep a larger request going

/**
 * `account` is the ID of the account the page is showing. The server refuses the request (401) if someone else has
 * signed in on this browser since.
 * @returns {Promise<{ status: number, body: any }>} `body` is set only when the status is 200
 */
export async function api(method, path, body, account) {
  const text = body === undefined ? undefined : JSON.stringify(body);
  try {
    const res = await fetch(path, {
      method,
      body: text,
      headers: { ...(text !== undefined && { "content-type": "application/json" }), ...(account && { "x-account": account }) },
      cache: "no-store",
      // Lets the browser finish sending after the page is closed.
      keepalive: method !== "GET" && new Blob([text ?? ""]).size < KEEPALIVE_LIMIT,
      signal: AbortSignal.timeout(MAX_WAIT),
    });
    return { status: res.status, body: res.status === 200 ? await res.json() : null };
  } catch {
    return { status: 0, body: null };
  }
}
