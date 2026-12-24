import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { withoutQuery } from "@/lib/analytics";
import PrivacyPage, { metadata } from "@/app/(site)/privacy/page";
import { SiteFooter } from "@/components/layout/SiteFooter";

const html = renderToStaticMarkup(<PrivacyPage />);
const text = (el) => renderToStaticMarkup(el).replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

describe("what a page view sends", () => {
  it.each([
    ["https://pilotpip.vercel.app/?fbclid=abc123", "https://pilotpip.vercel.app/"],
    ["https://pilotpip.vercel.app/auth/callback?code=secret&state=x", "https://pilotpip.vercel.app/auth/callback"],
    ["https://pilotpip.vercel.app/privacy#contact", "https://pilotpip.vercel.app/privacy"],
    ["https://pilotpip.vercel.app/a#token=secret?x=1", "https://pilotpip.vercel.app/a"],
    ["https://pilotpip.vercel.app/lab", "https://pilotpip.vercel.app/lab"],
  ])("%s becomes %s", (url, clean) => {
    expect(withoutQuery({ type: "pageview", url })).toEqual({ type: "pageview", url: clean });
  });
});

describe("privacy policy and analytics", () => {
  const policy = text(<PrivacyPage />);

  it("says page views are counted, by whom, and what is sent", () => {
    expect(policy).toContain("Vercel Web Analytics");
    for (const fact of ["page address", "approximate location", "browser", "operating system", "24 hours"]) expect(policy).toContain(fact);
  });

  it("no longer says there is no analytics", () => {
    for (const words of [policy, metadata.description]) expect(words).not.toMatch(/\b(do not use|no|without)\b[^.]{0,40}analytics/i);
  });

  it("numbers the parts of section 3 in order", () => {
    const parts = [...html.matchAll(/<h3>3\.(\d) /g)].map((m) => Number(m[1]));
    expect(parts.length).toBeGreaterThan(5);
    expect(parts).toEqual(parts.map((_, i) => i + 1));
  });

  it("tells visitors about the change, in the policy and in the footer of every public page", () => {
    expect(policy).toContain("On December 22, 2026 we started counting page views");
    expect(text(<SiteFooter />)).toMatch(/Privacy Policy updated \w+ \d+, 2026 : .*We count page views/);
  });
});
