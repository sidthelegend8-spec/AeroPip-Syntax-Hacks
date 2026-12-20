import { VISUALS } from "@/content/visuals";
import {
  AIRPORTS,
  CLASS_A_CEILING,
  CLASS_A_FLOOR,
  CONTROLLED_AREAS,
  TERRAIN,
  TRANSITION_AREA,
  WIDTH_NM,
  classEFloorAtNm,
  groundAtNm,
  xToNm,
} from "@/lib/airspace/explorer";
import { clamp, num, pathFrom, r2 } from "./geometry";
import { C, DiagramFrame, HotspotLayer, Label, targetList } from "./primitives";

/*
  Side view of the airspace classes, in the style of the FAA PHAK chapter 15 airspace profile.
  Every shape comes from the Airspace Explorer scene (src/lib/airspace/explorer.js), so the drawing
  and the explorer's answers always agree. Horizontal: 100 NM across 640 units. Vertical: not to
  scale; the lowest 5,000 ft are stretched so the 700 and 1,200 ft AGL layers are visible, and the
  band from 20,000 ft MSL to FL600 is cut out with a scale break.
*/

const T = VISUALS["airspace-profile"].targets;
const W = 640;
const H = 440;
const BOTTOM = H;

// Altitude (ft MSL) to y, piecewise linear.
const Y_STOPS = [
  [0, 392],
  [5000, 242],
  [CLASS_A_FLOOR, 84],
  [20000, 64],
  [CLASS_A_CEILING, 22],
];

export function altitudeToY(ft) {
  const f = clamp(ft, Y_STOPS[0][0], Y_STOPS[Y_STOPS.length - 1][0]);
  for (let i = 1; i < Y_STOPS.length; i++) {
    const [a1, y1] = Y_STOPS[i - 1];
    const [a2, y2] = Y_STOPS[i];
    if (f <= a2) return y1 + ((y2 - y1) * (f - a1)) / (a2 - a1);
  }
  return Y_STOPS[Y_STOPS.length - 1][1];
}

export const nmToPx = (nm) => (nm * W) / WIDTH_NM;
const P = ([nm, ft]) => [nmToPx(nm), altitudeToY(ft)];

const TA_CENTER = AIRPORTS[TRANSITION_AREA.airport].nm;
const TA_EDGES = [TA_CENTER - TRANSITION_AREA.radius, TA_CENTER + TRANSITION_AREA.radius];

/** Ground profile from a to b, in [nm, ft]. */
function groundPoints(a, b) {
  const xs = [a, ...TERRAIN.map(([x]) => x).filter((x) => x > a && x < b), b];
  return xs.map((x) => [x, groundAtNm(x)]);
}

/** Class E base from a to b, in [nm, ft], with vertical steps at the transition-area edges. */
function eFloorPoints(a, b) {
  const breaks = [...TERRAIN.map(([x]) => x), ...TA_EDGES].filter((x) => x > a && x < b);
  const xs = [...new Set([a, ...breaks, b])].sort((p, q) => p - q);
  const out = [];
  for (const x of xs) {
    const outside = groundAtNm(x) + 1200;
    if (x === TA_EDGES[0] && x > a) out.push([x, outside], [x, classEFloorAtNm(x)]);
    else if (x === TA_EDGES[1] && x < b) out.push([x, classEFloorAtNm(x)], [x, outside]);
    else out.push([x, classEFloorAtNm(x)]);
  }
  return out;
}

/** Outline of a Class B, C or D area (a stepped "wedding cake"), in [nm, ft]. */
function areaPoints(area, surfaceFloor) {
  const c = AIRPORTS[area.airport].nm;
  const outerFirst = [...area.parts].sort((p, q) => q.outer - p.outer);
  const innerFirst = [...outerFirst].reverse();
  const floorOf = (p) => (p.floor === "SFC" ? surfaceFloor : p.floor);
  const top = [
    ...outerFirst.flatMap((p) => [[c - p.outer, p.ceiling], [c - p.inner, p.ceiling]]),
    ...innerFirst.flatMap((p) => [[c + p.inner, p.ceiling], [c + p.outer, p.ceiling]]),
  ];
  const right = outerFirst.flatMap((p) => [[c + p.outer, floorOf(p)], [c + p.inner, floorOf(p)]]);
  const left = innerFirst.flatMap((p) => [[c - p.inner, floorOf(p)], [c - p.outer, floorOf(p)]]);
  return [...top, ...right, ...left];
}

// Surface footprints (where Class B, C or D reaches the ground) split Class G into pieces.
const SURFACE_SPANS = CONTROLLED_AREAS.flatMap((a) =>
  a.parts.filter((p) => p.floor === "SFC").map((p) => [AIRPORTS[a.airport].nm - p.outer, AIRPORTS[a.airport].nm + p.outer]),
).sort((p, q) => p[0] - q[0]);

const G_SPANS = (() => {
  const spans = [];
  let start = 0;
  for (const [a, b] of SURFACE_SPANS) {
    if (a > start) spans.push([start, a]);
    start = Math.max(start, b);
  }
  if (start < WIDTH_NM) spans.push([start, WIDTH_NM]);
  return spans;
})();

const toPath = (pts, close = true) => pathFrom(pts.map(P), close);

const G_PIECES = G_SPANS.map(([a, b]) => ({
  fill: toPath([...groundPoints(a, b), ...eFloorPoints(a, b).reverse()]),
  top: toPath(eFloorPoints(a, b), false),
}));

const AREAS = CONTROLLED_AREAS.map((area) => {
  const c = AIRPORTS[area.airport].nm;
  return {
    cls: area.cls,
    fill: toPath(areaPoints(area, groundAtNm(c))),
    // The part above the Class E base, used to outline Class E around it.
    aboveE: toPath(areaPoints(area, classEFloorAtNm(c))),
  };
});

const E_OUTLINE = [
  toPath([[0, CLASS_A_FLOOR], [WIDTH_NM, CLASS_A_FLOOR], ...eFloorPoints(0, WIDTH_NM).reverse()]),
  ...AREAS.map((a) => a.aboveE),
].join("");

const TERRAIN_PATH = `${pathFrom(groundPoints(0, WIDTH_NM).map(P))}L${W} ${BOTTOM - 16}Q${W} ${BOTTOM} ${W - 16} ${BOTTOM}L16 ${BOTTOM}Q0 ${BOTTOM} 0 ${BOTTOM - 16}Z`;

const Y_A_TOP = altitudeToY(CLASS_A_CEILING);
const Y_A_FLOOR = altitudeToY(CLASS_A_FLOOR);
const BREAK_Y = 44;
const zigPoints = (y) => {
  const pts = [[0, y]];
  for (let x = 0; x < W; x += 16) pts.push([x + 8, y - 3], [x + 16, y + 3]);
  return pts;
};
const BREAK_TOP = zigPoints(BREAK_Y - 4);
const BREAK_BOTTOM = zigPoints(BREAK_Y + 5);

const TINT = {
  A: { fill: C.line, stroke: C.navy },
  B: { fill: C.skySoft, stroke: C.sky },
  C: { fill: C.alertSoft, stroke: C.alert },
  D: { fill: C.successSoft, stroke: C.success, dash: "7 5" },
  E: { fill: C.white, stroke: C.lineStrong },
  G: { fill: C.amberSoft, stroke: C.amberInk },
};

const lkp = AIRPORTS.LKZ;
const grc = AIRPORTS.GRC;
const ald = AIRPORTS.ALD;
const bch = AIRPORTS.BCH;
const ceilingOf = (cls) => Math.max(...CONTROLLED_AREAS.find((a) => a.cls === cls).parts.map((p) => p.ceiling));

// Where each class is labelled (and where its identify marker sits).
const SPOTS = {
  "class-a": [nmToPx(50), 74],
  "class-b": [nmToPx(lkp.nm), altitudeToY(7500) + 5],
  "class-c": [nmToPx(grc.nm), altitudeToY(3400) + 5],
  "class-d": [nmToPx(ald.nm), altitudeToY(1650) + 5],
  "class-e": [nmToPx(76), altitudeToY(13000) + 5],
  "class-g": [nmToPx(32.5), (altitudeToY(groundAtNm(32.5)) + altitudeToY(classEFloorAtNm(32.5))) / 2 + 5],
};

const ANCHORS = Object.fromEntries(Object.entries(SPOTS).map(([id, [x, y]]) => [id, { point: [x, y - 5], marker: [x, y - 5] }]));

const ALTITUDE_FIGURES = [
  { text: "FL 600", x: 10, y: Y_A_TOP - 6, anchor: "start" },
  { text: "18,000 MSL", x: 10, y: Y_A_FLOOR - 5, anchor: "start" },
  { text: "10,000 MSL", x: nmToPx(lkp.nm), y: altitudeToY(ceilingOf("B")) - 6 },
  { text: "4,000 AGL", x: nmToPx(grc.nm), y: altitudeToY(ceilingOf("C")) - 6 },
  { text: "2,500 AGL", x: nmToPx(ald.nm), y: altitudeToY(ceilingOf("D")) - 6 },
  { text: "1,200 AGL", x: nmToPx(26), y: altitudeToY(1800) - 5 },
  { text: "700 AGL", x: nmToPx(bch.nm), y: altitudeToY(bch.elevationFt + TRANSITION_AREA.floorAgl) - 5 },
];

/** Control tower: a shaft with a glazed cab. */
function Tower({ x, y }) {
  return (
    <g>
      <path d={`M${r2(x - 2.5)} ${r2(y)}L${r2(x - 1.5)} ${r2(y - 14)}L${r2(x + 1.5)} ${r2(y - 14)}L${r2(x + 2.5)} ${r2(y)}Z`} fill={C.navy} />
      <path d={`M${r2(x - 5)} ${r2(y - 14)}L${r2(x + 5)} ${r2(y - 14)}L${r2(x + 6.5)} ${r2(y - 20)}L${r2(x - 6.5)} ${r2(y - 20)}Z`} fill={C.navy} />
      <rect x={r2(x - 4.5)} y={r2(y - 19)} width="9" height="3" fill={C.sky} />
      <rect x={r2(x - 7)} y={r2(y - 22.5)} width="14" height="2.5" rx="1" fill={C.navy} />
    </g>
  );
}

function Airplane({ x, y }) {
  return (
    <g transform={`translate(${r2(x)} ${r2(y)})`}>
      <path
        d="M-17 -2 L-20 -12 L-15 -12 L-9 -3.5 L7 -4 C12 -4 16 -2 18 0.5 C16 3 12 4 7 4 L-15 3 Z"
        fill={C.navy}
        stroke={C.white}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <path d="M-4 -1 L9 -1" stroke={C.sky} strokeWidth={2.4} strokeLinecap="round" />
    </g>
  );
}

export function AirspaceProfile({ highlight, showLabels = true, showAltitudes = true, aircraft, alt, hotspot }) {
  const active = hotspot?.selected ?? highlight;
  const activeCls = typeof active === "string" && active.startsWith("class-") ? active.slice(6).toUpperCase() : null;
  const labels = showLabels && !hotspot;

  const hasAircraft = aircraft && Number.isFinite(aircraft.x) && Number.isFinite(aircraft.altitudeFt);
  let plane = null;
  if (hasAircraft) {
    const nm = xToNm(num(aircraft.x, 0));
    const ground = groundAtNm(nm);
    const ft = clamp(Math.max(aircraft.altitudeFt, ground), 0, 20000);
    plane = { x: clamp(nmToPx(nm), 20, W - 20), gx: nmToPx(nm), y: altitudeToY(ft), gy: altitudeToY(ground) };
  }

  const outline = { stroke: C.navy, strokeWidth: 3.5, fill: "none", strokeLinejoin: "round" };

  return (
    <DiagramFrame viewBox={`0 0 ${W} ${H}`} alt={alt} hotspot={hotspot}>
      {/* Class E: the open background (also above FL600) */}
      <rect x="0" y="0" width={W} height={H} rx="16" fill={TINT.E.fill} />
      <rect x="0" y="0" width={W} height={H} rx="16" fill="none" stroke={C.line} />

      {/* Class G between the ground and the Class E base */}
      {G_PIECES.map((g, i) => (
        <g key={i}>
          <path d={g.fill} fill={TINT.G.fill} />
          <path d={g.top} fill="none" stroke={TINT.G.stroke} strokeWidth={1.5} />
        </g>
      ))}

      {/* Class B, C and D */}
      {AREAS.map((a) => (
        <path key={a.cls} d={a.fill} fill={TINT[a.cls].fill} stroke={TINT[a.cls].stroke} strokeWidth={2.2} strokeDasharray={TINT[a.cls].dash} strokeLinejoin="round" />
      ))}

      {/* Class A, with a scale break between 20,000 ft and FL600 */}
      <rect x="0" y={r2(Y_A_TOP)} width={W} height={r2(Y_A_FLOOR - Y_A_TOP)} fill={TINT.A.fill} />
      <path d={pathFrom([...BREAK_TOP, ...[...BREAK_BOTTOM].reverse()], true)} fill={C.white} />
      <path d={pathFrom(BREAK_TOP)} fill="none" stroke={C.inkMuted} strokeWidth={1.2} />
      <path d={pathFrom(BREAK_BOTTOM)} fill="none" stroke={C.inkMuted} strokeWidth={1.2} />
      <line x1="0" y1={r2(Y_A_TOP)} x2={W} y2={r2(Y_A_TOP)} stroke={C.navy} strokeWidth={1.5} />
      <line x1="0" y1={r2(Y_A_FLOOR)} x2={W} y2={r2(Y_A_FLOOR)} stroke={C.navy} strokeWidth={1.5} />

      {/* Highlight */}
      {activeCls === "A" && <rect x="1.75" y={r2(Y_A_TOP)} width={W - 3.5} height={r2(Y_A_FLOOR - Y_A_TOP)} {...outline} />}
      {activeCls === "E" && <path d={E_OUTLINE} {...outline} />}
      {activeCls === "G" && G_PIECES.map((g, i) => <path key={i} d={g.fill} {...outline} />)}
      {["B", "C", "D"].includes(activeCls) && <path d={AREAS.find((a) => a.cls === activeCls).fill} {...outline} />}

      {/* Ground and airports */}
      <path d={TERRAIN_PATH} fill={C.navy} />
      {Object.values(AIRPORTS).map((ap) => {
        const x = nmToPx(ap.nm);
        const y = altitudeToY(ap.elevationFt);
        return (
          <g key={ap.id}>
            <rect x={r2(x - 10)} y={r2(y - 1.5)} width="20" height="4" rx="1" fill={C.cloud} />
            {ap.towered && <Tower x={x + 15} y={y} />}
            <Label x={x} y={y + 24} size={13} color={C.cloud} halo={null}>
              {ap.name}
            </Label>
            <Label x={x} y={y + 40} size={13} color={C.cloud} halo={null} weight={500} mono>
              {`${ap.id} ${ap.elevationFt.toLocaleString("en-US")} ft`}
            </Label>
          </g>
        );
      })}

      {showAltitudes &&
        ALTITUDE_FIGURES.map((f) => (
          <Label key={f.text} x={f.x} y={f.y} size={13} anchor={f.anchor ?? "middle"} color={C.inkSoft} weight={600}>
            {f.text}
          </Label>
        ))}

      <Label x={W - 10} y={Y_A_TOP - 6} size={13} anchor="end" color={C.inkSoft} weight={600}>
        Not to scale
      </Label>

      {labels &&
        Object.entries(SPOTS).map(([id, [x, y]]) => {
          const cls = id.slice(6).toUpperCase();
          const emphasis = activeCls === cls;
          const color = emphasis ? C.skyInk : C.navy;
          // The Class D area is narrow, so its label is stacked.
          if (cls === "D") {
            return (
              <g key={id}>
                <Label x={x} y={y - 12} size={13} weight={700} color={color}>
                  Class
                </Label>
                <Label x={x} y={y + 6} size={18} weight={700} color={color}>
                  D
                </Label>
              </g>
            );
          }
          return (
            <Label key={id} x={x} y={y} size={cls === "G" ? 13 : 15} weight={700} color={color}>
              {`Class ${cls}`}
            </Label>
          );
        })}

      {plane && (
        <g>
          <line x1={r2(plane.gx)} y1={r2(plane.y + 5)} x2={r2(plane.gx)} y2={r2(plane.gy)} stroke={C.navy} strokeWidth={1.4} strokeDasharray="3 3" />
          <circle cx={r2(plane.gx)} cy={r2(plane.gy)} r="3" fill={C.amber} stroke={C.navy} strokeWidth={1.2} />
          <Airplane x={plane.x} y={plane.y} />
        </g>
      )}

      {hotspot && <HotspotLayer targets={targetList(T, ANCHORS)} hotspot={hotspot} r={14} hit={22} />}
    </DiagramFrame>
  );
}
