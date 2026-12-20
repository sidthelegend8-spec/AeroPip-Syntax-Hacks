import { VISUALS } from "@/content/visuals";
import { polar, r2 } from "./geometry";
import { Arrow, C, Callout, DiagramFrame, HotspotLayer, Label, targetList } from "./primitives";

/* ------------------------------------------------------------------ */
/* Stylized, fictional sectional excerpt with airspace boundaries       */
/* ------------------------------------------------------------------ */

// Real charts print Class B, Class D and restricted areas in blue and Class C, Class E and MOAs in
// magenta. Magenta is not in the site palette, so the "magenta" family is drawn in brown (amber ink)
// and each class keeps its own line style, which is what the legend explains.
const BLUE = C.skyInk;
const WARM = C.amberInk;

const LKZ = { x: 178, y: 252, r: [58, 100, 140] };
const GRC = { x: 448, y: 132, r: [50, 84] };
const ALD = { x: 430, y: 318, r: 34 };
const FHV = { x: 572, y: 248, r: 28 };
const BCH = { x: 572, y: 382, r: 52 };
const R1001 = [
  [548, 16],
  [624, 16],
  [624, 170],
  [580, 170],
  [548, 132],
];
const MOA = [
  [16, 16],
  [300, 16],
  [300, 64],
  [236, 96],
  [16, 96],
];

/** Short ticks along the inside of a clockwise polygon: the hatched border of special use airspace. */
function hatchTicks(points, { spacing, len, slant = 0 }) {
  const ticks = [];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const n = [-d[1], d[0]]; // inward for a clockwise (screen) polygon
    // Stop short of the corner so a slanted tick never pokes past the next edge.
    for (let t = spacing / 2; t <= L - Math.max(0, slant * len) - 2; t += spacing) {
      const p = [a[0] + d[0] * t, a[1] + d[1] * t];
      ticks.push([p, [p[0] + (n[0] + d[0] * slant) * len, p[1] + (n[1] + d[1] * slant) * len]]);
    }
  });
  return ticks.map(([p, q]) => `M${r2(p[0])} ${r2(p[1])}L${r2(q[0])} ${r2(q[1])}`).join("");
}

const polyPath = (points) => `${points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("")}Z`;

function ChartAirport({ x, y, towered }) {
  const stroke = towered ? C.skyInk : C.navy;
  return (
    <g>
      <circle cx={x} cy={y} r="9" fill={towered ? C.sky : C.white} stroke={stroke} strokeWidth={2.4} />
      <rect x={x - 2} y={y - 6.5} width="4" height="13" rx="1" fill={stroke} transform={`rotate(40 ${x} ${y})`} />
      {[0, 90, 180, 270].map((d) => {
        const [x1, y1] = polar(x, y, 9, d);
        const [x2, y2] = polar(x, y, 13, d);
        return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={2.4} />;
      })}
    </g>
  );
}

/** Altitude block as charts print it: ceiling over floor, in hundreds of feet MSL. */
function Fraction({ x, y, top, bottom, color }) {
  const w = Math.max(top.length, bottom.length) * 8 + 4;
  return (
    <g>
      <line x1={x - w / 2} y1={y} x2={x + w / 2} y2={y} stroke={C.white} strokeWidth={5} />
      <line x1={x - w / 2} y1={y} x2={x + w / 2} y2={y} stroke={color} strokeWidth={1.6} />
      <Label x={x} y={y - 4} size={13} weight={700} color={color}>
        {top}
      </Label>
      <Label x={x} y={y + 15} size={13} weight={700} color={color}>
        {bottom}
      </Label>
    </g>
  );
}

const AIRSPACE_ANCHORS = {
  "class-b": { point: polar(LKZ.x, LKZ.y, 140, 235), marker: [30, 372] },
  "class-c": { point: polar(GRC.x, GRC.y, 84, 320), marker: [372, 34] },
  "class-d": { point: polar(ALD.x, ALD.y, 34, 250), marker: [356, 352] },
  "class-e-surface": { point: polar(FHV.x, FHV.y, 28, 50), marker: [622, 204] },
  "class-e-700": { point: polar(BCH.x, BCH.y, 49, 260), marker: [482, 420] },
  "restricted-area": { point: [548, 100], marker: [516, 34] },
  moa: { point: [60, 96], marker: [26, 130] },
};

const AIRSPACE_ALT =
  "Stylized, fictional sectional chart excerpt: Lakeport International Class B with three shelves, Granite City Class C with two rings, Alder Field Class D, Fairhaven Class E surface area, Birch Point inside a 700 ft Class E area, restricted area R-1001 and Kestrel MOA.";

export function AirspaceChart({ highlight, showLegend = false, showLabels = true, alt = AIRSPACE_ALT, hotspot }) {
  const active = hotspot?.selected ?? highlight;
  const on = (id) => active === id;
  // A highlighted area gets a sky tint inside and a soft sky glow along its boundary.
  const glow = { fill: C.skySoft, stroke: C.sky, strokeWidth: 10, strokeOpacity: 0.55 };
  const height = showLegend ? 600 : 440;
  return (
    <DiagramFrame viewBox={`0 0 640 ${height}`} alt={alt} hotspot={hotspot}>
      <rect x="0" y="0" width="640" height="440" rx="16" fill={C.white} />
      {/* a little terrain: lake and river */}
      <path d="M96 352 C 112 336, 150 338, 156 356 C 162 374, 130 384, 110 378 C 94 372, 86 362, 96 352 Z" fill={C.skySoft} stroke={C.sky} strokeWidth={1.2} />
      <path d="M156 356 C 230 372, 300 330, 370 400 S 470 430, 520 440" fill="none" stroke={C.sky} strokeWidth={2.2} opacity={0.7} />

      {/* highlight tints sit under every boundary */}
      {on("class-b") && <circle cx={LKZ.x} cy={LKZ.y} r={LKZ.r[2]} {...glow} />}
      {on("class-c") && <circle cx={GRC.x} cy={GRC.y} r={GRC.r[1]} {...glow} />}
      {on("class-d") && <circle cx={ALD.x} cy={ALD.y} r={ALD.r} {...glow} />}
      {on("class-e-surface") && <circle cx={FHV.x} cy={FHV.y} r={FHV.r} {...glow} />}
      {on("class-e-700") && <circle cx={BCH.x} cy={BCH.y} r={BCH.r} {...glow} />}
      {on("restricted-area") && <path d={polyPath(R1001)} {...glow} />}
      {on("moa") && <path d={polyPath(MOA)} {...glow} />}

      {/* Kestrel MOA: thin brown border, sparse slanted ticks */}
      <path d={polyPath(MOA)} fill="none" stroke={WARM} strokeWidth={1.6} />
      <path d={hatchTicks(MOA, { spacing: 11, len: 9, slant: 0.9 })} stroke={WARM} strokeWidth={2} />
      {/* R-1001: blue border, dense square ticks */}
      <path d={polyPath(R1001)} fill="none" stroke={BLUE} strokeWidth={1.6} />
      <path d={hatchTicks(R1001, { spacing: 5.5, len: 9 })} stroke={BLUE} strokeWidth={1.8} />

      {/* Birch Point 700 ft Class E: soft band shaded on the inside of the boundary */}
      {Array.from({ length: 7 }, (_, i) => (
        <circle key={i} cx={BCH.x} cy={BCH.y} r={BCH.r - 1.5 - i * 2.6} fill="none" stroke={C.amber} strokeWidth={3} opacity={r2(0.62 * (1 - i / 7))} />
      ))}
      {/* Fairhaven Class E surface area: dashed brown */}
      <circle cx={FHV.x} cy={FHV.y} r={FHV.r} fill="none" stroke={WARM} strokeWidth={2.4} strokeDasharray="7 5" />
      {/* Alder Field Class D: dashed blue */}
      <circle cx={ALD.x} cy={ALD.y} r={ALD.r} fill="none" stroke={BLUE} strokeWidth={2.6} strokeDasharray="9 5" />
      {/* Granite City Class C: solid brown rings */}
      {GRC.r.map((r) => (
        <circle key={r} cx={GRC.x} cy={GRC.y} r={r} fill="none" stroke={WARM} strokeWidth={3} />
      ))}
      {/* Lakeport Class B: heavy solid blue shelves */}
      {LKZ.r.map((r) => (
        <circle key={r} cx={LKZ.x} cy={LKZ.y} r={r} fill="none" stroke={BLUE} strokeWidth={3.6} />
      ))}

      <ChartAirport x={LKZ.x} y={LKZ.y} towered />
      <ChartAirport x={GRC.x} y={GRC.y} towered />
      <ChartAirport x={ALD.x} y={ALD.y} towered />
      <ChartAirport x={FHV.x} y={FHV.y} />
      <ChartAirport x={BCH.x} y={BCH.y} />

      {showLabels && (
        <g>
          <Label x={LKZ.x} y={LKZ.y + 36} size={13} weight={700} color={BLUE}>
            LAKEPORT INTL (LKZ)
          </Label>
          <Fraction x={LKZ.x - 36} y={LKZ.y - 2} top="100" bottom="SFC" color={BLUE} />
          <Fraction x={LKZ.x + 58} y={LKZ.y + 58} top="100" bottom="30" color={BLUE} />
          <Fraction x={LKZ.x - 98} y={LKZ.y - 62} top="100" bottom="50" color={BLUE} />

          <Label x={GRC.x} y={GRC.y + 70} size={13} weight={700} color={BLUE}>
            GRANITE CITY (GRC)
          </Label>
          <Fraction x={GRC.x - 30} y={GRC.y} top="48" bottom="SFC" color={WARM} />
          <Fraction x={GRC.x + 67} y={GRC.y} top="48" bottom="20" color={WARM} />

          <Label x={ALD.x} y={ALD.y + 52} size={13} weight={700} color={BLUE}>
            ALDER FIELD (ALD)
          </Label>
          <rect x={ALD.x + 6} y={ALD.y - 30} width="30" height="20" fill={C.white} stroke={BLUE} strokeWidth={1.5} strokeDasharray="3 2" />
          <Label x={ALD.x + 21} y={ALD.y - 15} size={13} weight={700} color={BLUE} halo={null}>
            29
          </Label>

          <Label x={FHV.x} y={FHV.y - 36} size={13} weight={700}>
            FAIRHAVEN (FHV)
          </Label>
          <Label x={BCH.x} y={BCH.y + 30} size={13} weight={700}>
            BIRCH POINT (BCH)
          </Label>

          <Label x={586} y={92} size={14} weight={700} color={BLUE}>
            R-1001
          </Label>
          <Label x={140} y={56} size={14} weight={700} color={WARM}>
            KESTREL MOA
          </Label>
        </g>
      )}

      <rect x="16" y="406" width="214" height="24" rx="12" fill={C.navy} />
      <text x="123" y="422.5" fontSize="13" fontWeight="700" textAnchor="middle" fill={C.cloud} className="font-display">
        Illustration only. Not a real chart.
      </text>

      {showLegend && <AirspaceLegend y={448} />}
      {hotspot && <HotspotLayer targets={targetList(VISUALS["airspace-chart"].targets, AIRSPACE_ANCHORS)} hotspot={hotspot} r={15} hit={26} />}
    </DiagramFrame>
  );
}

function AirspaceLegend({ y }) {
  const rows = [
    ["b", "Class B: heavy solid blue shelves"],
    ["c", "Class C: solid brown rings"],
    ["d", "Class D: dashed blue, ceiling in a dashed box"],
    ["es", "Class E from the surface: dashed brown"],
    ["e7", "Class E from 700 ft AGL: soft amber band"],
    ["r", "Restricted area: blue border, dense ticks"],
    ["m", "MOA: brown border, slanted ticks"],
  ];
  const swatch = (kind, x, sy) => {
    switch (kind) {
      case "b":
        return <line x1={x} y1={sy} x2={x + 34} y2={sy} stroke={BLUE} strokeWidth={3.6} />;
      case "c":
        return <line x1={x} y1={sy} x2={x + 34} y2={sy} stroke={WARM} strokeWidth={3} />;
      case "d":
        return <line x1={x} y1={sy} x2={x + 34} y2={sy} stroke={BLUE} strokeWidth={2.6} strokeDasharray="9 5" />;
      case "es":
        return <line x1={x} y1={sy} x2={x + 34} y2={sy} stroke={WARM} strokeWidth={2.4} strokeDasharray="7 5" />;
      case "e7":
        return <rect x={x} y={sy - 6} width="34" height="12" rx="3" fill={C.amber} opacity={0.6} />;
      case "r":
        return (
          <g>
            <path d={`M${x} ${sy - 7}H${x + 34}`} stroke={BLUE} strokeWidth={1.6} />
            {Array.from({ length: 6 }, (_, i) => (
              <line key={i} x1={x + 3 + i * 5.5} y1={sy - 7} x2={x + 3 + i * 5.5} y2={sy + 2} stroke={BLUE} strokeWidth={1.8} />
            ))}
          </g>
        );
      default:
        return (
          <g>
            <path d={`M${x} ${sy - 7}H${x + 34}`} stroke={WARM} strokeWidth={1.6} />
            {[0, 1, 2].map((i) => (
              <line key={i} x1={x + 5 + i * 11} y1={sy - 7} x2={x + 13 + i * 11} y2={sy + 2} stroke={WARM} strokeWidth={2} />
            ))}
          </g>
        );
    }
  };
  return (
    <g className="font-display" fontSize="13" fill={C.navy}>
      <rect x="0" y={y} width="640" height="152" rx="14" fill={C.mist} />
      <text x="18" y={y + 24} fontWeight="700">
        Legend. Real charts print the blue items in blue and the brown ones in magenta.
      </text>
      {rows.map(([kind, text], i) => {
        const col = i < 4 ? 0 : 1;
        const row = i < 4 ? i : i - 4;
        const x = 18 + col * 318;
        const sy = y + 50 + row * 26;
        return (
          <g key={kind}>
            {swatch(kind, x, sy)}
            <text x={x + 44} y={sy + 4.5}>
              {text}
            </text>
          </g>
        );
      })}
      <text x="336" y={y + 130}>
        Shelf figures: ceiling over floor, in
      </text>
      <text x="336" y={y + 146}>
        hundreds of feet MSL (100 over 30).
      </text>
    </g>
  );
}


/* ------------------------------------------------------------------ */
/* Runway markings, top view of one end. Approach end on the left        */
/* ------------------------------------------------------------------ */

// Not to scale along the runway: the parts are packed closer together than on real pavement so they
// all fit. Order and look follow AIM 2-3-3 and 2-3-5.
const RW = { x0: 24, top: 74, bottom: 214, bar: 150, taxi: [560, 616] };
RW.cy = (RW.top + RW.bottom) / 2;

// Bounding boxes used for the highlight ring.
const RW_PARTS = {
  "displaced-threshold": [RW.x0 + 3, RW.top + 4, RW.bar - 2, RW.bottom - 4],
  threshold: [RW.bar - 4, RW.top + 4, 230, RW.bottom - 4],
  "runway-number": [232, RW.cy - 36, 300, RW.cy + 36],
  "touchdown-zone": [314, RW.top + 6, 362, RW.bottom - 6],
  "aiming-point": [386, RW.top + 8, 466, RW.bottom - 8],
  centerline: [306, RW.cy - 8, 640, RW.cy + 8],
  "hold-short": [RW.taxi[0] - 6, RW.bottom + 22, RW.taxi[1] + 6, RW.bottom + 54],
};

const RW_ANCHORS = {
  "displaced-threshold": { point: [56, RW.cy - 34], marker: [56, 34] },
  threshold: { point: [154, RW.bottom - 12], marker: [154, 258] },
  "runway-number": { point: [262, RW.cy - 14], marker: [262, 34] },
  "touchdown-zone": { point: [338, RW.bottom - 16], marker: [338, 258] },
  "aiming-point": { point: [426, RW.cy - 50], marker: [426, 34] },
  centerline: { point: [606, RW.cy], marker: [606, 34] },
  "hold-short": { point: [RW.taxi[0] + 14, RW.bottom + 44], marker: [510, 266] },
};

const RW_LABELS = {
  "displaced-threshold": { point: RW_ANCHORS["displaced-threshold"].point, label: [86, 44], text: "Displaced threshold" },
  threshold: { point: RW_ANCHORS.threshold.point, label: [166, 244], text: "Threshold" },
  "runway-number": { point: RW_ANCHORS["runway-number"].point, label: [262, 44], text: "Runway number" },
  "touchdown-zone": { point: RW_ANCHORS["touchdown-zone"].point, label: [338, 244], text: "Touchdown zone" },
  "aiming-point": { point: RW_ANCHORS["aiming-point"].point, label: [426, 44], text: "Aiming point" },
  centerline: { point: RW_ANCHORS.centerline.point, label: [590, 44], text: "Centerline" },
  "hold-short": { point: RW_ANCHORS["hold-short"].point, label: [478, 252], text: "Hold-short markings" },
};

/** Bars either side of the centerline, mirrored: `offsets` are [inner, outer] distances from it. */
function PairedBars({ x, length, offsets, fill }) {
  return offsets.flatMap(([a, b]) => [
    <rect key={`u${a}`} x={x} y={RW.cy - b} width={length} height={b - a} fill={fill} />,
    <rect key={`d${a}`} x={x} y={RW.cy + a} width={length} height={b - a} fill={fill} />,
  ]);
}

export function RunwayMarkings({ highlight, showLabels = false, runwayNumber = "27", alt, hotspot }) {
  const active = hotspot?.selected ?? highlight;
  const paint = (id) => (active === id ? C.sky : C.white);
  const yellow = active === "hold-short" ? C.sky : C.amber;
  const raw = String(runwayNumber ?? "27").trim().toUpperCase().slice(0, 3) || "27";
  const m = raw.match(/^(\d{1,2})([LCR])$/);
  const digits = m ? m[1] : raw;
  const letter = m ? m[2] : null;
  const [tx0, tx1] = RW.taxi;
  const tcx = (tx0 + tx1) / 2;
  const hold = RW.bottom + 26; // first (dashed) line nearest the runway
  const ring = active && RW_PARTS[active];
  const description =
    alt ??
    `Top view of runway ${digits}${letter ?? ""} seen from its approach end: a displaced threshold with arrows, the threshold bar and stripes, the runway number, touchdown zone and aiming point markings, a dashed centerline, and a taxiway with yellow hold-short markings.`;
  return (
    <DiagramFrame viewBox="0 0 640 330" alt={description} hotspot={hotspot}>
      <rect x="0" y="0" width="640" height="330" rx="16" fill={C.successSoft} />
      {/* taxiway joining from below, with small fillets */}
      <path
        d={`M${tx0 - 14} ${RW.bottom} Q${tx0} ${RW.bottom} ${tx0} ${RW.bottom + 14} V330 H${tx1} V${RW.bottom + 14} Q${tx1} ${RW.bottom} ${tx1 + 14} ${RW.bottom} Z`}
        fill={C.navy800}
      />
      <rect x={RW.x0} y={RW.top} width={640 - RW.x0} height={RW.bottom - RW.top} fill={C.navy800} />
      {/* taxiway centerline leads to the runway edge */}
      <line x1={tcx} y1={330} x2={tcx} y2={RW.bottom} stroke={yellow} strokeWidth={2.5} />
      {/* runway holding position markings: two dashed lines on the runway side, two solid on the taxiway side */}
      {[0, 6].map((o) => (
        <line key={`d${o}`} x1={tx0} y1={hold + o} x2={tx1} y2={hold + o} stroke={yellow} strokeWidth={2.6} strokeDasharray="7 5" />
      ))}
      {[14, 20].map((o) => (
        <line key={`s${o}`} x1={tx0} y1={hold + o} x2={tx1} y2={hold + o} stroke={yellow} strokeWidth={2.6} />
      ))}

      {/* displaced threshold: arrows along the centerline, arrowheads across the runway before the bar */}
      {[
        [32, 76],
        [84, 124],
      ].map(([a, b]) => (
        <g key={a} fill={paint("displaced-threshold")}>
          <rect x={a} y={RW.cy - 2.5} width={b - a - 10} height="5" />
          <path d={`M${b - 12} ${RW.cy - 8}L${b} ${RW.cy}L${b - 12} ${RW.cy + 8}Z`} />
        </g>
      ))}
      {[-52, -26, 26, 52, 0].map((o) => (
        <path key={o} d={`M${130} ${RW.cy + o - 8}L${144} ${RW.cy + o}L${130} ${RW.cy + o + 8}Z`} fill={paint("displaced-threshold")} />
      ))}

      {/* threshold bar and threshold stripes */}
      <rect x={RW.bar} y={RW.top} width="7" height={RW.bottom - RW.top} fill={paint("threshold")} />
      <PairedBars x={164} length={58} offsets={[[12, 20], [26, 34], [40, 48], [54, 62]]} fill={paint("threshold")} />

      {/* runway designator, read from the approach end (digit tops toward the far end) */}
      <g fill={paint("runway-number")} fontSize="50" fontWeight="700" textAnchor="middle" className="font-display">
        {letter && (
          <text x={RW.cy} y={-236} transform="rotate(90)">
            {letter}
          </text>
        )}
        <text x={RW.cy} y={letter ? -268 : -246} transform="rotate(90)">
          {digits}
        </text>
      </g>

      {/* centerline stripes */}
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={310 + i * 50} y={RW.cy - 2.5} width="30" height="5" fill={paint("centerline")} />
      ))}
      {/* touchdown zone: three bars a side, then two bars a side further on */}
      <PairedBars x={318} length={40} offsets={[[30, 35], [40, 45], [50, 55]]} fill={paint("touchdown-zone")} />
      <PairedBars x={500} length={40} offsets={[[30, 35], [40, 45]]} fill={paint("touchdown-zone")} />
      {/* aiming point: one broad stripe either side of the centerline */}
      <PairedBars x={392} length={68} offsets={[[30, 54]]} fill={paint("aiming-point")} />

      {ring && <rect x={ring[0]} y={ring[1]} width={ring[2] - ring[0]} height={ring[3] - ring[1]} rx="6" fill="none" stroke={C.sky} strokeWidth={3} strokeDasharray="6 4" />}

      <Arrow from={[18, 306]} to={[74, 306]} color={C.navy} width={2.5} head={10} />
      <Label x={82} y={311} anchor="start" size={13} halo={C.successSoft}>
        Landing direction
      </Label>
      {showLabels && !hotspot && Object.entries(RW_LABELS).map(([id, l]) => <Callout key={id} at={l} label={l.text} size={14} emphasis={active === id} />)}
      {hotspot && <HotspotLayer targets={targetList(VISUALS["runway-markings"].targets, RW_ANCHORS)} hotspot={hotspot} r={15} hit={26} />}
    </DiagramFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Airport signs, drawn in their real colors (the colors are the code) */
/* ------------------------------------------------------------------ */

const SIGN_H = 60;
const SIGN_COLS = [120, 330, 540];
const SIGN_ROWS = [40, 176];

// Registry order: holding-position, no-entry, location, direction, destination, distance-remaining.
const SIGNS = {
  "holding-position": { col: 0, row: 0, w: 136, face: C.alert, ink: C.white, caption: "Runway holding position" },
  "no-entry": { col: 1, row: 0, w: 76, face: C.alert, ink: C.white, caption: "No entry" },
  location: { col: 2, row: 0, w: 64, face: C.navy, ink: C.amber, border: true, caption: "Taxiway location" },
  direction: { col: 0, row: 1, w: 116, face: C.amber, ink: C.navy, caption: "Direction" },
  destination: { col: 1, row: 1, w: 184, face: C.amber, ink: C.navy, caption: "Destination" },
  "distance-remaining": { col: 2, row: 1, w: 64, face: C.navy, ink: C.white, caption: "Runway distance remaining" },
};

function signBox(id) {
  const s = SIGNS[id];
  const cx = SIGN_COLS[s.col];
  const top = SIGN_ROWS[s.row];
  return { ...s, cx, top, left: cx - s.w / 2, right: cx + s.w / 2, mid: top + SIGN_H / 2 };
}

function SignArrow({ x, y, dir, color }) {
  // Arrow 34 wide centred on x, pointing left (-1) or right (1).
  const tip = x + dir * 17;
  const back = x - dir * 17;
  const neck = tip - dir * 15;
  return (
    <g fill={color}>
      <rect x={Math.min(back, neck)} y={y - 3.5} width={Math.abs(neck - back)} height="7" />
      <path d={`M${tip} ${y}L${neck} ${y - 12}L${neck} ${y + 12}Z`} />
    </g>
  );
}

function SignText({ x, y, color, children }) {
  return (
    <text x={x} y={y} fontSize="40" fontWeight="700" textAnchor="middle" fill={color} className="font-display">
      {children}
    </text>
  );
}

function SignFace({ id }) {
  const b = signBox(id);
  const base = b.top + 45; // baseline that centres 40 px capitals on the face
  let inscription;
  switch (id) {
    case "holding-position":
      inscription = <SignText x={b.cx} y={base} color={b.ink}>4-22</SignText>;
      break;
    case "no-entry":
      // White ring with a white horizontal bar through it.
      inscription = (
        <g>
          <circle cx={b.cx} cy={b.mid} r="20" fill="none" stroke={b.ink} strokeWidth={5} />
          <rect x={b.cx - 13} y={b.mid - 3.5} width="26" height="7" fill={b.ink} />
        </g>
      );
      break;
    case "direction":
      inscription = (
        <g>
          <SignArrow x={b.left + 34} y={b.mid} dir={-1} color={b.ink} />
          <SignText x={b.right - 32} y={base} color={b.ink}>C</SignText>
        </g>
      );
      break;
    case "destination":
      inscription = (
        <g>
          <SignText x={b.left + 66} y={base} color={b.ink}>RAMP</SignText>
          <SignArrow x={b.right - 28} y={b.mid} dir={1} color={b.ink} />
        </g>
      );
      break;
    case "location":
      inscription = <SignText x={b.cx} y={base} color={b.ink}>B</SignText>;
      break;
    default:
      inscription = <SignText x={b.cx} y={base} color={b.ink}>3</SignText>;
  }
  return (
    <g>
      {/* sign cabinet, then the face */}
      <rect x={b.left - 4} y={b.top - 4} width={b.w + 8} height={SIGN_H + 8} rx="6" fill={C.navy} />
      <rect x={b.left} y={b.top} width={b.w} height={SIGN_H} rx="3" fill={b.face} />
      {b.border && <rect x={b.left + 5} y={b.top + 5} width={b.w - 10} height={SIGN_H - 10} rx="2" fill="none" stroke={b.ink} strokeWidth={3} />}
      {inscription}
      <rect x={b.cx - b.w / 2 + 10} y={b.top + SIGN_H + 4} width="6" height="10" fill={C.inkMuted} />
      <rect x={b.cx + b.w / 2 - 16} y={b.top + SIGN_H + 4} width="6" height="10" fill={C.inkMuted} />
    </g>
  );
}

const SIGNS_ALT =
  "Six airport signs: a red runway holding position sign reading 4-22, a red no entry sign, a black taxiway location sign reading B with a yellow border, a yellow direction sign reading C with an arrow to the left, a yellow destination sign reading RAMP with an arrow to the right, and a black runway distance remaining sign reading 3.";

export function AirportSigns({ highlight, showLabels = false, alt = SIGNS_ALT, hotspot }) {
  const active = hotspot?.selected ?? highlight;
  const ids = VISUALS["airport-signs"].targets;
  const anchors = Object.fromEntries(
    ids.map((id) => {
      const b = signBox(id);
      return [id, { point: [b.left - 4, b.mid], marker: [b.left - 30, b.mid] }];
    }),
  );
  return (
    <DiagramFrame viewBox="0 0 640 290" alt={alt} hotspot={hotspot}>
      <rect x="0" y="0" width="640" height="290" rx="16" fill={C.white} />
      {ids.map((id) => {
        const b = signBox(id);
        return (
          <g key={id}>
            {active === id && <rect x={b.left - 11} y={b.top - 11} width={b.w + 22} height={SIGN_H + 22} rx="11" fill="none" stroke={C.sky} strokeWidth={3.5} />}
            <SignFace id={id} />
            {showLabels && !hotspot && (
              <Label x={b.cx} y={b.top + SIGN_H + 36} size={14} weight={active === id ? 700 : 600} color={active === id ? C.skyInk : C.navy}>
                {b.caption}
              </Label>
            )}
          </g>
        );
      })}
      {hotspot && <HotspotLayer targets={targetList(ids, anchors)} hotspot={hotspot} r={15} hit={24} />}
    </DiagramFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Traffic pattern, top view. Landing toward the right of the page      */
/* ------------------------------------------------------------------ */

// Runway from TP.x0 (approach end) to TP.x1 (departure end). The pattern sits on the pilot's left
// for left traffic (above the runway on the page) and is mirrored below it for right traffic.
const TP = { x0: 236, x1: 420, xUp: 520, xBase: 90, D: 150, rc: 22, e: 64 };

/** A filled arrowhead centred on `at`, pointing along the unit vector `dir`. */
function Head({ at, dir, color, size = 12 }) {
  const [x, y] = at;
  const [dx, dy] = dir;
  const f = size * 0.6;
  const w = size * 0.55;
  const pts = [
    [x + dx * f, y + dy * f],
    [x - dx * f - dy * w, y - dy * f + dx * w],
    [x - dx * f + dy * w, y - dy * f - dx * w],
  ];
  return <polygon points={pts.map((p) => p.map(r2).join(",")).join(" ")} fill={color} />;
}

function Windsock({ x, y }) {
  // Pole at x, sock streaming to the left: the wind blows from right to left, down the runway
  // toward the airplane on final.
  const bands = [0, 1, 2, 3, 4];
  const top = (i) => y + i * 1.6;
  const bot = (i) => y + 16 - i * 1.6;
  return (
    <g>
      <line x1={x} y1={y - 4} x2={x} y2={y + 44} stroke={C.navy} strokeWidth={3} strokeLinecap="round" />
      {bands.map((i) => {
        const xa = x - i * 10;
        const xb = x - (i + 1) * 10;
        return (
          <path
            key={i}
            d={`M${xa} ${r2(top(i))}L${xb} ${r2(top(i + 1))}L${xb} ${r2(bot(i + 1))}L${xa} ${r2(bot(i))}Z`}
            fill={i % 2 ? C.white : C.amber}
            stroke={C.navy}
            strokeWidth={1.4}
            strokeLinejoin="round"
          />
        );
      })}
    </g>
  );
}

const LEG_NAMES = {
  departure: "Departure leg",
  crosswind: "Crosswind leg",
  downwind: "Downwind leg",
  base: "Base leg",
  final: "Final approach",
  "entry-45": "45° entry",
};

export function TrafficPattern({ highlight, showLabels = true, direction = "left", alt, hotspot }) {
  const right = direction === "right";
  const side = right ? 1 : -1;
  const RY = right ? 92 : 262;
  const Y = (d) => RY + side * d; // d = distance from the runway toward the pattern side
  const { x0, x1, xUp, xBase, D, rc, e } = TP;
  const xMid = (x0 + x1) / 2;
  const active = hotspot?.selected ?? highlight;

  const legs = {
    departure: { d: `M${x1} ${Y(0)}H${xUp - rc}`, mid: [(x1 + xUp - rc) / 2, Y(0)], dir: [1, 0] },
    crosswind: { d: `M${xUp} ${Y(rc)}V${Y(D - rc)}`, mid: [xUp, Y(D / 2)], dir: [0, side] },
    downwind: { d: `M${xUp - rc} ${Y(D)}H${xBase + rc}`, mid: [xMid - 70, Y(D)], dir: [-1, 0] },
    base: { d: `M${xBase} ${Y(D - rc)}V${Y(rc)}`, mid: [xBase, Y(D / 2)], dir: [0, -side] },
    final: { d: `M${xBase + rc} ${Y(0)}H${x0}`, mid: [140, Y(0)], dir: [1, 0] },
  };
  const corners = [
    `M${xUp - rc} ${Y(0)}Q${xUp} ${Y(0)} ${xUp} ${Y(rc)}`,
    `M${xUp} ${Y(D - rc)}Q${xUp} ${Y(D)} ${xUp - rc} ${Y(D)}`,
    `M${xBase + rc} ${Y(D)}Q${xBase} ${Y(D)} ${xBase} ${Y(D - rc)}`,
    `M${xBase} ${Y(rc)}Q${xBase} ${Y(0)} ${xBase + rc} ${Y(0)}`,
  ];
  // The 45 degree entry joins downwind abeam midfield, heading the same way as downwind.
  const entryFrom = [xMid + e, Y(D + e)];
  const entryTo = [xMid + 5, Y(D + 5)];
  const entryMid = [xMid + e / 2, Y(D + e / 2)];

  const color = (id) => (active === id ? C.sky : C.navy);
  const width = (id) => (active === id ? 6 : 3.5);
  const text = (d) => Y(d) + 5; // baseline that centres 14 px text on Y(d)

  // Leader lines meet each leg just past its arrowhead, so the marker never hides the direction.
  const past = (id, by = 26) => [legs[id].mid[0] + legs[id].dir[0] * by, legs[id].mid[1] + legs[id].dir[1] * by];
  const anchors = {
    departure: { point: past("departure", 20), marker: [past("departure", 20)[0], Y(-46)] },
    crosswind: { point: past("crosswind"), marker: [xUp + 46, past("crosswind")[1]] },
    downwind: { point: past("downwind"), marker: [past("downwind")[0], Y(D + 44)] },
    base: { point: past("base"), marker: [xBase - 46, past("base")[1]] },
    final: { point: past("final"), marker: [past("final")[0], Y(-46)] },
    "entry-45": { point: entryMid, marker: [entryMid[0] + 66, Y(D + e / 2 + 14)] },
  };

  const description =
    alt ??
    `Top view of a runway with a ${right ? "right" : "left"}-hand rectangular traffic pattern: departure, crosswind, downwind, base and final legs, and a 45 degree entry joining downwind abeam midfield. A windsock shows the wind blowing down the runway toward the airplane on final, so it lands into the wind.`;

  return (
    <DiagramFrame viewBox="0 0 640 350" alt={description} hotspot={hotspot}>
      <rect x="0" y="0" width="640" height="350" rx="16" fill={C.white} />
      {/* runway with threshold stripes and a dashed centerline */}
      <rect x={x0} y={RY - 9} width={x1 - x0} height="18" rx="2" fill={C.navy800} />
      {[x0 + 4, x1 - 16].map((sx) =>
        [-6, -2, 2, 6].map((o) => <rect key={`${sx}${o}`} x={sx} y={RY + o - 1} width="12" height="2" fill={C.white} />),
      )}
      <line x1={x0 + 24} y1={RY} x2={x1 - 24} y2={RY} stroke={C.white} strokeWidth={1.6} strokeDasharray="10 8" />

      {/* the circuit: corners first, then each leg so a highlighted leg sits on top */}
      <g fill="none" strokeLinecap="round">
        {corners.map((d) => (
          <path key={d} d={d} stroke={C.navy} strokeWidth={3.5} />
        ))}
        {Object.entries(legs)
          .sort(([a]) => (a === active ? 1 : -1))
          .map(([id, l]) => (
            <path key={id} d={l.d} stroke={color(id)} strokeWidth={width(id)} />
          ))}
      </g>
      {Object.entries(legs).map(([id, l]) => (
        <Head key={id} at={l.mid} dir={l.dir} color={color(id)} size={active === id ? 16 : 13} />
      ))}
      <Arrow from={entryFrom} to={entryTo} color={color("entry-45")} width={active === "entry-45" ? 5 : 3.5} head={13} dashed />

      {/* airplane on final, nose toward the runway */}
      <g transform={`translate(206 ${Y(0)}) rotate(90) scale(1.15)`}>
        <path d="M0 -11 L2.4 -3 L12 2 L12 4.5 L2.2 2 L2 8 L5.5 10.5 L5.5 12.5 L0 11.5 L-5.5 12.5 L-5.5 10.5 L-2 8 L-2.2 2 L-12 4.5 L-12 2 L-2.4 -3 Z" fill={C.navy} stroke={C.white} strokeWidth={1.2} />
      </g>

      <Windsock x={xMid + 54} y={right ? RY - 74 : RY + 28} />
      <Label x={xMid + 64} y={right ? RY - 58 : RY + 44} anchor="start" size={13} color={C.inkSoft}>
        Wind
      </Label>

      {showLabels && !hotspot && (
        <g>
          <Label x={legs.departure.mid[0]} y={text(-22)} size={14} weight={700} color={active === "departure" ? C.skyInk : C.navy}>
            {LEG_NAMES.departure}
          </Label>
          <Label x={xUp - 14} y={text(D / 2)} anchor="end" size={14} weight={700} color={active === "crosswind" ? C.skyInk : C.navy}>
            {LEG_NAMES.crosswind}
          </Label>
          <Label x={xMid - 70} y={text(D - 24)} size={14} weight={700} color={active === "downwind" ? C.skyInk : C.navy}>
            {LEG_NAMES.downwind}
          </Label>
          <Label x={xBase + 14} y={text(D / 2)} anchor="start" size={14} weight={700} color={active === "base" ? C.skyInk : C.navy}>
            {LEG_NAMES.base}
          </Label>
          <Label x={(xBase + rc + x0) / 2} y={text(-22)} size={14} weight={700} color={active === "final" ? C.skyInk : C.navy}>
            {LEG_NAMES.final}
          </Label>
          <Label x={entryFrom[0] + 10} y={text(D + e - 4)} anchor="start" size={14} weight={700} color={active === "entry-45" ? C.skyInk : C.navy}>
            {LEG_NAMES["entry-45"]}
          </Label>
        </g>
      )}
      <Label x={16} y={right ? 338 : 24} anchor="start" size={13} color={C.inkSoft}>
        {right ? "Right traffic: every turn is to the right" : "Left traffic: every turn is to the left"}
      </Label>
      {hotspot && <HotspotLayer targets={targetList(VISUALS["traffic-pattern"].targets, anchors)} hotspot={hotspot} r={15} hit={26} />}
    </DiagramFrame>
  );
}
