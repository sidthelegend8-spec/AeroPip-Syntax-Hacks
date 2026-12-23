import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import sitemap from "@/app/sitemap";
import LabIndexPage from "@/app/(site)/lab/page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SITE } from "@/lib/seo";
import { LABS } from "../labs";
import { ToolsIndex } from "../ToolsIndex";

const SLUGS = ["four-forces", "route-planner", "airspace-explorer", "metar-decoder", "load-and-balance-lab", "radio-practice"];
const appDir = fileURLToPath(new URL("../../../app/", import.meta.url));
const links = (html, base) => [...new Set([...html.matchAll(new RegExp(`href="${base}/([a-z-]+)"`, "g"))].map((m) => m[1]))];

describe("the six labs", () => {
  it("are listed once each, and each has an app page and a public page", () => {
    expect(LABS.map((l) => l.slug)).toEqual(SLUGS);
    for (const slug of SLUGS) {
      expect(existsSync(`${appDir}(app)/(shell)/tools/${slug}/page.js`)).toBe(true);
      expect(existsSync(`${appDir}(site)/lab/${slug}/page.js`)).toBe(true);
    }
  });

  it("all appear on the in-app tools page", () => {
    expect(links(renderToStaticMarkup(<ToolsIndex />), "/tools")).toEqual(SLUGS);
  });

  it("all appear on the public labs page, linking to the public versions", () => {
    const html = renderToStaticMarkup(<LabIndexPage />);
    expect(links(html, "/lab")).toEqual(SLUGS);
    expect(html).not.toContain('href="/tools/');
  });

  it("are reachable from the site header and footer", () => {
    expect(renderToStaticMarkup(<SiteHeader />)).toContain('href="/lab"');
    const footer = renderToStaticMarkup(<SiteFooter />);
    expect(footer).toContain('href="/lab"');
    expect(links(footer, "/lab")).toEqual(SLUGS);
  });

  it("include the labs page in the sitemap", () => {
    expect(sitemap().map((e) => e.url)).toContain(`${SITE.url}/lab`);
  });
});
