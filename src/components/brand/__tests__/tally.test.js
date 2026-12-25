import { existsSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { StalledScene, TaxiingScene } from "@/components/problems/scenes";
import { PICTURES } from "@/lib/tally/pictures";
import { TALLY_STAGES } from "@/lib/tally/stage";
import { PipOn, Tally } from "../Tally";

const html = (element) => renderToStaticMarkup(element);
const svg = (props) => html(<svg><PipOn {...props} /></svg>);

describe("Pip's pictures", () => {
  for (const [stage, { id }] of TALLY_STAGES.entries()) {
    it(`has both pictures of the ${id} stage, and they are quick to load`, () => {
      for (const [name, most] of [[id, 40_000], [`${id}-taxi`, 16_000]]) {
        const file = `public${PICTURES}/${name}.webp`;
        expect(existsSync(file), file).toBe(true);
        expect(statSync(file).size, file).toBeLessThan(most);
      }
      expect(html(<Tally stage={stage} />)).toContain(`${PICTURES}/${id}.webp`);
      expect(svg({ stage })).toContain(`href="${PICTURES}/${id}-taxi.webp"`);
    });
  }

  it("has words when the picture means something, and stays silent when it is decoration", () => {
    expect(html(<Tally stage={1} title="Pip, a trainer" />)).toContain('alt="Pip, a trainer"');
    expect(html(<Tally stage={1} />)).toContain('alt=""');
  });

  it("shows a locked stage as a flat shape, never the picture itself", () => {
    const locked = html(<Tally stage={6} silhouette title="Airliner, locked" />);
    expect(locked).not.toContain("<img");
    expect(locked).toMatch(/role="img" aria-label="Airliner, locked"/);
    expect(locked).toContain("mask-image");
  });

  it("draws the first stage when it is given one that doesn't exist", () => {
    expect(html(<Tally stage={99} />)).toContain("paper.webp");
  });
});

describe("Pip on the ground", () => {
  it("turns its propellers only while it moves", () => {
    const blades = (props) => svg(props).split("<path").length - 1;
    expect(TALLY_STAGES.map((_, stage) => blades({ stage }))).toEqual([0, 1, 1, 1, 1, 0, 0, 0]);
    expect(svg({ stage: 1, turning: "animate-prop-run" })).toContain("animate-prop-run");
    expect(svg({ stage: 1 })).not.toContain("animate-");
  });

  it("stands on its wheels, except the paper plane, which glides just above the ground", () => {
    const drop = (stage) => Number(svg({ stage }).match(/translate\(-120 -([\d.]+)\)/)[1]);
    expect(drop(0)).toBeGreaterThan(100); // its lowest point is at 84
    expect(drop(0)).toBeLessThan(110);
  });

  it("needs no network on the screen for a crash, because the network may be what broke", () => {
    expect(html(<StalledScene />)).toContain("data:image/webp;base64,");
    expect(html(<StalledScene />)).not.toContain(PICTURES);
    expect(html(<TaxiingScene />)).toContain(PICTURES);
  });
});
