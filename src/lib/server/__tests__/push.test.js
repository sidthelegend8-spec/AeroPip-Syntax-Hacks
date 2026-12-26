import { createDecipheriv, createECDH, createPublicKey, hkdfSync, verify } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { encrypt, isBrowserKeys, isPushService, sendPush } from "../push";

// The worked example in RFC 8291, section 5 and appendix A.
const RFC = {
  text: "When I grow up, I want to be a watermelon",
  browser: {
    p256dh: "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4",
    auth: "BTBZMqHH6r4Tts7J_aSIgg",
  },
  browserSecret: "q1dXpw3UpT5VOmu_cf_v6ih07Aems3njxI-JWgLcM94",
  sender: "yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw",
  salt: "DGv6ra1nlYgDCS1FRnbzlw",
  body: "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN",
};
const bytes = (text) => Buffer.from(text, "base64url");

/** What the learner's browser does with a message. */
function open(body, browserSecret, auth) {
  const ecdh = createECDH("prime256v1");
  ecdh.setPrivateKey(bytes(browserSecret));
  const [salt, sender, sealed] = [body.subarray(0, 16), body.subarray(21, 86), body.subarray(86)];
  const info = Buffer.concat([Buffer.from("WebPush: info\0"), ecdh.getPublicKey(), sender]);
  const ikm = Buffer.from(hkdfSync("sha256", ecdh.computeSecret(sender), bytes(auth), info, 32));
  const part = (name, size) => Buffer.from(hkdfSync("sha256", ikm, salt, `Content-Encoding: ${name}\0`, size));
  const decipher = createDecipheriv("aes-128-gcm", part("aes128gcm", 16), part("nonce", 12));
  decipher.setAuthTag(sealed.subarray(-16));
  const text = Buffer.concat([decipher.update(sealed.subarray(0, -16)), decipher.final()]);
  return text.subarray(0, text.lastIndexOf(2)).toString();
}

describe("encrypting a call", () => {
  it("gives exactly the bytes in the standard's own example", () => {
    const body = encrypt(RFC.text, RFC.browser, { salt: bytes(RFC.salt), secret: bytes(RFC.sender) });
    expect(body.toString("base64url")).toBe(RFC.body);
  });

  it("uses new keys every time, and only the learner's browser can open it", () => {
    const [a, b] = [encrypt("Pip", RFC.browser), encrypt("Pip", RFC.browser)];
    expect(a.equals(b)).toBe(false);
    expect(open(a, RFC.browserSecret, RFC.browser.auth)).toBe("Pip");
    expect(() => open(a, RFC.sender, RFC.browser.auth)).toThrow();
  });

  it("tells real browser keys from made-up ones", () => {
    expect(isBrowserKeys(RFC.browser)).toBe(true);
    expect(isBrowserKeys({ ...RFC.browser, auth: "short" })).toBe(false);
    expect(isBrowserKeys({ ...RFC.browser, p256dh: "" })).toBe(false);
    expect(isBrowserKeys({ ...RFC.browser, p256dh: `B${"A".repeat(86)}` })).toBe(false); // right length, not a key
  });
});

describe("which addresses we send to", () => {
  it.each([
    "https://fcm.googleapis.com/fcm/send/abc:def",
    "https://jmt17.google.com/fcm/send/abc",
    "https://updates.push.services.mozilla.com/wpush/v2/abc",
    "https://web.push.apple.com/abc",
    "https://wns2-by3p.notify.windows.com/w/?token=abc",
  ])("allows %s", (url) => expect(isPushService(url)).toBe(true));

  it.each([
    "http://fcm.googleapis.com/fcm/send/abc",
    "https://fcm.googleapis.com:8443/fcm/send/abc",
    "https://user:pass@fcm.googleapis.com/x",
    "https://fcm.googleapis.com.evil.test/x",
    "https://evilpush.apple.com/x",
    "https://push.apple.com.evil.test/x",
    "https://www.google.com/x",
    "https://169.254.169.254/latest/meta-data",
    "https://localhost/x",
    "file:///etc/passwd",
    "not an address",
    "",
    null,
  ])("refuses %s", (url) => expect(isPushService(url)).toBe(false));
});

describe("sending a call", () => {
  const to = { endpoint: "https://web.push.apple.com/abc", ...RFC.browser };
  const send = async (response, extra) => {
    const fetch = vi.fn(typeof response === "function" ? response : async () => new Response(null, { status: response }));
    const result = await sendPush(to, { title: "Pip" }, { secret: RFC.sender, seconds: 3600, fetch, ...extra });
    return { result, fetch };
  };

  it("sends the message sealed, signed, and only while it still makes sense", async () => {
    const now = Date.parse("2026-12-26T12:00:00Z");
    const { result, fetch } = await send(201, { now });
    expect(result).toBe("sent");
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe(to.endpoint);
    expect(init).toMatchObject({ method: "POST", redirect: "error" });
    expect(init.headers).toMatchObject({ "content-encoding": "aes128gcm", "content-type": "application/octet-stream", ttl: "3600", topic: "pip" });
    expect(JSON.parse(open(Buffer.from(init.body), RFC.browserSecret, RFC.browser.auth))).toEqual({ title: "Pip" });

    const [, token, key] = init.headers.authorization.match(/^vapid t=([^,]+), k=(.+)$/);
    const [header, claims, signature] = token.split(".");
    expect(JSON.parse(bytes(header))).toEqual({ typ: "JWT", alg: "ES256" });
    expect(JSON.parse(bytes(claims))).toEqual({ aud: "https://web.push.apple.com", exp: now / 1000 + 12 * 3600, sub: "https://pilotpip.com" });
    const point = bytes(key);
    const jwk = { kty: "EC", crv: "P-256", x: point.subarray(1, 33).toString("base64url"), y: point.subarray(33).toString("base64url") };
    const publicKey = createPublicKey({ key: jwk, format: "jwk" });
    expect(verify("sha256", `${header}.${claims}`, { key: publicKey, dsaEncoding: "ieee-p1363" }, bytes(signature))).toBe(true);
  });

  it("says when the browser is gone, so its row can be deleted", async () => {
    expect((await send(404)).result).toBe("gone");
    expect((await send(410)).result).toBe("gone");
  });

  it("says when it failed, whatever went wrong", async () => {
    expect((await send(429)).result).toBe("failed");
    expect((await send(500)).result).toBe("failed");
    expect((await send(async () => { throw new TypeError("fetch failed"); })).result).toBe("failed");
  });

  it("never contacts an address that isn't a push service", async () => {
    const fetch = vi.fn();
    expect(await sendPush({ ...to, endpoint: "https://evil.test/" }, {}, { secret: RFC.sender, seconds: 60, fetch })).toBe("gone");
    expect(fetch).not.toHaveBeenCalled();
  });
});
