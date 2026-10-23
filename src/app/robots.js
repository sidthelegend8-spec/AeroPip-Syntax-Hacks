import { SITE } from "@/lib/seo";

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/learn", "/practice", "/progress", "/settings"] }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
