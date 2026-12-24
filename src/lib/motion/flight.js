// Turns a flight path into CSS keyframes, so the takeoff and the home page opening run without any script.
// A path is a start point followed by cubic curves: [[x, y], [[x1, y1], [x2, y2], [x, y]], ...].

const r = (n, digits = 1) => Number(n.toFixed(digits));
const lerp = (a, b, t) => a + (b - a) * t;

function bezier(p0, [p1, p2, p3], t) {
  const u = 1 - t;
  return [0, 1].map((i) => u ** 3 * p0[i] + 3 * u ** 2 * t * p1[i] + 3 * u * t ** 2 * p2[i] + t ** 3 * p3[i]);
}

/** The path as an SVG `d`. */
export function pathData([start, ...curves]) {
  return `M${start.join(" ")}${curves.map((c) => ` C${c.map((p) => p.join(" ")).join(", ")}`).join("")}`;
}

/** Returns `at(share)`: the point a given share (0 to 1) of the way along, by distance. */
export function measure([start, ...curves], steps = 120) {
  const points = [{ p: start, d: 0 }];
  let from = start;
  for (const curve of curves) {
    for (let i = 1; i <= steps; i += 1) {
      const p = bezier(from, curve, i / steps);
      const last = points.at(-1);
      points.push({ p, d: last.d + Math.hypot(p[0] - last.p[0], p[1] - last.p[1]) });
    }
    from = curve[2];
  }
  const length = points.at(-1).d;
  const at = (share) => {
    const d = Math.min(1, Math.max(0, share)) * length;
    const i = Math.max(1, points.findIndex((q) => q.d >= d));
    const [a, b] = [points[i - 1], points[i]];
    const t = b.d === a.d ? 0 : (d - a.d) / (b.d - a.d);
    return [lerp(a.p[0], b.p[0], t), lerp(a.p[1], b.p[1], t)];
  };
  return { length, at };
}

/** The direction of travel in degrees: 0 flies right, -90 flies straight up the page. */
export function heading({ at, length }, share) {
  const gap = 3 / length;
  const [a, b] = [at(share - gap), at(share + gap)];
  return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
}

/** `@keyframes name` from a function of the frame's share of the time (0 to 1). */
export function keyframes(name, frames, styleAt) {
  const body = Array.from({ length: frames + 1 }, (_, i) => {
    const style = Object.entries(styleAt(i / frames)).map(([k, v]) => `${k}:${v}`);
    return `${r((i / frames) * 100, 2)}%{${style.join(";")}}`;
  });
  return `@keyframes ${name}{${body.join("")}}`;
}

export { r as round };
