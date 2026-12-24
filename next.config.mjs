const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  // The microphone is for the optional record button in the Radio practice lab. It is allowed on every page of the
  // site, not only that one, because this header belongs to the first page loaded and stays for later link clicks.
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=()" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Which release this is, so an open tab can notice a newer one (src/lib/version.js). Empty when running locally.
  env: { NEXT_PUBLIC_VERSION: process.env.VERCEL_DEPLOYMENT_ID ?? "" },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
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
