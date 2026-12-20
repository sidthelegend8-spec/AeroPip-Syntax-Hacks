import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { VISUALS } from "@/content/visuals";
import { AIRPORTS, nmToX } from "@/lib/airspace/explorer";
import { AirspaceProfile, altitudeToY, nmToPx } from "../airspace-profile";
import { r2 } from "../geometry";

const render = (props = {}) => renderToStaticMarkup(<AirspaceProfile alt="Airspace profile" {...props} />);
const CLASS_TEXT = />Class( [ABCDEG])?</;

describe("airspace-profile diagram", () => {
  it("renders with defaults: class names, altitude figures and the not-to-scale note", () => {
    const html = render();
    expect(html.startsWith("<svg")).toBe(true);
    for (const c of ["A", "B", "C", "E", "G"]) expect(html).toContain(`>Class ${c}<`);
    expect(html).toMatch(/>Class<\/text>.*>D<\/text>/); // stacked in the narrow Class D area
    for (const f of ["FL 600", "18,000 MSL", "10,000 MSL", "4,000 AGL", "2,500 AGL", "1,200 AGL", "700 AGL"]) expect(html).toContain(f);
    expect(html).toContain("Not to scale");
    for (const ap of Object.values(AIRPORTS)) expect(html).toContain(ap.name);
    expect(html).not.toContain("NaN");
  });

  it("hides the class letters with showLabels: false", () => {
    const html = render({ showLabels: false });
    expect(html).not.toMatch(CLASS_TEXT);
    expect(html).toContain("18,000 MSL");
  });

  it("hides the altitude figures with showAltitudes: false", () => {
    const html = render({ showAltitudes: false });
    expect(html).not.toContain("MSL");
    expect(html).not.toContain("AGL");
  });

  it("hides the class letters while it is an identify question, with one marker per target", () => {
    const targets = VISUALS["airspace-profile"].targets;
    const html = render({ hotspot: { selected: null, onSelect: () => {}, reveal: null } });
    expect(html).not.toMatch(CLASS_TEXT);
    expect(html.split("data-target=").length - 1).toBe(targets.length);
  });

  it("draws the airplane where the aircraft prop puts it", () => {
    const html = render({ aircraft: { x: nmToX(46), altitudeFt: 3000 } });
    expect(html).toContain(`translate(${r2(nmToPx(46))} ${r2(altitudeToY(3000))})`);
    expect(html).not.toContain("NaN");
    // Below the ground it sits on the ground; off the edge it stays inside the drawing.
    const low = render({ aircraft: { x: nmToX(86), altitudeFt: 0 } });
    expect(low).toContain(`translate(${r2(nmToPx(86))} ${r2(altitudeToY(1150))})`);
    const edge = render({ aircraft: { x: 0, altitudeFt: 20000 } });
    expect(edge).toContain(`translate(20 ${r2(altitudeToY(20000))})`);
  });

  it("ignores a malformed aircraft prop", () => {
    const html = render({ aircraft: { x: "left", altitudeFt: null } });
    expect(html).not.toContain("NaN");
    expect(html).not.toContain("translate(");
  });

  it("highlights each class without NaN", () => {
    for (const id of VISUALS["airspace-profile"].targets) {
      const html = render({ highlight: id });
      expect(html, id).not.toContain("NaN");
      expect(html, id).toContain('stroke-width="3.5"');
    }
  });

  it("draws its shapes from the explorer scene", () => {
    const html = render();
    // Class B outer shelf corner: 12 NM west of Lakeport at 10,000 ft MSL.
    expect(html).toContain(`${r2(nmToPx(AIRPORTS.LKZ.nm - 12))} ${r2(altitudeToY(10000))}`);
    // Class C shelf floor 5 NM east of Granite City at 2,000 ft MSL.
    expect(html).toContain(`${r2(nmToPx(AIRPORTS.GRC.nm + 5))} ${r2(altitudeToY(2000))}`);
    // Class D ceiling at 2,900 ft MSL.
    expect(html).toContain(`${r2(nmToPx(AIRPORTS.ALD.nm + 4))} ${r2(altitudeToY(2900))}`);
  });

  it("maps altitude to height monotonically", () => {
    let last = Infinity;
    for (let ft = 0; ft <= 60000; ft += 500) {
      const y = altitudeToY(ft);
      expect(y).toBeLessThan(last);
      last = y;
    }
  });
});
