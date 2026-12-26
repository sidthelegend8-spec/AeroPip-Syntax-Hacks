import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { forcesFor } from "@/lib/forces-model";
import { FORCE_INFO, FourForcesExplorer, PICTURE, arrowFor } from "../FourForcesExplorer";

const MARGIN = 4;
const LETTER = { height: 14, width: 11 }; // generous, for the labels' 17-unit bold type

describe("FourForcesExplorer", () => {
  it("keeps every arrow and its label inside the picture at every setting", () => {
    const cut = new Set();
    for (let power = 0; power <= 100; power += 5) {
      for (let angleOfAttack = 0; angleOfAttack <= 18; angleOfAttack += 1) {
        const state = forcesFor({ power, angleOfAttack });
        for (const id of Object.keys(FORCE_INFO)) {
          const { tip, label } = arrowFor(id, state[id]);
          const [x, y, anchor] = label;
          const width = FORCE_INFO[id].label.length * LETTER.width;
          const left = anchor === "end" ? x - width : x;
          const xs = [tip[0], left, left + width];
          const ys = [tip[1], y - LETTER.height, y];
          const fits =
            Math.min(...xs) >= MARGIN && Math.max(...xs) <= PICTURE.width - MARGIN && Math.min(...ys) >= MARGIN && Math.max(...ys) <= PICTURE.height - MARGIN;
          if (!fits) cut.add(`${id} at ${angleOfAttack}°`);
        }
      }
    }
    expect([...cut]).toEqual([]);
  });

  it("keeps the note off the picture, where the lift arrow would run through it", () => {
    const html = renderToStaticMarkup(<FourForcesExplorer />);
    const note = html.match(/<p class="([^"]*)">Simplified conceptual model\. Not a flight simulator\.<\/p>/);
    expect(note[1]).not.toContain("absolute");
  });
});
