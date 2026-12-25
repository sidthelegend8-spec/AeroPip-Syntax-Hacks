import "server-only";
import { betterAuth } from "better-auth";
import { accountsPool } from "./db";
import { reply } from "./http";

// Google sign-in, run by our own server with Better Auth. The browser can reach only the functions below, and nothing
// it adds to its request is passed on. The sign-in stays in an HttpOnly cookie that page scripts can't read, and it is
// checked in our database every time, so signing out or deleting an account counts everywhere at once. If the database
// can't be reached, signing out still removes the cookie from this browser, and the sign-in runs out a week after its last use.

const RETURN = "/api/auth/callback/google"; // Google knows this address. Change it there first.
const LANDING = "/auth/callback"; // the page that finishes sign-in on the learner's side

/** Set NEXT_PUBLIC_SIGN_IN to "on" to offer sign-in. Anything else hides it and loses no data. */
const NEEDED = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "SIGN_IN_SECRET", "DATABASE_URL"];
const isOn = () => process.env.NEXT_PUBLIC_SIGN_IN === "on" && NEEDED.every((name) => process.env[name]);

/** Better Auth's names for columns, matched to ours: createdAt is created_at. */
const columns = (...names) => Object.fromEntries(names.map((name) => [name, name.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)]));
/** Drops what we don't keep before a new row is saved. The tables have no columns for it either. */
const leavingOut = (...names) => ({
  create: { before: async (row) => ({ data: { ...row, ...Object.fromEntries(names.map((name) => [name, undefined])) } }) },
});

const madeFor = new Map();

/** Better Auth for one address of this site. Made on first use, because builds don't have the secrets. */
function authFor(origin) {
  if (!madeFor.has(origin)) {
    madeFor.set(
      origin,
      betterAuth({
        baseURL: origin,
        basePath: "/api/auth",
        secret: process.env.SIGN_IN_SECRET,
        database: accountsPool(),
        socialProviders: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            prompt: "select_account", // school computers are shared, so always ask which account
          },
        },
        user: {
          modelName: "learners",
          fields: columns("emailVerified", "createdAt", "updatedAt"),
          validateUserInfo: ({ user }) => (user.emailVerified === true ? undefined : { error: "email_not_verified" }),
        },
        account: {
          modelName: "google_accounts",
          fields: columns("userId", "providerId", "accountId", "createdAt", "updatedAt"),
          storeStateStrategy: "cookie", // ties the way back to this browser, and starting a sign-in saves nothing
          storeAccountCookie: false,
          updateAccountOnSignIn: false, // it would only refresh Google's tokens, which we don't keep
          // A school may give an old email address to a new student. They must not get the last student's account.
          accountLinking: { enabled: false },
        },
        session: { modelName: "sign_ins", fields: columns("userId", "expiresAt", "createdAt", "updatedAt") },
        databaseHooks: {
          account: leavingOut("accessToken", "refreshToken", "idToken", "accessTokenExpiresAt", "refreshTokenExpiresAt", "scope", "password"),
          session: leavingOut("ipAddress", "userAgent"),
        },
        advanced: {
          cookiePrefix: "pilotpip",
          useSecureCookies: true,
          database: { generateId: "uuid", validateSchema: false },
          ipAddress: { disableIpTracking: true },
        },
        rateLimit: { enabled: false }, // it counts per server and by IP address, so it would do nothing here
        telemetry: { enabled: false },
        onAPIError: { errorURL: `${origin}${LANDING}` },
        logger: { level: "error", log: (_level, message, ...details) => console.error(["Sign-in:", message, ...details.map((d) => d?.message ?? (typeof d?.error === "string" ? d.error : null))].filter(Boolean).join(" ")) },
      }),
    );
  }
  return madeFor.get(origin);
}

const originOf = (request) => new URL(request.url).origin;
/** All that Better Auth is told about the visitor's request. */
const cookiesOf = (request) => new Headers({ cookie: request.headers.get("cookie") ?? "" });

/** What our pages may know about the account. The sign-in token is not part of it. */
function publicUser(user) {
  if (!user?.id) return null;
  const image = URL.canParse(user.image) && new URL(user.image).protocol === "https:" ? user.image : null;
  return { id: user.id, name: user.name ?? "", email: user.email ?? null, image };
}

/** The Google page to send the learner to, and the cookie that ties the way back to this browser. */
export async function startGoogle(request) {
  const origin = originOf(request);
  // The live site has more than one address, and Google sends people back only to the main one.
  const main = process.env.NEXT_PUBLIC_SITE_URL && new URL(process.env.NEXT_PUBLIC_SITE_URL).origin;
  if (main && main !== origin) return { url: `${main}/settings`, cookies: [] };
  const landing = `${origin}${LANDING}`;
  const { response, headers } = await authFor(origin).api.signInSocial({
    body: { provider: "google", callbackURL: landing, errorCallbackURL: landing, disableRedirect: true },
    headers: cookiesOf(request),
    returnHeaders: true,
  });
  return { url: response.url, cookies: headers.getSetCookie() };
}

/**
 * Finishes sign-in when Google sends the learner back: checks that this browser started it, asks Google who it is, and
 * signs them in. Always answers with our own page, whatever went wrong.
 */
export async function finishGoogle(request) {
  const origin = originOf(request);
  const landing = (problem) => `${origin}${LANDING}${problem ? `?error=${problem}` : ""}`;
  if (!isOn()) return { url: landing("failed"), cookies: [] };
  const given = new URL(request.url).searchParams;
  const passedOn = new URLSearchParams(["state", "code", "error"].filter((name) => given.has(name)).map((name) => [name, given.get(name)]));
  try {
    const res = await authFor(origin).handler(new Request(`${origin}${RETURN}?${passedOn}`, { headers: cookiesOf(request) }));
    const problem = res.headers.get("location") === landing() ? null : given.get("error") === "access_denied" ? "cancelled" : "failed";
    return { url: landing(problem), cookies: res.headers.getSetCookie() };
  } catch (error) {
    console.error(error.message);
    return { url: landing("failed"), cookies: [] };
  }
}

/** Who is signed in, from the checked cookie. The database is not asked about guests. */
export async function readSession(request) {
  const { response, headers } = await authFor(originOf(request)).api.getSession({ headers: cookiesOf(request), returnHeaders: true });
  return { user: publicUser(response?.user), cookies: headers.getSetCookie() };
}

/** Ends the sign-in. Resolves to cookies that sign this browser out, even if the database can't be reached. */
export async function endSession(request) {
  const { headers } = await authFor(originOf(request)).api.signOut({ headers: cookiesOf(request), returnHeaders: true });
  return headers.getSetCookie();
}

/**
 * Who is signed in, but only if it is the account the page is showing. A page left open on a shared computer may still
 * show the last person after someone else signed in. The page's word is only ever compared, never used as the account.
 */
export async function readShownSession(request) {
  const { user, cookies } = await readSession(request);
  return { user: user?.id === request.headers.get("x-account") ? user : null, cookies };
}

/** Runs one of the sign-in routes: 503 while sign-in is off or the database can't be reached, with no details. */
export async function whenOn(work) {
  if (!isOn()) return reply(503);
  try {
    return await work();
  } catch (error) {
    // The account was deleted, perhaps on another device, between checking the cookie and saving.
    if (error.code === "no-account") return reply(401);
    console.error(error.message);
    return reply(503);
  }
}

/**
 * Runs `work(userId)` for whoever is signed in, or answers 401. The account always comes from the checked cookie.
 * `work` resolves to what to send back, or to a status if it refuses the request.
 */
export function forLearner(request, work) {
  return whenOn(async () => {
    const { user, cookies } = await readShownSession(request);
    if (!user) return reply(401);
    const answer = await work(user.id);
    if (typeof answer === "number") return reply(answer, null, cookies);
    return reply(answer ? 200 : 204, answer ?? null, cookies);
  });
}
