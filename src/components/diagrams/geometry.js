/** A number, or the fallback when a lesson leaves it out. */
export const num = (value, fallback) => (Number.isFinite(value) ? value : fallback);

export const r2 = (value) => Math.round(value * 100) / 100;

/** SVG path data through a list of [x, y]. */
export const pathFrom = (points, closed = false) => `M${points.map(([x, y]) => `${r2(x)} ${r2(y)}`).join("L")}${closed ? "Z" : ""}`;

/** The two back corners of an arrowhead whose tip is `to`, and the point where the line should stop. */
export function arrowHead(from, to, size) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const length = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / length, dy / length];
  const base = [to[0] - ux * size, to[1] - uy * size];
  const half = size * 0.45;
  return { neck: base, corners: [[base[0] - uy * half, base[1] + ux * half], [base[0] + uy * half, base[1] - ux * half]] };
}
