// Small, pure geometry helpers shared by the diagram components.
// Every coordinate that reaches the markup is rounded to 2 decimals so server and
// client renders match exactly even if two JS engines differ in the last bit of Math.sin.

export const r2 = (n) => Math.round(n * 100) / 100;
export const rad = (d) => (d * Math.PI) / 180;
export const deg = (r) => (r * 180) / Math.PI;
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const num = (v, fallback) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
export const norm360 = (d) => ((d % 360) + 360) % 360;

// Dial / compass convention: 0 deg = 12 o'clock, angles grow clockwise.
export function polar(cx, cy, r, angleDeg) {
  const a = rad(angleDeg);
  return [r2(cx + r * Math.sin(a)), r2(cy - r * Math.cos(a))];
}

// Arc along a dial from startDeg to endDeg (clockwise when endDeg > startDeg).
export function arcPath(cx, cy, r, startDeg, endDeg) {
  const [x1, y1] = polar(cx, cy, r, startDeg);
  const [x2, y2] = polar(cx, cy, r, endDeg);
  const sweep = endDeg - startDeg;
  const large = Math.abs(sweep) > 180 ? 1 : 0;
  const flag = sweep >= 0 ? 1 : 0;
  return `M${x1} ${y1}A${r2(r)} ${r2(r)} 0 ${large} ${flag} ${x2} ${y2}`;
}

export function pathFrom(points, close = false) {
  if (!points.length) return "";
  const d = points.map(([x, y], i) => `${i ? "L" : "M"}${r2(x)} ${r2(y)}`).join("");
  return close ? `${d}Z` : d;
}

// Catmull-Rom spline through the points, emitted as cubic Beziers.
export function smoothPath(points, close = false) {
  const n = points.length;
  if (n < 2) return "";
  const get = (i) => (close ? points[(i + n) % n] : points[clamp(i, 0, n - 1)]);
  let d = `M${r2(points[0][0])} ${r2(points[0][1])}`;
  const segs = close ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${r2(c1x)} ${r2(c1y)} ${r2(c2x)} ${r2(c2y)} ${r2(p2[0])} ${r2(p2[1])}`;
  }
  return close ? `${d}Z` : d;
}

// Rotate a point about an origin by angleDeg using SVG screen convention (positive = clockwise).
export function rotatePoint([x, y], [ox, oy], angleDeg) {
  const a = rad(angleDeg);
  const dx = x - ox;
  const dy = y - oy;
  return [ox + dx * Math.cos(a) - dy * Math.sin(a), oy + dx * Math.sin(a) + dy * Math.cos(a)];
}

// Three-digit aviation heading: 0 is written as 360.
export function fmtHeading(d) {
  let v = Math.round(norm360(d));
  if (v === 0 || v === 360) v = 360;
  return String(v).padStart(3, "0");
}

// Unit vector for a true direction (north up, east right) in SVG coordinates.
export function bearingVector(dirDeg) {
  const a = rad(dirDeg);
  return [Math.sin(a), -Math.cos(a)];
}
