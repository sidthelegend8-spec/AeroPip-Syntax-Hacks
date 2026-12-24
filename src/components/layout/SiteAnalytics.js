"use client";

import { Analytics } from "@vercel/analytics/next";
import { withoutQuery } from "@/lib/analytics";

/** Counts page views with Vercel Web Analytics. What it sends is described in the Privacy Policy, section 3.3. */
export function SiteAnalytics() {
  return <Analytics beforeSend={withoutQuery} />;
}
