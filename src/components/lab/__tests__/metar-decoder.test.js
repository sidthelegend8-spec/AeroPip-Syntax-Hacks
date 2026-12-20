import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { EXAMPLE_REPORTS, decodeMetar } from "@/lib/weather/metar";
import { EXAMPLE_NOTICE, MetarDecoder } from "../MetarDecoder";
import { InteractiveWidget } from "../InteractiveWidget";
import { MetarDecoderLabContent } from "../LabPages";
import { ToolsIndex } from "../ToolsIndex";

const html = renderToStaticMarkup(<MetarDecoder />);

describe("MetarDecoder", () => {
  it("shows the example-data notice", () => {
    expect(EXAMPLE_NOTICE).toBe("Example data, not live weather. For real flights, get an official briefing.");
    expect(html).toContain(EXAMPLE_NOTICE);
  });

  it("offers all six reports as toggle buttons, the first one pressed", () => {
    for (const r of EXAMPLE_REPORTS) {
      expect(html).toContain(r.title);
      expect(html).toContain(r.station);
    }
    const pressedReports = html.match(/<button[^>]*aria-pressed="true"/g);
    expect(pressedReports).toHaveLength(2); // one report and one group
  });

  it("renders every group of the first report as a keyboard-reachable chip", () => {
    const { groups } = decodeMetar(EXAMPLE_REPORTS[0].raw);
    const toolbar = html.slice(html.indexOf('role="toolbar"'));
    const chips = toolbar.slice(0, toolbar.indexOf("</div>")).match(/<button[^>]*>[^<]*<\/button>/g);
    expect(chips).toHaveLength(groups.length);
    expect(chips.map((c) => c.replace(/<[^>]+>/g, ""))).toEqual(groups.map((g) => g.text));
    expect(chips.filter((c) => c.includes('tabindex="0"'))).toHaveLength(1);
    expect(chips[0]).toContain('aria-pressed="true"');
    expect(chips[1]).toContain('aria-pressed="false"');
  });

  it("says what the ceiling and the visibility each give on their own, never null", () => {
    expect(html).not.toMatch(/null|undefined/);
    expect(html).toContain("VFR on its own");
    expect(html).toContain("The ceiling and the visibility both put this report in VFR.");
  });

  it("explains the selected group and shows the flight category with its rules", () => {
    expect(html).toContain("Group 1 of 12: Report type");
    expect(html).toContain("a routine weather report");
    expect(html).toContain(">VFR<");
    for (const c of ["MVFR", "IFR", "LIFR"]) expect(html).toContain(`>${c}<`);
    expect(html).toContain("14 CFR 91.155");
    expect(html).toContain("(fictional)");
  });

  it("uses no em dash and no amber", () => {
    expect(html).not.toMatch(/\u2014/);
    expect(html).not.toContain("amber");
  });

  it("is wired into InteractiveWidget as metar-decoder", () => {
    expect(renderToStaticMarkup(<InteractiveWidget widget="metar-decoder" />)).toContain(EXAMPLE_NOTICE);
  });
});

describe("METAR decoder lab page and tools card", () => {
  it("links to the lesson in the app and to the overview on the public site", () => {
    const app = renderToStaticMarkup(<MetarDecoderLabContent inApp />);
    const site = renderToStaticMarkup(<MetarDecoderLabContent />);
    expect(app).toContain('href="/learn/weather/reading-a-metar"');
    expect(site).toContain('href="/curriculum/weather/reading-a-metar"');
    for (const page of [app, site]) {
      expect(page).toContain("METAR decoder");
      expect(page).toContain(EXAMPLE_NOTICE);
      expect(page).not.toMatch(/\u2014/);
    }
  });

  it("lists the decoder in the tools index", () => {
    const tools = renderToStaticMarkup(<ToolsIndex />);
    expect(tools).toContain('href="/tools/metar-decoder"');
    expect(tools).toContain("3/4SM");
    expect(tools).toContain("Visibility 3/4 of a statute mile.");
  });
});
