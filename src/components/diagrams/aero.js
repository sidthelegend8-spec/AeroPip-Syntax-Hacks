import { VISUALS } from "@/content/visuals";
import { clamp, num, pathFrom, r2, rad, rotatePoint, smoothPath } from "./geometry";
import { Arrow, C, Callout, DiagramFrame, HotspotLayer, Label, targetList } from "./primitives";

/* ------------------------------------------------------------------ */
/* Airfoil: a NACA 4-digit style cambered section (4% camber, 13% thick) */
/* ------------------------------------------------------------------ */

const LE = [150, 150];
const CHORD = 360;
const PIVOT = [LE[0] + CHORD * 0.25, LE[1]];

function nacaSurface(m = 0.04, p = 0.4, t = 0.13, n = 40) {
  const upper = [];
  const lower = [];
  for (let i = 0; i <= n; i++) {
    const x = (1 - Math.cos((i / n) * Math.PI)) / 2;
    const yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x ** 2 + 0.2843 * x ** 3 - 0.1036 * x ** 4);
    const yc = x < p ? (m / p ** 2) * (2 * p * x - x ** 2) : (m / (1 - p) ** 2) * (1 - 2 * p + 2 * p * x - x ** 2);
    const dyc = x < p ? ((2 * m) / p ** 2) * (p - x) : ((2 * m) / (1 - p) ** 2) * (p - x);
    const th = Math.atan(dyc);
    upper.push([LE[0] + (x - yt * Math.sin(th)) * CHORD, LE[1] - (yc + yt * Math.cos(th)) * CHORD]);
    lower.push([LE[0] + (x + yt * Math.sin(th)) * CHORD, LE[1] - (yc - yt * Math.cos(th)) * CHORD]);
  }
  return { upper, lower };
}

const BASE = nacaSurface();

function interpY(points, x) {
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    if ((x >= x0 && x <= x1) || (x >= x1 && x <= x0)) {
      const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
      return y0 + t * (y1 - y0);
    }
  }
  return null;
}

export function Airfoil({ angleOfAttack = 4, showFlow = false, showLabels = false, highlight, alt, hotspot }) {
  const aoa = clamp(num(angleOfAttack, 4), -4, 20);
  const rot = (pt) => rotatePoint(pt, PIVOT, aoa);
  const upper = BASE.upper.map(rot);
  const lower = BASE.lower.map(rot);
  const outline = pathFrom([...upper, ...[...lower].reverse()], true);
  const le = rot(LE);
  const te = rot([LE[0] + CHORD, LE[1]]);
  const active = hotspot?.selected ?? highlight;
  const upperSorted = [...upper].sort((a, b) => a[0] - b[0]);
  const lowerSorted = [...lower].sort((a, b) => a[0] - b[0]);

  const streamlines = showFlow
    ? [-92, -56, -26, 30, 66].map((h) => {
        const above = h < 0;
        const downwash = Math.tan(rad(aoa * 0.55 + 4)) * Math.exp(-Math.abs(h) / 140);
        const pts = [];
        for (let x = 24; x <= 624; x += 20) {
          let y = LE[1] + h;
          if (x > te[0]) y += (x - te[0]) * downwash + (te[1] - LE[1]) * 0.6 * Math.exp(-Math.abs(h) / 60);
          const surf = interpY(above ? upperSorted : lowerSorted, x);
          if (surf != null) {
            const margin = 10 + Math.abs(h) * 0.55;
            y = above ? Math.min(y, surf - margin) : Math.max(y, surf + margin);
          }
          pts.push([x, y]);
        }
        return smoothPath(pts);
      })
    : [];

  // Angle-of-attack arc between the relative wind (horizontal) and the chord line, drawn at the leading edge.
  const chordDir = [(le[0] - te[0]) / CHORD, (le[1] - te[1]) / CHORD];
  const arcR = 86;
  const arcEnd = [le[0] + chordDir[0] * arcR, le[1] + chordDir[1] * arcR];

  const anchors = {
    "leading-edge": { point: le, marker: [le[0] - 30, le[1] - 52] },
    "trailing-edge": { point: te, marker: [te[0] + 44, te[1] - 30] },
    "chord-line": { point: rot([LE[0] + CHORD * 0.62, LE[1]]), marker: [rot([LE[0] + CHORD * 0.62, LE[1]])[0] + 20, 236] },
    "upper-camber": { point: upper[18], marker: [upper[18][0] + 10, 52] },
    "relative-wind": { point: [76, 262], marker: [40, 216] },
  };
  const labels = {
    "leading-edge": { point: le, label: [le[0] - 34, le[1] - 58], text: "Leading edge" },
    "trailing-edge": { point: te, label: [te[0] + 38, te[1] - 40], text: "Trailing edge" },
    "chord-line": { point: anchors["chord-line"].point, label: [anchors["chord-line"].point[0] + 30, 240], text: "Chord line" },
    "upper-camber": { point: upper[18], label: [upper[18][0] + 20, 46], text: "Camber (curved upper surface)" },
  };

  return (
    <DiagramFrame viewBox="0 0 640 300" alt={alt} hotspot={hotspot}>
      {streamlines.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={C.main} strokeWidth={1.8} opacity={0.75} />
      ))}
      <path d={outline} fill={active === "upper-camber" ? C.mainFill : C.paper} stroke={active === "upper-camber" ? C.main : C.ink} strokeWidth={active === "upper-camber" ? 3.2 : 2.4} strokeLinejoin="round" />
      <line x1={r2(le[0])} y1={r2(le[1])} x2={r2(te[0])} y2={r2(te[1])} stroke={active === "chord-line" ? C.main : C.muted} strokeWidth={active === "chord-line" ? 3 : 1.6} strokeDasharray="8 6" />
      {active === "leading-edge" && <circle cx={r2(le[0])} cy={r2(le[1])} r="10" fill="none" stroke={C.main} strokeWidth={3} />}
      {active === "trailing-edge" && <circle cx={r2(te[0])} cy={r2(te[1])} r="10" fill="none" stroke={C.main} strokeWidth={3} />}

      {/* relative wind */}
      {[226, 262].map((y, i) => (
        <Arrow key={y} from={[20 + i * 14, y]} to={[110 + i * 14, y]} color={active === "relative-wind" ? C.main : C.ink} width={active === "relative-wind" ? 3.5 : 2.4} head={11} />
      ))}
      <Label x={132} y={290} anchor="start" size={13} color={active === "relative-wind" ? C.mainText : C.soft} weight={active === "relative-wind" ? 700 : 600}>
        Relative wind
      </Label>

      {Math.abs(aoa) >= 1 && (
        <g>
          <line x1={r2(le[0])} y1={r2(le[1])} x2={r2(le[0] - arcR - 24)} y2={r2(le[1])} stroke={C.ink} strokeWidth={1.4} strokeDasharray="3 4" />
          <line x1={r2(le[0])} y1={r2(le[1])} x2={r2(le[0] + chordDir[0] * (arcR + 24))} y2={r2(le[1] + chordDir[1] * (arcR + 24))} stroke={C.muted} strokeWidth={1.4} strokeDasharray="8 6" />
          <path d={`M${r2(le[0] - arcR)} ${r2(le[1])} A${arcR} ${arcR} 0 0 ${aoa > 0 ? 1 : 0} ${r2(arcEnd[0])} ${r2(arcEnd[1])}`} fill="none" stroke={C.secondText} strokeWidth={2.2} />
          <Label x={le[0] - arcR - 14} y={le[1] - (aoa > 0 ? 8 : -20)} anchor="end" size={15} weight={700} color={C.secondText}>
            {`α ${Math.round(aoa)}°`}
          </Label>
        </g>
      )}

      {showLabels && !hotspot && Object.entries(labels).map(([id, l]) => <Callout key={id} at={l} label={l.text} emphasis={highlight === id} />)}
      {hotspot && <HotspotLayer targets={targetList(VISUALS.airfoil.targets, anchors)} hotspot={hotspot} r={15} hit={26} />}
    </DiagramFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Drag curve                                                          */
/* ------------------------------------------------------------------ */

export function DragCurve({ highlight, alt, hotspot }) {
  const ox = 70;
  const oy = 270;
  const X = (v) => ox + ((v - 0.5) / 1.45) * 420;
  const Y = (d) => oy - (d / 2.1) * 230;
  const parasite = (v) => 0.5 * v * v;
  const induced = (v) => 0.5 / (v * v);
  const sample = (fn) => {
    const pts = [];
    for (let v = 0.56; v <= 1.92; v += 0.04) pts.push([X(v), Y(fn(v))]);
    return smoothPath(pts);
  };
  const active = hotspot?.selected ?? highlight;
  const w = (id) => (active === id ? 5 : 3);
  const op = (id) => (active && active !== id && active !== "ld-max" ? 0.35 : 1);
  const ld = [X(1), Y(1)];
  const anchors = {
    parasite: { point: [X(1.62), Y(parasite(1.62))], marker: [X(1.62) + 34, Y(parasite(1.62)) + 22] },
    induced: { point: [X(0.68), Y(induced(0.68))], marker: [X(0.68) - 28, Y(induced(0.68)) - 6] },
    total: { point: [X(1.5), Y(parasite(1.5) + induced(1.5))], marker: [X(1.5) - 30, Y(parasite(1.5) + induced(1.5)) - 26] },
    "ld-max": { point: ld, marker: [ld[0], ld[1] + 48] },
  };
  return (
    <DiagramFrame viewBox="0 0 540 320" alt={alt} hotspot={hotspot}>
      <Arrow from={[ox, oy]} to={[510, oy]} color={C.ink} width={2} head={10} />
      <Arrow from={[ox, oy]} to={[ox, 22]} color={C.ink} width={2} head={10} />
      <Label x={505} y={oy + 26} anchor="end" size={14}>
        Airspeed
      </Label>
      <Label x={ox - 14} y={36} anchor="end" size={14}>
        Drag
      </Label>
      <path d={sample(induced)} fill="none" stroke={C.second} strokeWidth={w("induced")} opacity={op("induced")} strokeLinecap="round" />
      <path d={sample(parasite)} fill="none" stroke={C.main} strokeWidth={w("parasite")} opacity={op("parasite")} strokeLinecap="round" />
      <path d={sample((v) => parasite(v) + induced(v))} fill="none" stroke={C.ink} strokeWidth={w("total")} opacity={op("total")} strokeLinecap="round" />
      {/* In a question every point looks the same, so the picture doesn't point at the answer. */}
      {hotspot &&
        Object.entries(anchors).map(([id, { point, marker }]) => (
          <g key={id}>
            <line x1={point[0]} y1={point[1]} x2={marker[0]} y2={marker[1]} stroke={C.muted} strokeWidth={1.4} />
            <circle cx={point[0]} cy={point[1]} r={4.5} fill={C.ink} />
          </g>
        ))}
      {!hotspot && (
        <>
          <line x1={ld[0]} y1={ld[1]} x2={ld[0]} y2={oy} stroke={C.good} strokeWidth={1.6} strokeDasharray="4 5" />
          <circle cx={ld[0]} cy={ld[1]} r={active === "ld-max" ? 9 : 7} fill={C.good} stroke={C.paper} strokeWidth={2} />
          <Label x={X(1.9) - 4} y={Y(parasite(1.9)) + 26} anchor="end" size={13} color={C.mainText}>
            Parasite drag
          </Label>
          <Label x={X(0.6) + 14} y={Y(induced(0.6)) + 4} anchor="start" size={13} color={C.secondText}>
            Induced drag
          </Label>
          <Label x={X(1.82)} y={Y(parasite(1.82) + induced(1.82)) - 12} anchor="end" size={13}>
            Total drag
          </Label>
          <Label x={ld[0] + 12} y={ld[1] + 30} anchor="start" size={13} color={C.good} weight={700}>
            L/D max (least total drag)
          </Label>
        </>
      )}
      {hotspot && <HotspotLayer targets={targetList(VISUALS["drag-curve"].targets, anchors)} hotspot={hotspot} r={14} hit={24} />}
    </DiagramFrame>
  );
}
