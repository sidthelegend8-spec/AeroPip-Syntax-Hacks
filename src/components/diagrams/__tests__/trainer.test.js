import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { VISUALS } from "@/content/visuals";
import { PARTS, SIDE, TOP } from "../airplane";
import { Diagram } from "../index";
import { TRAINER } from "../trainer";

const outline = (d) => {
  const [first, ...rest] = [...d.matchAll(/(-?[\d.]+) ?(-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);
  return rest.reduce((pts, [dx, dy]) => [...pts, [pts.at(-1)[0] + dx, pts.at(-1)[1] + dy]], [first]);
};
const inside = ([x, y], pts) =>
  pts.reduce((hit, [x1, y1], i) => {
    const [x2, y2] = pts[(i + 1) % pts.length];
    return y1 > y !== y2 > y && x < x1 + ((x2 - x1) * (y - y1)) / (y2 - y1) ? !hit : hit;
  }, false);

for (const [name, view, { center, size, anchors, labels }] of [
  ["aircraft-side", "side", SIDE],
  ["aircraft-top", "top", TOP],
]) {
  describe(`the ${view} view of the trainer`, () => {
    const { targets } = VISUALS[name];
    const shapes = (id) => TRAINER[view].filter(([part]) => PARTS[id].includes(part)).map(([, d]) => outline(d));

    it("marks every part where that part is drawn", () => {
      for (const [id, { point }] of [...Object.entries(anchors), ...Object.entries(labels).filter(([id]) => PARTS[id])]) {
        expect(shapes(id).some((s) => inside([point[0] - center[0], point[1] - center[1]], s)), `${view}: ${id}`).toBe(true);
      }
      expect(Object.keys(anchors)).toEqual(targets);
    });

    it("keeps markers whole, and far enough apart to tap", () => {
      const spots = Object.values(anchors).map((a) => a.marker);
      spots.forEach(([x, y], i) => {
        expect(Math.min(x, y, size[0] - x, size[1] - y), targets[i]).toBeGreaterThanOrEqual(24);
        for (const [x2, y2] of spots.slice(i + 1)) expect(Math.hypot(x - x2, y - y2)).toBeGreaterThanOrEqual(56);
      });
    });

    it("fits inside its frame", () => {
      for (const [part, d] of TRAINER[view]) {
        for (const [x, y] of outline(d)) {
          expect(x + center[0] > 8 && x + center[0] < size[0] - 8 && y + center[1] > 8 && y + center[1] < size[1] - 8, part).toBe(true);
        }
      }
    });

    it("lights up each part, and only when asked", () => {
      const lit = (highlight) => renderToStaticMarkup(<Diagram name={name} alt="x" props={{ highlight }} />).split('stroke="var(--dg-main)"').length - 1;
      expect(lit()).toBe(0);
      for (const id of targets) expect(lit(id), id).toBe(shapes(id).length);
    });
  });
}

it("raises the aileron on the side the airplane rolls to", () => {
  const roll = (deflect) => renderToStaticMarkup(<Diagram name="aircraft-top" alt="x" props={{ deflect }} />);
  const fill = (html, part) => html.match(new RegExp(`fill="([^"]+)"[^>]*data-part="${part}"`))?.[1];
  const [up, down] = ["var(--dg-ink)", "var(--dg-second)"];
  expect([fill(roll("roll-left"), "aileron-left"), fill(roll("roll-left"), "aileron-right")]).toEqual([up, down]);
  expect([fill(roll("roll-right"), "aileron-left"), fill(roll("roll-right"), "aileron-right")]).toEqual([down, up]);
});
