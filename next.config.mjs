import { createECDH } from "node:crypto";

/** The public half of CALLS_SECRET, which browsers need to take Pip's calls. Empty, and the feature hidden, without it. */
function callsSender() {
  if (!process.env.CALLS_SECRET) return "";
  const keys = createECDH("prime256v1");
  keys.setPrivateKey(Buffer.from(process.env.CALLS_SECRET, "base64url"));
  return keys.getPublicKey("base64url");
}

// What a page may load and talk to: only this site, plus Google's profile pictures. Next.js puts small scripts and styles
// inside finished pages, which is why both allow 'unsafe-inline'. Its development tools also need 'unsafe-eval'.
const contentRules = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.googleusercontent.com",
  "media-src 'self' blob:", // the learner's own recording in the Radio practice lab
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
];

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentRules.join("; ") },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  // The microphone is for the optional record button in the Radio practice lab. It is allowed on every page of the
  // site, not only that one, because this header belongs to the first page loaded and stays for later link clicks.
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=()" },
];

// Flare's language model runs in public/flare/worker.js. A worker follows the rules sent with its own file, not the
// page's, so only that file may fetch the model from Hugging Face and run WebAssembly. Pages stay as strict as above.
// Every piece it downloads is checked against a fingerprint in src/lib/flare/model.js.
const flareRules = [
  "default-src 'none'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "connect-src 'self' https://huggingface.co https://*.hf.co",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Which release this is, so an open tab can notice a newer one (src/lib/version.js). Empty when running locally.
  env: { NEXT_PUBLIC_VERSION: process.env.VERCEL_DEPLOYMENT_ID ?? "", NEXT_PUBLIC_CALLS_SENDER: callsSender() },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Pip's pictures never change under the same address (src/lib/tally/pictures.js).
      { source: "/pip/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      {
        source: "/flare/worker.js",
        headers: [
          { key: "Content-Security-Policy", value: flareRules.join("; ") },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      { source: "/flare/:file(worker.js|download.js|lessons.json)", headers: [{ key: "Cache-Control", value: "no-cache" }] },
      // The folder carries the version, so its files never change (public/flare/engine).
      { source: "/flare/engine/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      // Browsers must always see the newest one, or a fix to Pip's calls would reach nobody.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
