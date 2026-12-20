import { VISUALS } from "@/content/visuals";
import { clamp, pathFrom, r2, smoothPath } from "./geometry";
import { Arrow, C, Callout, DiagramFrame, HotspotLayer, Label, targetList } from "./primitives";

/* ------------------------------------------------------------------ */
/* Shared helpers                                                       */
/* ------------------------------------------------------------------ */

const unit = ([x, y]) => {
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};

/** Dense points along the same Catmull-Rom curve smoothPath draws (open curves only). */
function sampleSmooth(points, perSeg = 24) {
  const n = points.length;
  const get = (i) => points[clamp(i, 0, n - 1)];
  const out = [points[0]];
  for (let i = 0; i < n - 1; i++) {
    const [p0, p1, p2, p3] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    for (let k = 1; k <= perSeg; k++) {
      const t = k / perSeg;
      const u = 1 - t;
      const b = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      out.push([0, 1].map((j) => b[0] * p1[j] + b[1] * c1[j] + b[2] * c2[j] + b[3] * p2[j]));
    }
  }
  return out;
}

/** Walk a sampled curve by arc length: at(s) gives the point and unit tangent s px from the start. */
function curveWalker(samples) {
  const cum = [0];
  for (let i = 1; i < samples.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(samples[i][0] - samples[i - 1][0], samples[i][1] - samples[i - 1][1]));
  }
  const total = cum[cum.length - 1];
  const at = (s) => {
    const d = clamp(s, 0, total);
    let i = 1;
    while (i < cum.length - 1 && cum[i] < d) i++;
    const a = samples[i - 1];
    const b = samples[i];
    const f = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    return { p: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], t: unit([b[0] - a[0], b[1] - a[1]]) };
  };
  return { total, at };
}

/** y of a sampled curve at x (samples run left to right or right to left). */
function yAtX(samples, x) {
  for (let i = 1; i < samples.length; i++) {
    const [x1, y1] = samples[i - 1];
    const [x2, y2] = samples[i];
    if ((x - x1) * (x - x2) <= 0) return x1 === x2 ? y1 : y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
  }
  return samples[samples.length - 1][1];
}

/** The curve smoothPath draws, without its opening move, to continue another path. */
const curveTail = (points) => {
  const d = smoothPath(points);
  return d.slice(d.indexOf("C"));
};

function shapeEl(part, key) {
  if (part.c) return <circle key={key} cx={part.c[0]} cy={part.c[1]} r={part.c[2]} />;
  if (part.e) return <ellipse key={key} cx={part.e[0]} cy={part.e[1]} rx={part.e[2]} ry={part.e[3]} />;
  if (part.rect) return <rect key={key} x={part.rect[0]} y={part.rect[1]} width={part.rect[2]} height={part.rect[3]} rx={part.rect[4] ?? 0} />;
  return <path key={key} d={part.d} />;
}

/**
 * A cloud drawn as the union of simple shapes with one clean outline: every shape is painted
 * in the outline color with a double-width stroke, then filled again on top.
 */
function CloudShape({ parts, on, fill = C.white, outline = C.navy, width = 2 }) {
  const stroke = on ? C.sky : outline;
  const w = on ? 3 : width;
  return (
    <g>
      <g fill={stroke} stroke={stroke} strokeWidth={w * 2} strokeLinejoin="round">
        {parts.map(shapeEl)}
      </g>
      <g fill={on ? C.skySoft : fill}>{parts.map(shapeEl)}</g>
    </g>
  );
}

/** Rain as short slanted dashes in columns from top(x) down to the ground. */
function rainPath({ x0, x1, step, top, bottom, len, gap }) {
  let d = "";
  let col = 0;
  for (let x = x0; x <= x1; x += step, col++) {
    for (let y = top(x) + (col % 2) * ((len + gap) / 2); y + len <= bottom; y += len + gap) {
      d += `M${r2(x)} ${r2(y)}l${r2(-len * 0.3)} ${len}`;
    }
  }
  return d;
}

/* ------------------------------------------------------------------ */
/* Surface analysis: fictional map, Northern Hemisphere                 */
/* ------------------------------------------------------------------ */

// Pressure centers and their closed isobars, innermost first: [rx, ry, hectopascals].
const LOW = { c: [404, 146], rings: [[44, 36, "1000"], [84, 66, "1004"], [128, 100, "1008"]] };
const HIGH = { c: [146, 226], rings: [[46, 36, "1020"], [88, 70, "1016"]] };
// Isobars are gently irregular ovals: one radius factor every 30 degrees, shared by every ring of a
// center so the rings stay evenly nested.
const WOBBLE = [1, 1.03, 1.05, 1.02, 0.97, 0.95, 0.98, 1.03, 1.05, 1.01, 0.96, 0.98];

function ringPoint([cx, cy], rx, ry, deg) {
  const a = (((deg % 360) + 360) % 360) / 30;
  const i = Math.floor(a);
  const f = WOBBLE[i % 12] + (WOBBLE[(i + 1) % 12] - WOBBLE[i % 12]) * (a - i);
  const t = (deg * Math.PI) / 180;
  return [cx + rx * f * Math.cos(t), cy + ry * f * Math.sin(t)];
}

const ringPath = (c, rx, ry) => smoothPath(Array.from({ length: 12 }, (_, k) => ringPoint(c, rx, ry, k * 30)), true);

// The open isobar between the two systems (1012 hPa).
const OPEN_ISOBAR = [[196, -4], [232, 70], [250, 150], [268, 222], [286, 300], [326, 404]];

// Both fronts leave the low just below and right of the L.
const FRONT_START = [414, 160];
const COLD_FRONT = [FRONT_START, [402, 204], [378, 252], [342, 300], [300, 346], [262, 382]];
const WARM_FRONT = [FRONT_START, [452, 168], [500, 186], [548, 214], [600, 250]];
const COLD_WALK = curveWalker(sampleSmooth(COLD_FRONT));
const WARM_WALK = curveWalker(sampleSmooth(WARM_FRONT));
const SYMBOL_START = 24;
const SYMBOL_STEP = 34;

// The side a front moves toward, as a unit normal at a point: east for the cold front, north for the warm front.
const movingSide = ([tx, ty]) => [ty, -tx];

/** Triangles (cold) or half circles (warm) along a front, on the side it moves toward. */
function frontSymbolsPath(walk, kind) {
  let d = "";
  for (let s = SYMBOL_START; s < walk.total - 8; s += SYMBOL_STEP) {
    const { p, t } = walk.at(s);
    const n = movingSide(t);
    if (kind === "cold") {
      const a = [p[0] - t[0] * 8, p[1] - t[1] * 8];
      const b = [p[0] + t[0] * 8, p[1] + t[1] * 8];
      const tip = [p[0] + n[0] * 12, p[1] + n[1] * 12];
      d += pathFrom([a, tip, b], true);
    } else {
      const r = 7.5;
      const a = [p[0] - t[0] * r, p[1] - t[1] * r];
      const b = [p[0] + t[0] * r, p[1] + t[1] * r];
      // Sweep flag 1 bulges toward (ty, -tx), which is the moving side.
      d += `M${r2(a[0])} ${r2(a[1])}A${r} ${r} 0 0 1 ${r2(b[0])} ${r2(b[1])}Z`;
    }
  }
  return d;
}

const COLD_SYMBOLS = frontSymbolsPath(COLD_WALK, "cold");
const WARM_SYMBOLS = frontSymbolsPath(WARM_WALK, "warm");

/** Point on a front halfway between two symbols, plus a marker spot off the given side. */
function frontAnchor(walk, gapIndex, offset) {
  const { p, t } = walk.at(SYMBOL_START + SYMBOL_STEP * (gapIndex + 0.5));
  const n = movingSide(t);
  return { point: p.map(r2), marker: [r2(p[0] + n[0] * offset), r2(p[1] + n[1] * offset)] };
}

/**
 * Small wind arrows around a pressure center, 30 degrees off the isobars: clockwise and outward
 * around a high, counterclockwise and inward around a low (Northern Hemisphere).
 */
function windArrows(center, rx, ry, angles, kind, len = 24) {
  const k = Math.cos(Math.PI / 6);
  const s = Math.sin(Math.PI / 6);
  return angles.map((deg) => {
    const p = ringPoint(center, rx, ry, deg);
    const a = (deg * Math.PI) / 180;
    const cw = unit([-rx * Math.sin(a), ry * Math.cos(a)]); // screen-clockwise along the ring
    const out = unit([Math.cos(a) / rx, Math.sin(a) / ry]);
    const d = kind === "high" ? [k * cw[0] + s * out[0], k * cw[1] + s * out[1]] : [-k * cw[0] - s * out[0], -k * cw[1] - s * out[1]];
    return { from: [p[0] - (d[0] * len) / 2, p[1] - (d[1] * len) / 2], to: [p[0] + (d[0] * len) / 2, p[1] + (d[1] * len) / 2] };
  });
}

const LOW_WIND = windArrows(LOW.c, 106, 83, [-150, -90, -30, 60, 150], "low");
const HIGH_WIND = windArrows(HIGH.c, 67, 53, [-135, -45, 20, 80, 140], "high");

const SA_ANCHORS = {
  // The low and high markers sit in the gap between their inner and outer isobars.
  low: { point: [LOW.c[0] - 16, LOW.c[1]], marker: [LOW.c[0] - 62, LOW.c[1]] },
  "warm-front": frontAnchor(WARM_WALK, 3, -46),
  isobars: { point: [238, 84], marker: [186, 66] },
  high: { point: [HIGH.c[0] - 16, HIGH.c[1]], marker: [HIGH.c[0] - 65, HIGH.c[1]] },
  "cold-front": frontAnchor(COLD_WALK, 4, 48),
};

const SA_ALT =
  "Example surface weather map of a fictional area: a high-pressure center H on the left and a low-pressure center L at the top, each ringed by curved isobars. A cold front with triangles runs south-west from the low and a warm front with half circles runs east from it, the symbols on the side each front moves toward. Small arrows show wind blowing clockwise and outward around the high and counterclockwise and inward around the low.";

/** Big H or L glyph centered on its pressure center, with a sky disc behind it when highlighted. */
function PressureCenter({ c, letter, on }) {
  return (
    <g>
      {on && <circle cx={c[0]} cy={c[1]} r={24} fill={C.skySoft} stroke={C.sky} strokeWidth={3} />}
      <Label x={c[0]} y={c[1] + 12.5} size={36} weight={800} color={on ? C.skyInk : C.navy} halo={on ? C.skySoft : C.white}>
        {letter}
      </Label>
    </g>
  );
}

export function SurfaceAnalysis({ highlight, showLabels = true, showWind = true, alt = SA_ALT, hotspot }) {
  const active = hotspot?.selected ?? highlight;
  const on = (id) => active === id;
  const labels = showLabels && !hotspot;
  // Highlighted isobars keep their navy line over a sky glow, so they never look like the cold front.
  const glow = { fill: "none", stroke: C.sky, strokeWidth: 18, strokeOpacity: 0.35, strokeLinecap: "round", strokeLinejoin: "round" };
  const isobarPaths = [
    ...LOW.rings.map(([rx, ry, v]) => <path key={v} d={ringPath(LOW.c, rx, ry)} />),
    ...HIGH.rings.map(([rx, ry, v]) => <path key={v} d={ringPath(HIGH.c, rx, ry)} />),
    <path key="1012" d={smoothPath(OPEN_ISOBAR)} />,
  ];
  const text = (id) => ({ size: 14, weight: on(id) ? 700 : 600, color: on(id) ? C.skyInk : C.navy });
  const value = (x, y, v) => (
    <Label key={v} x={x} y={y + 4.5} size={13} weight={600} color={C.inkSoft} mono>
      {v}
    </Label>
  );

  return (
    <DiagramFrame viewBox="0 0 640 400" alt={alt} hotspot={hotspot}>
      <rect x="0" y="0" width="640" height="400" rx="16" fill={C.white} />
      {/* a fictional coastline: land shaded, open water in the lower right */}
      <path d="M0 0H640V286C 604 300, 586 334, 548 348 C 512 362, 500 392, 470 400 H0 Z" fill={C.mist} />

      {/* isobars */}
      {on("isobars") && (
        <g {...glow} strokeWidth={10} strokeOpacity={0.45}>
          {isobarPaths}
        </g>
      )}
      <g fill="none" stroke={C.navy} strokeWidth={on("isobars") ? 2.4 : 1.6}>
        {isobarPaths}
      </g>
      {LOW.rings.map(([rx, ry, v]) => value(...ringPoint(LOW.c, rx, ry, -60), v))}
      {HIGH.rings.map(([rx, ry, v]) => value(...ringPoint(HIGH.c, rx, ry, -90), v))}
      {value(212, 30, "1012")}

      {showWind && (
        <g>
          {[...LOW_WIND, ...HIGH_WIND].map((w, i) => (
            <Arrow key={i} from={w.from} to={w.to} color={C.inkSoft} width={2} head={8} />
          ))}
        </g>
      )}

      {/* fronts: highlight glow underneath, then line and symbols */}
      {on("cold-front") && <path d={smoothPath(COLD_FRONT)} {...glow} />}
      {on("warm-front") && <path d={smoothPath(WARM_FRONT)} {...glow} />}
      <path d={smoothPath(WARM_FRONT)} fill="none" stroke={C.alert} strokeWidth={4} strokeLinecap="round" />
      <path d={WARM_SYMBOLS} fill={C.alert} />
      <path d={smoothPath(COLD_FRONT)} fill="none" stroke={C.sky} strokeWidth={4} strokeLinecap="round" />
      <path d={COLD_SYMBOLS} fill={C.sky} />

      <PressureCenter c={LOW.c} letter="L" on={on("low")} />
      <PressureCenter c={HIGH.c} letter="H" on={on("high")} />

      {labels && (
        <g>
          <Label x={LOW.c[0] - 22} y={LOW.c[1] + 5} anchor="end" {...text("low")}>
            Low pressure
          </Label>
          <Label x={HIGH.c[0] - 22} y={HIGH.c[1] + 5} anchor="end" {...text("high")}>
            High pressure
          </Label>
          <Label x={346} y={334} anchor="start" {...text("cold-front")}>
            Cold front
          </Label>
          <Label x={536} y={262} {...text("warm-front")}>
            Warm front
          </Label>
          <Callout at={{ point: SA_ANCHORS.isobars.point, label: [150, 60] }} label="Isobars" size={14} emphasis={on("isobars")} />
        </g>
      )}

      <rect x="16" y="362" width="214" height="24" rx="12" fill={C.navy} />
      <text x="123" y="378.5" fontSize="13" fontWeight="700" textAnchor="middle" fill={C.cloud} className="font-display">
        Example data, not live weather
      </text>

      {hotspot && <HotspotLayer targets={targetList(VISUALS["surface-analysis"].targets, SA_ANCHORS)} hotspot={hotspot} r={14} hit={24} />}
    </DiagramFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Front cross-section, side view, not to scale. Fronts move right      */
/* ------------------------------------------------------------------ */

const GROUND = 318;

// Each frontal surface runs from the surface front (the nose) out to the edge of the drawing,
// over the wedge of cold air.
const FX_COLD_SURFACE = [[392, GROUND], [384, 284], [364, 242], [330, 198], [280, 158], [210, 126], [110, 104], [0, 94]];
const FX_WARM_SURFACE = [[170, GROUND], [260, 298], [360, 268], [460, 228], [560, 180], [640, 140]];
const FX_COLD_SAMPLES = sampleSmooth(FX_COLD_SURFACE);
const FX_WARM_SAMPLES = sampleSmooth(FX_WARM_SURFACE);

/** Cold air under the frontal surface, warm air everywhere else above the ground. */
function airRegions(surface) {
  const [nose] = surface[0];
  const end = surface[surface.length - 1][0];
  const tail = curveTail(surface);
  return {
    cold: `M${nose} ${GROUND}${tail}L${end} ${GROUND}Z`,
    warm: `M${end} 0H${640 - end}V${GROUND}H${nose}${tail}Z`,
  };
}

// Cold front: a tall cumulonimbus right over the nose with its anvil streaming ahead, and a towering cumulus.
const CB_PARTS = [
  // a slightly tapering column with a flat base, lumpy sides, and the anvil spreading ahead
  { d: "M378 240 L 382 200 Q 388 150 400 112 L 410 90 L 448 90 L 458 112 Q 470 150 476 200 L 480 240 Z" },
  { c: [388, 224, 16] },
  { c: [470, 224, 16] },
  { c: [390, 194, 16] },
  { c: [468, 192, 17] },
  { c: [396, 164, 16] },
  { c: [462, 160, 17] },
  { c: [404, 134, 15] },
  { c: [454, 130, 16] },
  { c: [416, 110, 15] },
  { c: [442, 106, 16] },
  { d: "M340 74 Q 344 58 380 56 L 590 48 Q 610 50 598 64 Q 560 78 500 84 Q 466 90 452 100 L 404 100 Q 380 90 356 84 Q 340 80 340 74 Z" },
];
const TCU_PARTS = [
  { rect: [498, 224, 60, 20, 8] },
  { c: [508, 230, 13] },
  { c: [548, 230, 13] },
  { c: [528, 213, 18] },
  { c: [516, 194, 14] },
  { c: [541, 192, 15] },
  { c: [528, 175, 15] },
];

// Warm front: nimbostratus hugging the frontal surface near the front, then altostratus,
// cirrostratus and cirrus further and further ahead.
const nsBottom = (x) => yAtX(FX_WARM_SAMPLES, x) - 8;
const NS_POINTS = [
  [190, nsBottom(190)],
  [194, 258],
  [214, 216],
  [240, 199],
  [268, 190],
  [298, 180],
  [328, 177],
  [358, 169],
  [390, 167],
  [420, 163],
  [442, 170],
  [452, 196],
  [440, nsBottom(440)],
  [380, nsBottom(380)],
  [320, nsBottom(320)],
  [260, nsBottom(260)],
];
const AS_POINTS = [[352, 140], [362, 122], [430, 112], [500, 104], [556, 100], [570, 110], [556, 122], [500, 130], [430, 138], [372, 146]];
const CS_POINTS = [[440, 85], [450, 80], [510, 77], [568, 75], [578, 80], [566, 85], [508, 87], [452, 90]];
const CIRRUS_WISPS = [
  "M548 58 Q 574 46 604 48 Q 618 49 622 38",
  "M540 70 Q 566 62 596 64 Q 606 65 610 58",
  "M582 34 Q 602 26 626 28",
];

const FX = {
  cold: {
    surface: FX_COLD_SURFACE,
    samples: FX_COLD_SAMPLES,
    regions: airRegions(FX_COLD_SURFACE),
    rain: { x0: 394, x1: 464, step: 9, top: () => 246, bottom: GROUND - 2, len: 12, gap: 6 },
    rainArea: `M386 244H470L466 ${GROUND}H380Z`,
    arrow: { from: [226, 298], to: [334, 298], label: [280, 284] },
    anchors: {
      "warm-air": { point: [606, 230], marker: [606, 270] },
      "frontal-surface": { point: [270, r2(yAtX(FX_COLD_SAMPLES, 270))], marker: [226, 96] },
      precipitation: { point: [430, 296], marker: [490, 298] },
      "cold-air": { point: [160, 250], marker: [110, 286] },
      clouds: { point: [388, 150], marker: [326, 132] },
    },
  },
  warm: {
    surface: FX_WARM_SURFACE,
    samples: FX_WARM_SAMPLES,
    regions: airRegions(FX_WARM_SURFACE),
    rain: { x0: 200, x1: 432, step: 13, top: (x) => nsBottom(x) + 6, bottom: GROUND - 2, len: 9, gap: 9 },
    rainArea: `M190 ${r2(nsBottom(190))}${curveTail([[190, nsBottom(190)], [260, nsBottom(260)], [360, nsBottom(360)], [440, nsBottom(440)]])}L440 ${GROUND}H186Z`,
    arrow: { from: [36, 298], to: [144, 298], label: [90, 284] },
    anchors: {
      "warm-air": { point: [96, 176], marker: [96, 132] },
      "frontal-surface": { point: [480, r2(yAtX(FX_WARM_SAMPLES, 480))], marker: [474, 176] },
      precipitation: { point: [380, 296], marker: [452, 298] },
      "cold-air": { point: [570, 262], marker: [606, 296] },
      clouds: { point: [262, 186], marker: [222, 134] },
    },
  },
};

const FX_ALT = {
  cold:
    "Side view of a cold front, not to scale: a steep wedge of cold air pushes under the warm air ahead of it. The warm air is forced up quickly into a tall cumulonimbus cloud with an anvil top and a towering cumulus, with heavy showers in a narrow band at the front. An arrow shows the front moving to the right.",
  warm:
    "Side view of a warm front, not to scale: warm air slides up over a long, gentle wedge of cold air ahead of it. Layered clouds spread far ahead of the front, cirrus highest and furthest ahead, then cirrostratus, altostratus and thick nimbostratus near the front, with steady rain over a wide area ahead of the front. An arrow shows the front moving to the right.",
};

export function FrontCrossSection({ type = "cold", highlight, showLabels = true, alt, hotspot }) {
  const kind = type === "warm" ? "warm" : "cold";
  const fx = FX[kind];
  const active = hotspot?.selected ?? highlight;
  const on = (id) => active === id;
  const labels = showLabels && !hotspot;
  const text = (id, size = 14) => ({ size, weight: on(id) ? 700 : 600, color: on(id) ? C.skyInk : C.navy });
  const tint = { fill: C.sky, fillOpacity: 0.22, stroke: C.sky, strokeWidth: 3, strokeLinejoin: "round" };
  const airGlow = { fill: "none", stroke: C.sky, strokeWidth: 12, strokeOpacity: 0.7, strokeLinejoin: "round" };
  const surfaceD = smoothPath(fx.surface);

  return (
    <DiagramFrame viewBox="0 0 640 360" alt={alt ?? FX_ALT[kind]} hotspot={hotspot}>
      <defs>
        <clipPath id={`fx-frame-${kind}`}>
          <rect x="0" y="0" width="640" height="360" rx="16" />
        </clipPath>
      </defs>
      <g clipPath={`url(#fx-frame-${kind})`}>
        {/* air masses; a highlighted one glows along its edge so it keeps its warm or cold color */}
        <path d={fx.regions.warm} fill={C.alertSoft} />
        <path d={fx.regions.cold} fill={C.skySoft} />
        {on("warm-air") && <path d={fx.regions.warm} {...airGlow} />}
        {on("cold-air") && <path d={fx.regions.cold} {...airGlow} />}

        {/* clouds */}
        {kind === "cold" ? (
          <g>
            <CloudShape parts={TCU_PARTS} on={on("clouds")} />
            <CloudShape parts={CB_PARTS} on={on("clouds")} />
          </g>
        ) : (
          <g>
            <g fill="none" stroke={on("clouds") ? C.sky : C.navy} strokeWidth={on("clouds") ? 3 : 2.2} strokeLinecap="round">
              {CIRRUS_WISPS.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
            <CloudShape parts={[{ d: smoothPath(CS_POINTS, true) }]} on={on("clouds")} outline={C.inkMuted} width={1.4} />
            <CloudShape parts={[{ d: smoothPath(AS_POINTS, true) }]} on={on("clouds")} fill={C.line} />
            <CloudShape parts={[{ d: smoothPath(NS_POINTS, true) }]} on={on("clouds")} fill={C.lineStrong} />
          </g>
        )}

        {/* precipitation */}
        {on("precipitation") && <path d={fx.rainArea} {...tint} strokeWidth={2.5} strokeDasharray="6 4" />}
        <path d={rainPath(fx.rain)} stroke={C.skyInk} strokeWidth={on("precipitation") ? 2.6 : 2} strokeLinecap="round" />

        {/* frontal surface */}
        {on("frontal-surface") && <path d={surfaceD} fill="none" stroke={C.sky} strokeWidth={14} strokeOpacity={0.45} strokeLinecap="round" />}
        <path d={surfaceD} fill="none" stroke={on("frontal-surface") ? C.skyInk : C.navy} strokeWidth={3} strokeLinecap="round" />

        {/* ground */}
        <rect x="0" y={GROUND} width="640" height={360 - GROUND} fill={C.navy} />
      </g>

      <Arrow from={fx.arrow.from} to={fx.arrow.to} color={C.navy} width={3} head={12} />
      <Label x={fx.arrow.label[0]} y={fx.arrow.label[1]} size={13} weight={600} color={C.navy}>
        Front moves this way
      </Label>
      <Label x={624} y={344} anchor="end" size={13} weight={600} color={C.cloud} halo={null}>
        Not to scale
      </Label>

      {labels &&
        (kind === "cold" ? (
          <g>
            <Label x={16} y={30} anchor="start" size={16} weight={700}>
              Cold front
            </Label>
            <Label x={566} y={302} {...text("warm-air", 15)}>
              Warm air
            </Label>
            <Label x={150} y={236} {...text("cold-air", 15)}>
              Cold air
            </Label>
            <Callout at={{ point: FX.cold.anchors["frontal-surface"].point, label: [190, 70] }} label="Frontal surface" size={14} emphasis={on("frontal-surface")} />
            <Label x={540} y={124} {...text("clouds")}>
              Cumulonimbus
            </Label>
            <Label x={600} y={206} {...text("clouds", 13)}>
              Towering
            </Label>
            <Label x={600} y={222} {...text("clouds", 13)}>
              cumulus
            </Label>
            <Label x={426} y={344} size={13} weight={on("precipitation") ? 700 : 600} color={C.cloud} halo={null}>
              Heavy showers
            </Label>
          </g>
        ) : (
          <g>
            <Label x={16} y={30} anchor="start" size={16} weight={700}>
              Warm front
            </Label>
            <Label x={96} y={170} {...text("warm-air", 15)}>
              Warm air
            </Label>
            <Label x={580} y={262} {...text("cold-air", 15)}>
              Cold air
            </Label>
            <Callout at={{ point: FX.warm.anchors["frontal-surface"].point, label: [500, 300] }} label="Frontal surface" size={14} emphasis={on("frontal-surface")} />
            <Label x={532} y={64} anchor="end" {...text("clouds", 13)}>
              Cirrus
            </Label>
            <Label x={430} y={92} anchor="end" {...text("clouds", 13)}>
              Cirrostratus
            </Label>
            <Label x={346} y={136} anchor="end" {...text("clouds", 13)}>
              Altostratus
            </Label>
            <Label x={318} y={224} {...text("clouds")}>
              Nimbostratus
            </Label>
            <Label x={312} y={344} size={13} weight={on("precipitation") ? 700 : 600} color={C.cloud} halo={null}>
              Steady rain
            </Label>
          </g>
        ))}

      {hotspot && <HotspotLayer targets={targetList(VISUALS["front-cross-section"].targets, fx.anchors)} hotspot={hotspot} r={14} hit={24} />}
    </DiagramFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Cloud types by height                                               */
/* ------------------------------------------------------------------ */

// Rough mid-latitude heights above ground (PHAK chapter 12): low clouds up to about 6,500 ft,
// middle clouds from about 6,500 to 20,000 ft, high clouds above about 20,000 ft. Not to scale:
// the low band is stretched so the low clouds have room.
const CT_GROUND = 384;
const CT_STOPS = [
  [0, CT_GROUND],
  [6500, 294],
  [20000, 164],
  [40000, 44],
];

function ftToY(ft) {
  const f = clamp(ft, 0, 40000);
  for (let i = 1; i < CT_STOPS.length; i++) {
    const [a1, y1] = CT_STOPS[i - 1];
    const [a2, y2] = CT_STOPS[i];
    if (f <= a2) return y1 + ((y2 - y1) * (f - a1)) / (a2 - a1);
  }
  return CT_STOPS[CT_STOPS.length - 1][1];
}

const CT_BANDS = [
  { name: "High", top: 40000, bottom: 20000 },
  { name: "Middle", top: 20000, bottom: 6500 },
  { name: "Low", top: 6500, bottom: 0 },
];

// Layered clouds in two columns (left x 124 to 268, right x 288 to 436), clouds that grow
// upward on the right.
const CT_CIRRUS = [
  "M132 96 Q 150 88 174 88",
  "M140 112 Q 170 98 206 100 Q 222 101 228 90",
  "M160 126 Q 190 116 222 118 Q 236 119 242 110",
  "M194 82 Q 222 72 252 76 Q 260 77 264 70",
];
const CT_CIRROSTRATUS = [[292, 128], [302, 122], [360, 119], [424, 118], [436, 124], [424, 131], [360, 134], [304, 136]];
const CT_ALTOSTRATUS = [[124, 241], [132, 230], [162, 226], [196, 225], [232, 223], [262, 227], [272, 238], [262, 250], [228, 253], [196, 252], [160, 255], [132, 253]];
const CT_ALTOCUMULUS = [
  [300, 192],
  [334, 190],
  [368, 193],
  [402, 190],
  [318, 211],
  [352, 213],
  [386, 210],
  [420, 212],
].flatMap(([x, y]) => [{ e: [x, y, 12, 7] }, { c: [x - 4, y - 3, 6] }, { c: [x + 4, y - 4, 7] }]);
const CT_STRATOCUMULUS = [
  { rect: [292, 326, 144, 18, 9] },
  ...[302, 326, 352, 378, 404, 426].map((x, i) => ({ c: [x, 328 - (i % 2) * 3, 13 + (i % 3)] })),
];
const CT_STRATUS = [
  { d: smoothPath([[124, 358], [132, 350], [196, 347], [262, 349], [272, 357], [262, 365], [232, 368], [200, 366], [168, 369], [134, 366]], true) },
];
const CT_CUMULUS = [
  { rect: [458, 318, 60, 18, 8] },
  { c: [468, 322, 13] },
  { c: [508, 322, 13] },
  { c: [488, 306, 18] },
  { c: [474, 294, 13] },
  { c: [501, 292, 14] },
  { c: [488, 281, 13] },
];
const CT_CUMULONIMBUS = [
  // a broad tower with lumpy sides under a flat anvil that spreads at the top
  { d: "M532 340 L 534 260 Q 538 180 546 122 L 552 100 L 602 100 L 608 122 Q 614 180 616 260 L 618 340 Z" },
  { c: [540, 326, 13] },
  { c: [610, 326, 13] },
  { c: [538, 294, 14] },
  { c: [612, 292, 14] },
  { c: [540, 260, 14] },
  { c: [612, 256, 14] },
  { c: [543, 224, 13] },
  { c: [609, 220, 13] },
  { c: [545, 188, 13] },
  { c: [608, 184, 13] },
  { c: [549, 154, 12] },
  { c: [604, 150, 12] },
  { c: [555, 126, 11] },
  { c: [599, 122, 11] },
  { d: "M480 76 Q 482 60 514 58 L 618 50 Q 634 52 628 64 Q 620 80 612 98 Q 600 108 578 108 Q 556 108 540 100 Q 524 90 500 86 Q 480 84 480 76 Z" },
];
const CT_RAIN = { x0: 544, x1: 608, step: 9, top: () => 346, bottom: CT_GROUND - 2, len: 10, gap: 6 };

const CT_ANCHORS = {
  stratus: { point: [196, 347], marker: [196, 320] },
  cirrus: { point: [206, 100], marker: [190, 148] },
  altostratus: { point: [196, 225], marker: [196, 192] },
  cumulonimbus: { point: [531, 224], marker: [492, 212] },
  altocumulus: { point: [368, 200], marker: [368, 240] },
  cumulus: { point: [488, 336], marker: [488, 362] },
};

const CT_ALT =
  "The cloud families by height, with a rough height scale on the left: high clouds above about 20,000 feet (wispy cirrus and a thin sheet of cirrostratus), middle clouds from about 6,500 to 20,000 feet (rows of small altocumulus puffs and a grey sheet of altostratus), low clouds below about 6,500 feet (lumpy stratocumulus and a flat grey layer of stratus near the ground), and clouds that grow upward: a puffy cumulus and a towering cumulonimbus with a flat anvil top and rain falling from its base.";

export function CloudTypes({ highlight, showLabels = true, showHeights = true, alt = CT_ALT, hotspot }) {
  const active = hotspot?.selected ?? highlight;
  const on = (id) => active === id;
  const labels = showLabels && !hotspot;
  const name = (id) => ({ size: 14, weight: on(id) ? 700 : 600, color: on(id) ? C.skyInk : C.navy });
  const other = { size: 14, weight: 600, color: C.navy };

  return (
    <DiagramFrame viewBox="0 0 640 420" alt={alt} hotspot={hotspot}>
      <rect x="0" y="0" width="640" height="420" rx="16" fill={C.cloud} />
      <path d={`M0 ${CT_GROUND}H640V404Q640 420 624 420H16Q0 420 0 404Z`} fill={C.navy} />

      {/* family boundaries */}
      <g stroke={C.lineStrong} strokeWidth={1.4} strokeDasharray="6 6">
        {[20000, 6500].map((ft) => (
          <line key={ft} x1="112" y1={ftToY(ft)} x2="640" y2={ftToY(ft)} />
        ))}
      </g>

      {showHeights && (
        <g>
          <line x1="112" y1={ftToY(40000)} x2="112" y2={CT_GROUND} stroke={C.inkMuted} strokeWidth={1.6} />
          {[40000, 20000, 6500].map((ft) => (
            <g key={ft}>
              <line x1="106" y1={ftToY(ft)} x2="112" y2={ftToY(ft)} stroke={C.inkMuted} strokeWidth={1.6} />
              <Label x={102} y={ftToY(ft) + 4.5} anchor="end" size={13} color={C.inkSoft} halo={C.cloud}>
                {`${ft.toLocaleString("en-US")} ft`}
              </Label>
            </g>
          ))}
          <Label x={102} y={406} anchor="end" size={13} color={C.cloud} halo={null}>
            Surface
          </Label>
          <Label x={12} y={26} anchor="start" size={13} color={C.inkSoft} halo={C.cloud}>
            Rough heights above ground
          </Label>
        </g>
      )}

      {labels && (
        <g>
          {CT_BANDS.map((b) => {
            const mid = (ftToY(b.top) + ftToY(b.bottom)) / 2;
            return (
              <g key={b.name}>
                <Label x={54} y={mid + (showHeights ? 14 : 0)} size={14} weight={700} color={C.inkSoft} halo={C.cloud}>
                  {b.name}
                </Label>
                <Label x={54} y={mid + (showHeights ? 30 : 16)} size={13} color={C.inkSoft} halo={C.cloud}>
                  clouds
                </Label>
              </g>
            );
          })}
          <Label x={556} y={30} size={13} weight={700} color={C.inkSoft} halo={C.cloud}>
            Vertical development
          </Label>
        </g>
      )}

      {/* high */}
      <g fill="none" stroke={on("cirrus") ? C.sky : C.navy} strokeWidth={on("cirrus") ? 3.2 : 2.4} strokeLinecap="round">
        {CT_CIRRUS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <CloudShape parts={[{ d: smoothPath(CT_CIRROSTRATUS, true) }]} outline={C.inkMuted} width={1.4} />
      {/* middle */}
      <CloudShape parts={[{ d: smoothPath(CT_ALTOSTRATUS, true) }]} on={on("altostratus")} fill={C.line} />
      <CloudShape parts={CT_ALTOCUMULUS} on={on("altocumulus")} />
      {/* low */}
      <CloudShape parts={CT_STRATOCUMULUS} fill={C.mist} />
      <CloudShape parts={CT_STRATUS} on={on("stratus")} fill={C.lineStrong} />
      {/* vertical development */}
      <CloudShape parts={CT_CUMULUS} on={on("cumulus")} />
      <path d={rainPath(CT_RAIN)} stroke={C.skyInk} strokeWidth={2} strokeLinecap="round" />
      <CloudShape parts={CT_CUMULONIMBUS} on={on("cumulonimbus")} />

      {labels && (
        <g>
          <Label x={196} y={150} {...name("cirrus")}>
            Cirrus
          </Label>
          <Label x={364} y={155} {...other}>
            Cirrostratus
          </Label>
          <Label x={196} y={280} {...name("altostratus")}>
            Altostratus
          </Label>
          <Label x={368} y={242} {...name("altocumulus")}>
            Altocumulus
          </Label>
          <Label x={364} y={366} {...other}>
            Stratocumulus
          </Label>
          <Label x={196} y={336} {...name("stratus")}>
            Stratus
          </Label>
          <Label x={488} y={364} {...name("cumulus")}>
            Cumulus
          </Label>
          <Label x={536} y={112} anchor="end" {...name("cumulonimbus")}>
            Cumulonimbus
          </Label>
        </g>
      )}

      {hotspot && <HotspotLayer targets={targetList(VISUALS["cloud-types"].targets, CT_ANCHORS)} hotspot={hotspot} r={14} hit={22} />}
    </DiagramFrame>
  );
}
