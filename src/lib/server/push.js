import "server-only";
import { createCipheriv, createECDH, createPrivateKey, hkdfSync, randomBytes, sign } from "node:crypto";

// Web push: hands a message to the push service of the learner's browser, sealed so that only that browser can read it.
// Standards: RFC 8291 (sealing), RFC 8292 (who is sending) and RFC 8030 (delivery).

const CURVE = "prime256v1";
const bytes = (text) => Buffer.from(text, "base64url");
const derive = (secret, salt, info, size) => Buffer.from(hkdfSync("sha256", secret, salt, info, size));

function keysFrom(secret) {
  const keys = createECDH(CURVE);
  if (secret) keys.setPrivateKey(secret);
  else keys.generateKeys();
  return keys;
}

/** Seals `text` for one browser. `salt` and `secret` are new each time; only a test passes its own. */
export function encrypt(text, { p256dh, auth }, { salt = randomBytes(16), secret } = {}) {
  const ours = keysFrom(secret);
  const theirs = bytes(p256dh);
  const info = Buffer.concat([Buffer.from("WebPush: info\0"), theirs, ours.getPublicKey()]);
  const shared = derive(ours.computeSecret(theirs), bytes(auth), info, 32);
  const key = derive(shared, salt, "Content-Encoding: aes128gcm\0", 16);
  const nonce = derive(shared, salt, "Content-Encoding: nonce\0", 12);
  const cipher = createCipheriv("aes-128-gcm", key, nonce);
  const sealed = Buffer.concat([cipher.update(text), cipher.update(Buffer.from([2])), cipher.final(), cipher.getAuthTag()]);
  const recordSize = Buffer.from([0, 0, 16, 0]); // 4096
  return Buffer.concat([salt, recordSize, Buffer.from([65]), ours.getPublicKey(), sealed]);
}

/** Whether these are keys a browser could have made. Anything else would fail when we try to seal a message. */
export function isBrowserKeys({ p256dh, auth }) {
  if (bytes(auth).length !== 16 || bytes(p256dh).length !== 65) return false;
  try {
    keysFrom().computeSecret(bytes(p256dh));
    return true;
  } catch {
    return false;
  }
}

// Chrome and most Android browsers, Firefox, Safari, Edge.
const PUSH_SERVICES = [/^fcm\.googleapis\.com$/, /^jmt17\.google\.com$/, /\.push\.services\.mozilla\.com$/, /\.push\.apple\.com$/, /\.notify\.windows\.com$/];

/** The address comes from the visitor, so without this check anybody could make our server call any address. */
export function isPushService(address) {
  if (typeof address !== "string" || !URL.canParse(address)) return false;
  const { protocol, hostname, port, username, password } = new URL(address);
  return protocol === "https:" && !port && !username && !password && PUSH_SERVICES.some((name) => name.test(hostname));
}

/** Proves to the push service that the message comes from PilotPip. */
function signature(endpoint, secret, now) {
  const d = bytes(secret);
  const point = keysFrom(d).getPublicKey();
  const jwk = { kty: "EC", crv: "P-256", d: d.toString("base64url"), x: point.subarray(1, 33).toString("base64url"), y: point.subarray(33).toString("base64url") };
  const part = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const claims = { aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: "https://pilotpip.com" };
  const text = `${part({ typ: "JWT", alg: "ES256" })}.${part(claims)}`;
  const signed = sign("sha256", text, { key: createPrivateKey({ key: jwk, format: "jwk" }), dsaEncoding: "ieee-p1363" });
  return `vapid t=${text}.${signed.toString("base64url")}, k=${point.toString("base64url")}`;
}

/**
 * Sends one message. `seconds` is how long the push service may hold on to it while the phone is off.
 * Resolves to "sent", "gone" (that browser no longer takes calls) or "failed".
 */
export async function sendPush({ endpoint, p256dh, auth }, message, { secret, seconds, now = Date.now(), fetch = globalThis.fetch }) {
  if (!isPushService(endpoint)) return "gone";
  try {
    const { ok, status } = await fetch(endpoint, {
      method: "POST",
      headers: {
        authorization: signature(endpoint, secret, now),
        "content-encoding": "aes128gcm",
        "content-type": "application/octet-stream",
        ttl: String(seconds),
        topic: "pip", // a newer call replaces one that hasn't arrived yet
      },
      body: encrypt(JSON.stringify(message), { p256dh, auth }),
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (status === 404 || status === 410) return "gone";
    return ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}
