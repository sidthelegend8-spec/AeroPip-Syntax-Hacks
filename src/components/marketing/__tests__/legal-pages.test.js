import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PrivacyPage from "@/app/(site)/privacy/page";
import TermsPage from "@/app/(site)/terms/page";
import DisclaimerPage from "@/app/(site)/disclaimer/page";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { LEGAL } from "@/lib/legal";

const pages = {
  privacy: renderToStaticMarkup(<PrivacyPage />),
  terms: renderToStaticMarkup(<TermsPage />),
  disclaimer: renderToStaticMarkup(<DisclaimerPage />),
};
const footer = renderToStaticMarkup(<SiteFooter />);

describe("legal details", () => {
  it("names a real operator and state, and an email that is real or still blank", () => {
    expect(LEGAL.owner.trim().length).toBeGreaterThan(1);
    expect(LEGAL.email).toMatch(/^([^@\s]+@[^@\s]+\.[a-z]{2,})?$/i);
    expect(LEGAL.state.trim().length).toBeGreaterThan(1);
    expect(LEGAL.effective).toMatch(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/);
  });
});

describe.each(["privacy", "terms", "disclaimer"])("%s page", (name) => {
  const html = pages[name];

  it("has no unfilled [PLACEHOLDER] text", () => {
    expect(html).not.toMatch(/\[[A-Z][A-Z ,/]+\]/);
  });

  it("never shows an empty contact link", () => {
    expect(html).not.toContain('href="mailto:"');
  });

  it("does not mention Google sign-in or accounts that do not exist", () => {
    expect(html).not.toMatch(/Google/);
    expect(html).not.toMatch(/delete (your|my) account/i);
  });

  it("uses no em dashes", () => {
    expect(html).not.toContain("\u2014");
  });
});

describe.each(["privacy", "terms"])("%s page contents list", (name) => {
  const html = pages[name];

  it("links every entry to a section that exists, with unique ids", () => {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    const targets = [...new Set([...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]))];
    expect(targets.length).toBeGreaterThan(10);
    for (const t of targets) expect(ids).toContain(t);
  });

  it("shows the effective date and the operator", () => {
    expect(html).toContain(`Effective ${LEGAL.effective}`);
    expect(html).toContain(LEGAL.owner);
  });
});

describe("terms of use", () => {
  it("names the governing state", () => {
    expect(pages.terms).toContain(`laws of the State of ${LEGAL.state}`);
  });
});

describe("privacy policy", () => {
  it("names the hosting provider and says progress stays in the browser", () => {
    expect(pages.privacy).toContain("Vercel");
    expect(pages.privacy).toMatch(/saved only in your browser/);
    expect(pages.privacy).toMatch(/does not set cookies/);
  });
});

describe("site footer", () => {
  it("links all six labs and the legal pages", () => {
    for (const path of ["four-forces", "route-planner", "airspace-explorer", "metar-decoder", "load-and-balance-lab", "radio-practice"]) {
      expect(footer).toContain(`href="/lab/${path}"`);
    }
    for (const path of ["/privacy", "/terms", "/disclaimer"]) expect(footer).toContain(`href="${path}"`);
    expect(footer).not.toContain('href="mailto:"');
  });
});

describe("contact email", () => {
  const saved = LEGAL.email;
  afterEach(() => {
    LEGAL.email = saved;
  });
  const render = () => [<PrivacyPage key="p" />, <TermsPage key="t" />, <DisclaimerPage key="d" />].map((page) => renderToStaticMarkup(page));

  it("is a mailto link everywhere once it is set", () => {
    LEGAL.email = "hello@example.com";
    for (const html of [...render(), renderToStaticMarkup(<SiteFooter />)]) expect(html).toContain('href="mailto:hello@example.com"');
  });

  it("says the address is coming while it is blank, and leaves it out of the footer", () => {
    LEGAL.email = "";
    for (const html of render()) expect(html).toContain("our contact address (coming soon)");
    expect(renderToStaticMarkup(<SiteFooter />)).not.toContain("Contact:");
  });
});
