// Site-wide SEO constants and helpers for public pages.

const fallbackUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const SITE = {
  name: "Contrail",
  url: (process.env.NEXT_PUBLIC_SITE_URL || fallbackUrl).replace(/\/$/, ""),
  description:
    "Contrail is a free, interactive ground school for beginners. Short aviation lessons, instant feedback and practice questions for Flight Fundamentals and Navigation.",
};

/** Build page metadata with a canonical URL and matching Open Graph fields. */
export function pageMetadata({ title, description, path }) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path },
  };
}

export const PRIVATE_ROBOTS = { index: false, follow: false };
