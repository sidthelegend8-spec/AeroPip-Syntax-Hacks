import { SITE } from "@/lib/seo";

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/learn", "/lessons", "/practice", "/preflight", "/calls", "/progress", "/settings", "/tools", "/auth", "/api"] }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
