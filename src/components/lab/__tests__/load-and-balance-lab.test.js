import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import sitemap from "@/app/sitemap";
import { EXAMPLE_NOTICE, densityAltitude, isaTempC, loadSheet, pressureAltitude } from "@/lib/performance/example-airplane";
import { SITE } from "@/lib/seo";
import { DEFAULT_AIR, DEFAULT_LOAD, LoadAndBalanceLab, describeLoad } from "../LoadAndBalanceLab";
import { InteractiveWidget } from "../InteractiveWidget";
import { LoadAndBalanceLabContent } from "../LabPages";
import { ToolsIndex } from "../ToolsIndex";

const html = renderToStaticMarkup(<LoadAndBalanceLab />);
const num = (n, digits = 1) => (n || 0).toLocaleString("en-US", { maximumFractionDigits: digits });
const text = (s) => s.replace(/<[^>]+>/g, "").trim();

// Each table row as an array of its cell texts.
function tableRows(markup) {
  const table = markup.slice(markup.indexOf("<table"), markup.indexOf("</table>"));
  return table
    .split("<tr")
    .slice(1)
    .map((row) => (row.match(/<t[hd][^>]*>.*?<\/t[hd]>/g) ?? []).map(text));
}

describe("LoadAndBalanceLab", () => {
  it("always shows the example airplane notice", () => {
    expect(EXAMPLE_NOTICE).toBe("Example airplane. Never use these numbers for a real flight; use your airplane's POH.");
    expect(html).toContain("Example airplane. Never use these numbers for a real flight; use your airplane&#x27;s POH.");
  });

  it("starts with a load that is within limits and says so", () => {
    expect(loadSheet(DEFAULT_LOAD).withinLimits).toBe(true);
    expect(html).toContain("Within limits");
    expect(html).toContain('role="status"');
    expect(html).not.toContain("Over maximum weight");
  });

  it("has a labeled slider with a readout for each part of the load", () => {
    for (const label of ["Pilot and front passenger", "Rear passengers", "Baggage", "Fuel"]) expect(html).toMatch(new RegExp(`<label[^>]*>${label}</label>`));
    const sliders = html.match(/<input[^>]*type="range"[^>]*>/g);
    expect(sliders.length).toBeGreaterThanOrEqual(7); // four load sliders and three density altitude sliders
    for (const s of sliders) {
      expect(s).toMatch(/id="[^"]+"/);
      expect(s).toContain("aria-valuetext=");
    }
    expect(html).toContain('max="440"');
    expect(html).toContain('max="400"');
    expect(html).toContain('max="120"');
    expect(html).toContain('max="50"');
  });

  it("fills the load table from loadSheet(), with the totals and the CG", () => {
    const sheet = loadSheet(DEFAULT_LOAD);
    const rows = tableRows(html);
    expect(rows[0]).toEqual(["Item", "Weight (lb)", "Arm (in)", "Moment (lb-in)"]);
    expect(rows.slice(1, -1)).toEqual(sheet.rows.map((r) => [r.label, num(r.weightLb), num(r.armIn), num(r.momentLbIn)]));
    expect(rows.at(-1)).toEqual(["Total and CG", num(sheet.totalWeightLb), sheet.cgIn.toFixed(2), num(sheet.totalMomentLbIn)]);
    expect(html).toContain(`CG = ${num(sheet.totalMomentLbIn)} ÷ ${num(sheet.totalWeightLb)} = ${sheet.cgIn.toFixed(2)} in`);
  });

  it("plots the loaded point on the CG envelope", () => {
    const sheet = loadSheet(DEFAULT_LOAD);
    expect(html).toContain(`${num(sheet.totalWeightLb)} lb with the CG at ${sheet.cgIn.toFixed(2)} in`);
  });

  it("offers a fuel burn toggle, off at first", () => {
    expect(html).toMatch(/<button[^>]*aria-pressed="false"[^>]*>.*?Show the landing point/);
  });

  it("shows the density altitude working, one line each, and says it is simplified", () => {
    const { elevationFt, altimeterInHg, oatC } = DEFAULT_AIR;
    const pa = pressureAltitude(elevationFt, altimeterInHg);
    const isa = isaTempC(pa);
    const da = densityAltitude(pa, oatC);
    expect(pa).toBe(4900);
    expect(da).toBe(7876);
    expect(html).toContain(`${num(elevationFt)} + (29.92 - ${altimeterInHg.toFixed(2)}) × 1,000 = ${num(pa)} ft`);
    expect(html).toContain(`15 - 2 × ${num(pa / 1000, 2)} = ${num(isa, 2)} °C`);
    expect(html).toContain(`${num(pa)} + 120 × (${oatC} - ${num(isa, 2)}) = ${num(da)} ft`);
    expect(html).toContain("Simplified");
    expect(html).toContain("120 ft");
  });

  it("uses no em or en dash, no amber and never prints null or undefined", () => {
    expect(html).not.toMatch(/[\u2013\u2014]/);
    expect(html).not.toContain("amber");
    expect(html).not.toMatch(/null|undefined|NaN/);
  });

  it("is wired into InteractiveWidget as load-and-balance-lab", () => {
    expect(renderToStaticMarkup(<InteractiveWidget widget="load-and-balance-lab" />)).toContain("Within limits");
  });
});

describe("describeLoad", () => {
  it("says within limits for the starting load", () => {
    const s = describeLoad(loadSheet(DEFAULT_LOAD));
    expect(s.ok).toBe(true);
    expect(s.label).toBe("Within limits");
  });

  it("names a load that is too heavy", () => {
    const s = describeLoad(loadSheet({ front: 440, rear: 400, baggage: 60, fuelGal: 50 }));
    expect(s.ok).toBe(false);
    expect(s.label).toMatch(/^Over maximum weight/);
    expect(s.issues[0].detail).toContain("2,450 lb");
  });

  it("names a CG ahead of the forward limit", () => {
    const sheet = loadSheet({ front: 440, rear: 0, baggage: 0, fuelGal: 50 });
    expect(sheet.problems).toEqual(["forward-of-limit"]);
    expect(describeLoad(sheet).label).toBe("CG ahead of the forward limit");
  });

  it("names a CG behind the aft limit", () => {
    const sheet = loadSheet({ front: 170, rear: 400, baggage: 120, fuelGal: 10 });
    expect(sheet.problems).toEqual(["aft-of-limit"]);
    expect(describeLoad(sheet).label).toBe("CG behind the aft limit");
  });

  it("joins two problems in one sentence", () => {
    const sheet = loadSheet({ front: 340, rear: 400, baggage: 120, fuelGal: 20 });
    expect(sheet.problems).toEqual(["over-weight", "aft-of-limit"]);
    expect(describeLoad(sheet).label).toBe("Over maximum weight and CG behind the aft limit");
  });
});

describe("Load and balance lab page and tools card", () => {
  it("renders the lab page in the app and on the public site", () => {
    const app = renderToStaticMarkup(<LoadAndBalanceLabContent inApp />);
    const site = renderToStaticMarkup(<LoadAndBalanceLabContent />);
    expect(app).toContain('href="/learn/performance/computing-weight-and-cg"');
    expect(site).toContain('href="/curriculum/performance/computing-weight-and-cg"');
    for (const page of [app, site]) {
      expect(page).toContain("Load and balance lab");
      expect(page).toContain("Within limits");
      expect(page).toContain("Never use these numbers for a real flight");
      expect(page).not.toMatch(/[\u2013\u2014]/);
    }
  });

  it("is in the sitemap", () => {
    expect(sitemap().map((e) => e.url)).toContain(`${SITE.url}/lab/load-and-balance-lab`);
  });

  it("lists the lab in the tools index with a CG envelope preview", () => {
    const tools = renderToStaticMarkup(<ToolsIndex />);
    expect(tools).toContain('href="/tools/load-and-balance-lab"');
    expect(tools).toContain("Load and balance lab");
    expect(tools).toContain("CG envelope");
  });
});
