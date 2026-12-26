import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

// Shared by every route in src/app/api.

/** An answer that is never cached. `cookies` are ready-made Set-Cookie values. */
export function reply(status, body = null, cookies = []) {
  const headers = new Headers({ "cache-control": "no-store" });
  for (const cookie of cookies) headers.append("set-cookie", cookie);
  return body === null ? new Response(null, { status, headers }) : Response.json(body, { status, headers });
}

/** Sends the browser to another page. `url` must be one of our own, never something from the request. */
export function redirect(url, cookies = []) {
  const res = reply(303, null, cookies);
  res.headers.set("location", url);
  return res;
}

/** Browsers always say which site a POST or DELETE comes from. Only our own pages may change anything. */
export function isOurPage(request) {
  const origin = request.headers.get("origin");
  return URL.canParse(origin) && new URL(origin).host === request.headers.get("host");
}

/** Vercel's timer proves who it is with CRON_SECRET. Without one set, nobody is the timer. */
export function isTimer(request) {
  if (!process.env.CRON_SECRET) return false;
  const hash = (text) => createHash("sha256").update(text).digest(); // same length, so the comparison takes the same time
  return timingSafeEqual(hash(request.headers.get("authorization") ?? ""), hash(`Bearer ${process.env.CRON_SECRET}`));
}

// Postgres can't store these two in JSON, so one stray character would block everything sent with it.
const storable = (_key, value) => (typeof value === "string" ? value.replaceAll("\0", "").toWellFormed() : value);

/** Reads a JSON body of at most `max` characters. Resolves to { body }, or { refused: status }. */
export async function readJson(request, max) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return { refused: 415 };
  if (Number(request.headers.get("content-length")) > max) return { refused: 413 };
  const text = await request.text();
  if (text.length > max) return { refused: 413 };
  try {
    return { body: JSON.parse(text, storable) };
  } catch {
    return { refused: 400 };
  }
}
