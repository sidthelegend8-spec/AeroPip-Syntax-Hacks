// Site-wide SEO constants and helpers for public pages.

const fallbackUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const SITE = {
  name: "PilotPip",
  url: (process.env.NEXT_PUBLIC_SITE_URL || fallbackUrl).replace(/\/$/, ""),
  description:
    "PilotPip is a free, interactive ground school for beginners. Short aviation lessons, instant feedback and practice questions for Flight Fundamentals, Navigation, Airspace and Airports, Aviation Weather, and Performance and Weight and Balance.",
};

// The link preview picture (src/app/opengraph-image.js). Raise the number when the picture changes, so apps that
// saved the old one fetch it again.
const PREVIEW = "/opengraph-image?v=3";

// Page-level `openGraph` replaces the parent object rather than merging, so every page spreads this base.
export const OG_BASE = {
  type: "website",
  siteName: SITE.name,
  locale: "en_US",
  images: [{ url: PREVIEW, width: 1200, height: 630, alt: "PilotPip: learn aviation one short lesson at a time" }],
};

/** Build page metadata with a canonical URL and matching Open Graph and Twitter fields. */
export function pageMetadata({ title, description, path }) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...OG_BASE, title, description, url: path },
    twitter: { card: "summary_large_image", title, description, images: [PREVIEW] },
  };
}

export const PRIVATE_ROBOTS = { index: false, follow: false };
