import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { VISUALS, VISUAL_NAMES } from "@/content/visuals";
import { DIAGRAMS, Diagram } from "../index";

const count = (html, needle) => html.split(needle).length - 1;

describe("diagram library", () => {
  it("implements every registry visual", () => {
    expect(Object.keys(DIAGRAMS).sort()).toEqual([...VISUAL_NAMES].sort());
  });

  for (const name of VISUAL_NAMES) {
    it(`renders ${name} with default props`, () => {
      const html = renderToStaticMarkup(<Diagram name={name} alt={`${name} diagram`} />);
      expect(html.startsWith("<svg")).toBe(true);
      expect(html).toContain(`aria-label="${name} diagram"`);
      expect(html).not.toContain("NaN");
    });
  }

  for (const name of VISUAL_NAMES.filter((n) => VISUALS[n].targets.length > 0)) {
    it(`renders one marker per target for ${name}, including the reveal state`, () => {
      const targets = VISUALS[name].targets;
      const open = renderToStaticMarkup(
        <Diagram name={name} alt="x" hotspot={{ selected: targets[0], onSelect: () => {}, reveal: null }} />,
      );
      expect(count(open, "data-target=")).toBe(targets.length);
      expect(open).toContain('role="group"');
      const revealed = renderToStaticMarkup(
        <Diagram name={name} alt="x" hotspot={{ selected: targets[1], onSelect: () => {}, reveal: { correct: targets[0], chosen: targets[1] } }} />,
      );
      expect(revealed).toContain("correct answer");
      expect(revealed).toContain("your answer");
    });
  }

  for (const name of VISUAL_NAMES.filter((n) => VISUALS[n].targets.length > 0)) {
    it(`never cuts off a marker on ${name}, and its number stays readable when tapped`, () => {
      const html = renderToStaticMarkup(
        <Diagram name={name} alt="x" hotspot={{ selected: VISUALS[name].targets[0], onSelect: () => {}, reveal: null }} />,
      );
      const [left, top, width, height] = html.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
      const markers = html.split("data-target=").slice(1);
      for (const marker of markers) {
        const circles = [...marker.split("</g>")[0].matchAll(/<circle [^>]*>/g)].map(([tag]) => tag).filter((tag) => !tag.includes("transparent"));
        const at = (tag, key) => Number(tag.match(new RegExp(` ${key}="([^"]+)"`))?.[1] ?? 0);
        const edge = Math.max(...circles.map((tag) => at(tag, "r") + at(tag, "stroke-width") / 2));
        const [x, y] = [at(circles.at(-1), "cx"), at(circles.at(-1), "cy")];
        expect(Math.min(x - left, y - top, left + width - x, top + height - y), marker.split(" ")[0]).toBeGreaterThanOrEqual(edge);
      }
      expect(markers[0]).toMatch(/<text[^>]*fill="var\(--dg-paper\)"/);
    });
  }

  it("renders interesting prop variants without NaN", () => {
    const variants = [
      ["airfoil", { angleOfAttack: 12, showFlow: true, showLabels: true }],
      ["aircraft-top", { deflect: "roll-left", showLabels: true }],
      ["four-forces", { state: "decelerating" }],
      ["bank-diagram", { bank: 60 }],
      ["instrument-panel", { knots: 95, pitch: 5, bank: 15, feet: 3450, turnRate: 1, ball: 0.5, heading: 240, fpm: 500, showLabels: true }],
      ["altimeter", { feet: 12450, setting: 30.12 }],
      ["vertical-speed-indicator", { fpm: -1500 }],
      ["compass-rose", { heading: 270, course: 85, windFrom: 360 }],
      ["globe-grid", { mark: { lat: 40, lon: -30 }, emphasis: "latitude" }],
      ["chart-excerpt", { showLegend: true, highlight: "vor" }],
      ["wind-triangle", { course: 85, tas: 105, windFrom: 360, windSpeed: 20 }],
      ["route-map", { from: "ALD", to: "EGL", selectable: true, onAirfieldSelect: () => {} }],
      ["airspace-chart", { showLegend: true, showLabels: false, highlight: "class-e-700" }],
      ["runway-markings", { showLabels: true, runwayNumber: "9L", highlight: "hold-short" }],
      ["runway-markings", { runwayNumber: "" }],
      ["airport-signs", { showLabels: true, highlight: "destination" }],
      ["traffic-pattern", { direction: "right", highlight: "entry-45" }],
      ["traffic-pattern", { direction: "left", showLabels: false, highlight: "base" }],
      ["surface-analysis", { highlight: "cold-front" }],
      ["surface-analysis", { showLabels: false, showWind: false, highlight: "isobars" }],
      ["front-cross-section", { type: "warm", highlight: "precipitation" }],
      ["front-cross-section", { type: "cold", showLabels: false, highlight: "cold-air" }],
      ["front-cross-section", { type: "nonsense", highlight: "clouds" }],
      ["cloud-types", { showLabels: false, showHeights: false, highlight: "cumulonimbus" }],
      ["cloud-types", { highlight: "cirrus" }],
      ["cg-envelope", { points: [{ label: "Takeoff", cgIn: 41.2, weightLb: 2330 }, { label: "Landing", cgIn: 40.6, weightLb: 2150 }] }],
      ["cg-envelope", { points: [{ label: "Heavy", cgIn: 47.5, weightLb: 2600 }, { cgIn: NaN, weightLb: 2000 }], showLabels: false, highlight: "envelope" }],
      ["wind-components", { runwayHeadingDeg: 360, windDirDeg: 30, windKt: 20, highlight: "crosswind" }],
      ["wind-components", { runwayHeadingDeg: 90, windDirDeg: 270, windKt: 8, showLabels: false }],
      ["wind-components", { runwayHeadingDeg: 180, windDirDeg: 180, windKt: 0 }],
      ["wind-components", { runwayHeadingDeg: 360, windDirDeg: 270, windKt: 15, highlight: "runway" }],
      ["takeoff-table", { highlightCell: { pressureAltitudeFt: 4000, tempC: 20 }, highlight: "over-50-ft" }],
      ["takeoff-table", { showNotes: false, showLabels: false, highlightCell: { pressureAltitudeFt: 999, tempC: 5 } }],
    ];
    for (const [name, props] of variants) {
      const html = renderToStaticMarkup(<Diagram name={name} props={props} alt="variant" />);
      expect(html, name).not.toContain("NaN");
    }
  });

  it("puts the altimeter hands in the right place for 3,450 ft", () => {
    const html = renderToStaticMarkup(<Diagram name="altimeter" props={{ feet: 3450 }} alt="alt" />);
    expect(html).toContain("rotate(162 100 100)"); // 100 ft hand: 450 of 1,000
    expect(html).toContain("rotate(124.2 100 100)"); // 1,000 ft hand: 3,450 of 10,000
  });

  it("returns nothing for an unknown diagram", () => {
    expect(renderToStaticMarkup(<Diagram name="nope" alt="x" />)).toBe("");
  });
});

describe("the drag graph", () => {
  const draw = (props) => renderToStaticMarkup(<Diagram name="drag-curve" alt="x" {...props} />);

  it("marks the lowest drag when it teaches", () => {
    expect(draw({})).toContain("least total drag");
    expect(draw({})).toContain("--dg-good");
  });

  it("doesn't point at the answer when it is a question", () => {
    const html = draw({ hotspot: { selected: null, onSelect: () => {} } });
    expect(html).not.toContain("least total drag");
    expect(html).not.toContain("--dg-good");
  });
});

describe("performance drawings", () => {
  const html = (name, props) => renderToStaticMarkup(<Diagram name={name} props={props} alt="x" />);

  it("marks a loading point outside the envelope", () => {
    expect(html("cg-envelope", { points: [{ label: "Heavy", cgIn: 41, weightLb: 2600 }] })).toContain("Heavy (outside limits)");
    expect(html("cg-envelope", { points: [{ label: "Fine", cgIn: 41, weightLb: 2300 }] })).not.toContain("outside limits");
  });

  it("states the wind components in words", () => {
    const out = html("wind-components", { runwayHeadingDeg: 360, windDirDeg: 30, windKt: 20 });
    expect(out).toContain("Headwind 17 kt, crosswind 10 kt from the right");
    const tail = html("wind-components", { runwayHeadingDeg: 90, windDirDeg: 270, windKt: 8 });
    expect(tail).toContain("Tailwind 8 kt, no crosswind");
  });

  it("prints every takeoff table number and the example notice", () => {
    const out = html("takeoff-table", {});
    expect(out).toContain("2,405");
    expect(out).toContain("1,335");
    expect(out).toContain("Never use these numbers for a real flight");
  });
});
