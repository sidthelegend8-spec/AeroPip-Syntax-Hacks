import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";
import { reply } from "./http";

// Google sign-in through Neon. Our routes make only the requests below, each built here from scratch, so nothing a
// browser adds to its request reaches Neon. The sign-in token stays in HttpOnly cookies that page scripts can't read.

const COOKIE_PREFIX = "__Secure-neon-auth.";
const SIGNED_IN = `${COOKIE_PREFIX}session_token`;
const RETURNING = `${COOKIE_PREFIX}session_challenge`;
const CHECKED = `${COOKIE_PREFIX}local.session_data`;

/** Set NEXT_PUBLIC_SIGN_IN to "on" to offer sign-in. Anything else hides it and loses no data. */
const isOn = () =>
  process.env.NEXT_PUBLIC_SIGN_IN === "on" &&
  Boolean(process.env.NEON_AUTH_BASE_URL && process.env.NEON_AUTH_COOKIE_SECRET && process.env.DATABASE_URL);

let handler = null;

async function askNeon(request, method, path, { query = "", body } = {}) {
  // Made on first use, because it throws without its secret and builds don't have one.
  handler ??= createNeonAuth({
    baseUrl: process.env.NEON_AUTH_BASE_URL,
    cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET },
    logLevel: "error",
  }).handler();
  const { origin } = new URL(request.url);
  const headers = { origin, cookie: request.headers.get("cookie") ?? "", "user-agent": request.headers.get("user-agent") ?? "" };
  if (body) headers["content-type"] = "application/json";
  const res = await handler[method](
    new Request(`${origin}/api/auth/${path}${query}`, { method, headers, body: body && JSON.stringify(body) }),
    { params: Promise.resolve({ path: path.split("/") }) },
  );
  if (!res.ok) throw Object.assign(new Error(`Neon sign-in: ${path} returned ${res.status}`), { status: res.status });
  return { data: await res.json(), cookies: res.headers.getSetCookie() };
}

const cleared = (name) => `${name}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
const hasCookie = (request, name) => (request.headers.get("cookie") ?? "").includes(`${name}=`);

/** What our pages may know about the account. The sign-in token is not part of it. */
function publicUser(user) {
  if (!user?.id) return null;
  const image = URL.canParse(user.image) && new URL(user.image).protocol === "https:" ? user.image : null;
  return { id: user.id, name: user.name ?? "", email: user.email ?? null, image };
}

/** The Google page to send the learner to, and the cookie that ties the way back to this browser. */
export async function startGoogle(request) {
  const back = `${new URL(request.url).origin}/auth/callback`;
  const { data, cookies } = await askNeon(request, "POST", "sign-in/social", {
    body: { provider: "google", callbackURL: back, errorCallbackURL: back, disableRedirect: true },
  });
  return { url: data.url, cookies };
}

/** Finishes sign-in. `verifier` is the one-time code Neon adds to the callback address. */
export async function finishGoogle(request, verifier) {
  if (!hasCookie(request, RETURNING)) return { user: null, cookies: [] };
  const query = `?neon_auth_session_verifier=${encodeURIComponent(verifier)}`;
  const { data, cookies } = await askNeon(request, "GET", "get-session", { query });
  // Whoever was signed in here before is forgotten first. Otherwise, if Neon can't confirm the new person a second time,
  // the server would go on trusting the old checked cookie for up to five minutes.
  return { user: publicUser(data?.user), cookies: [cleared(CHECKED), ...cookies] };
}

/**
 * Who is signed in, from the checked cookie. Guests never reach Neon. Neon's answer is trusted for five minutes;
 * `fresh` asks again now.
 */
export async function readSession(request, { fresh = false } = {}) {
  if (!hasCookie(request, SIGNED_IN)) return { user: null, cookies: [] };
  const { data, cookies } = await askNeon(request, "GET", "get-session", { query: fresh ? "?disableCookieCache=true" : "" });
  return { user: publicUser(data?.user), cookies };
}

/** Ends the sign-in at Neon if it can be reached. Resolves to cookies that sign this browser out either way. */
export async function endSession(request) {
  if (hasCookie(request, SIGNED_IN)) {
    await askNeon(request, "POST", "sign-out", { body: {} }).catch((error) => console.error(error.message));
  }
  return [SIGNED_IN, CHECKED, RETURNING].map(cleared);
}

/**
 * Who is signed in, but only if it is the account the page is showing. A page left open on a shared computer may still
 * show the last person after someone else signed in. The page's word is only ever compared, never used as the account.
 */
export async function readShownSession(request, options) {
  const { user, cookies } = await readSession(request, options);
  return { user: user?.id === request.headers.get("x-account") ? user : null, cookies };
}

/** Runs one of the sign-in routes: 503 while sign-in is off or Neon can't be reached, and no details either way. */
export async function whenOn(work) {
  if (!isOn()) return reply(503);
  try {
    return await work();
  } catch (error) {
    // The account was deleted, perhaps on another device, while this browser still had its cookie.
    if (error.code === "no-account") return reply(401);
    console.error(error.message);
    return reply(error.status === 429 ? 429 : 503);
  }
}

/** Runs `work(userId)` for whoever is signed in, or answers 401. The account always comes from the checked cookie. */
export function forLearner(request, work) {
  return whenOn(async () => {
    const { user, cookies } = await readShownSession(request);
    if (!user) return reply(401);
    const body = await work(user.id);
    return reply(body ? 200 : 204, body ?? null, cookies);
  });
}
