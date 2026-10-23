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
