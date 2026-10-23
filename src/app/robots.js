import { SITE } from "@/lib/seo";

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/learn", "/lessons", "/practice", "/progress", "/settings", "/tools", "/auth"] }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
