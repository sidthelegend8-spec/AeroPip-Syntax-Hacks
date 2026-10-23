import { VISUALS } from "@/content/visuals";
import { AIRFIELDS, TRAINING_AREA, getAirfield } from "@/lib/training-area";
import { bearingVector, clamp, fmtHeading, norm360, num, pathFrom, polar, r2, rad } from "./geometry";
import { Arrow, C, DiagramFrame, HotspotLayer, Label, targetList } from "./primitives";

const ROSE_LABELS = { 0: "N", 30: "3", 60: "6", 90: "E", 120: "12", 150: "15", 180: "S", 210: "21", 240: "24", 270: "W", 300: "30", 330: "33" };

/* ------------------------------------------------------------------ */
/* Compass rose, north up                                              */
/* ------------------------------------------------------------------ */

export function CompassRose({ heading, course, windFrom, alt }) {
  const cx = 160;
  const cy = 160;
  const ticks = [];
  for (let d = 0; d < 360; d += 5) {
    const len = d % 30 === 0 ? 16 : d % 10 === 0 ? 10 : 6;
    const [x1, y1] = polar(cx, cy, 128, d);
    const [x2, y2] = polar(cx, cy, 128 - len, d);
    ticks.push(<line key={d} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.navy} strokeWidth={d % 30 === 0 ? 2.4 : 1.2} />);
  }
  const hasHeading = typeof heading === "number";
  const hasCourse = typeof course === "number";
  const hasWind = typeof windFrom === "number";
  const readouts = [
    hasHeading && `Heading ${fmtHeading(heading)}°`,
    hasCourse && `Course ${fmtHeading(course)}°`,
    hasWind && `Wind from ${fmtHeading(windFrom)}°`,
  ].filter(Boolean);
  return (
    <DiagramFrame viewBox={`0 0 320 ${readouts.length ? 352 : 320}`} alt={alt}>
      <circle cx={cx} cy={cy} r="132" fill={C.white} stroke={C.navy} strokeWidth={2.5} />
      <circle cx={cx} cy={cy} r="78" fill={C.mist} stroke={C.line} />
      {ticks}
      {Object.entries(ROSE_LABELS).map(([d, t]) => {
        const [x, y] = polar(cx, cy, 98, Number(d));
        const cardinal = /[NESW]/.test(t);
        return (
          <text key={d} x={x} y={y + 6} textAnchor="middle" fontSize={cardinal ? 19 : 15} fontWeight="700" fill={cardinal ? C.navy : C.inkSoft} className="font-display">
            {t}
          </text>
        );
      })}
      {hasCourse && (
        <g>
          <line x1={cx} y1={cy} x2={polar(cx, cy, 126, course)[0]} y2={polar(cx, cy, 126, course)[1]} stroke={C.success} strokeWidth={3} strokeDasharray="8 6" />
          <circle cx={polar(cx, cy, 126, course)[0]} cy={polar(cx, cy, 126, course)[1]} r="5" fill={C.success} />
        </g>
      )}
      {hasWind &&
        (() => {
          const start = polar(cx, cy, 152, windFrom);
          const end = polar(cx, cy, 92, windFrom);
          return <Arrow from={start} to={end} color={C.amberInk} width={5} head={16} />;
        })()}
      {hasHeading && (
        <g transform={`rotate(${r2(norm360(heading))} ${cx} ${cy})`}>
          <line x1={cx} y1={cy} x2={cx} y2={cy - 70} stroke={C.sky} strokeWidth={3} />
          <path
            d={`M${cx} ${cy - 30} L${cx + 3.5} ${cy - 10} L${cx + 26} ${cy} L${cx + 26} ${cy + 5} L${cx + 3.5} ${cy + 1} L${cx + 3} ${cy + 18} L${cx + 10} ${cy + 24} L${cx + 10} ${cy + 27} L${cx} ${cy + 25} L${cx - 10} ${cy + 27} L${cx - 10} ${cy + 24} L${cx - 3} ${cy + 18} L${cx - 3.5} ${cy + 1} L${cx - 26} ${cy + 5} L${cx - 26} ${cy} L${cx - 3.5} ${cy - 10} Z`}
            fill={C.navy}
          />
        </g>
      )}
      {!hasHeading && <circle cx={cx} cy={cy} r="4" fill={C.navy} />}
      {readouts.length > 0 && (
        <Label x={cx} y={344} size={14} mono halo={null}>
          {readouts.join("   ")}
        </Label>
      )}
    </DiagramFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Globe with parallels and meridians (orthographic projection)        */
/* ------------------------------------------------------------------ */

const G = { cx: 170, cy: 166, R: 134, lat0: 20, lon0: -30 };

function project(lat, lon) {
  const phi = rad(lat);
  const lam = rad(lon - G.lon0);
  const phi0 = rad(G.lat0);
  const cosc = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(lam);
  const x = G.R * Math.cos(phi) * Math.sin(lam);
  const y = G.R * (Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(lam));
  return { p: [G.cx + x, G.cy - y], visible: cosc >= 0 };
}

function visiblePaths(samples) {
  const paths = [];
  let run = [];
  for (const s of samples) {
    if (s.visible) run.push(s.p);
    else if (run.length) {
      paths.push(run);
      run = [];
    }
  }
  if (run.length) paths.push(run);
  return paths.filter((r) => r.length > 1).map((r) => pathFrom(r));
}

const parallel = (lat) => visiblePaths(Array.from({ length: 181 }, (_, i) => project(lat, -180 + i * 2)));
const meridian = (lon) => visiblePaths(Array.from({ length: 91 }, (_, i) => project(-90 + i * 2, lon)));

export function GlobeGrid({ mark, emphasis = "both", alt, hotspot }) {
  const dimLat = emphasis === "longitude";
  const dimLon = emphasis === "latitude";
  const parallels = [-60, -30, 30, 60];
  const meridians = [-150, -120, -90, -60, -30, 30, 60, 90, 120, 150, 180];
  const anchors = {
    equator: { point: project(0, -75).p, marker: [project(0, -75).p[0] - 6, project(0, -75).p[1] + 34] },
    "prime-meridian": { point: project(38, 0).p, marker: [project(38, 0).p[0] + 30, project(38, 0).p[1] - 10] },
    parallel: { point: project(60, -55).p, marker: [project(60, -55).p[0] - 30, project(60, -55).p[1] - 18] },
    meridian: { point: project(-20, -90).p, marker: [project(-20, -90).p[0] - 30, project(-20, -90).p[1] + 10] },
  };
  const m = mark && project(num(mark.lat, 0), num(mark.lon, 0));
  const fmt = (v, pos, neg) => `${Math.abs(v)}°${v >= 0 ? pos : neg}`;
  return (
    <DiagramFrame viewBox="0 0 340 340" alt={alt} hotspot={hotspot}>
      <circle cx={G.cx} cy={G.cy} r={G.R} fill={C.skySoft} stroke={C.navy} strokeWidth={2.5} />
      <g fill="none" strokeLinecap="round">
        {parallels.flatMap((lat) => parallel(lat).map((d, i) => <path key={`p${lat}${i}`} d={d} stroke={C.skyInk} strokeWidth={1.4} opacity={dimLat ? 0.25 : 0.85} />))}
        {meridians.flatMap((lon) => meridian(lon).map((d, i) => <path key={`m${lon}${i}`} d={d} stroke={C.navy} strokeWidth={1.2} opacity={dimLon ? 0.2 : 0.6} />))}
        {parallel(0).map((d, i) => (
          <path key={`eq${i}`} d={d} stroke={C.skyInk} strokeWidth={3.5} opacity={dimLat ? 0.35 : 1} />
        ))}
        {meridian(0).map((d, i) => (
          <path key={`pm${i}`} d={d} stroke={C.amberInk} strokeWidth={3.5} opacity={dimLon ? 0.35 : 1} />
        ))}
      </g>
      {!hotspot && (
        <>
          <Label x={project(0, -78).p[0]} y={project(0, -78).p[1] + 18} size={13} color={C.skyInk} weight={700}>
            Equator
          </Label>
          <Label x={project(42, 0).p[0] + 8} y={project(42, 0).p[1]} anchor="start" size={13} color={C.amberInk} weight={700}>
            Prime meridian
          </Label>
          {[30, 60, -30].map((lat) => (
            <Label key={lat} x={project(lat, -88).p[0] + 4} y={project(lat, -88).p[1] - 4} anchor="start" size={11} color={C.inkSoft}>
              {fmt(lat, "N", "S")}
            </Label>
          ))}
          {[-90, -60, 30].map((lon) => (
            <Label key={lon} x={project(-6, lon).p[0]} y={project(-6, lon).p[1] + 12} size={11} color={C.inkSoft}>
              {fmt(lon, "E", "W")}
            </Label>
          ))}
        </>
      )}
      {(() => {
        const np = project(90, 0).p;
        return (
          <g>
            <circle cx={np[0]} cy={np[1]} r="4" fill={C.navy} />
            <Label x={np[0]} y={np[1] - 10} size={12} weight={700}>
              North Pole
            </Label>
          </g>
        );
      })()}
      {m?.visible && (
        <g>
          <circle cx={m.p[0]} cy={m.p[1]} r="7" fill={C.alert} stroke={C.white} strokeWidth={2.5} />
          <Label x={m.p[0] + 12} y={m.p[1] - 8} anchor="start" size={13} weight={700}>
            {`${fmt(mark.lat, "N", "S")} ${fmt(mark.lon, "E", "W")}`}
          </Label>
        </g>
      )}
      {hotspot && <HotspotLayer targets={targetList(VISUALS["globe-grid"].targets, anchors)} hotspot={hotspot} r={13} hit={22} />}
    </DiagramFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Stylised, fictional sectional-chart excerpt                         */
/* ------------------------------------------------------------------ */

function AirportSymbol({ x, y, tone }) {
  const stroke = tone === "towered" ? C.skyInk : C.navy;
  return (
    <g>
      <circle cx={x} cy={y} r="15" fill={tone === "towered" ? C.sky : C.white} stroke={stroke} strokeWidth={3} />
      <rect x={x - 2.5} y={y - 11} width="5" height="22" rx="1" fill={stroke} transform={`rotate(35 ${x} ${y})`} />
      <rect x={x - 2.5} y={y - 9} width="5" height="18" rx="1" fill={stroke} transform={`rotate(-50 ${x} ${y})`} />
      {[0, 90, 180, 270].map((d) => {
        const [x1, y1] = polar(x, y, 15, d);
        const [x2, y2] = polar(x, y, 21, d);
        return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={3} />;
      })}
    </g>
  );
}

const CHART_ANCHORS = {
  "airport-towered": { point: [470, 112], marker: [430, 70] },
  "airport-nontowered": { point: [214, 286], marker: [170, 246] },
  vor: { point: [446, 300], marker: [380, 262] },
  obstacle: { point: [92, 156], marker: [60, 116] },
  mef: { point: [170, 70], marker: [232, 52] },
};

export function ChartExcerpt({ highlight, showLegend = false, alt, hotspot }) {
  const active = hotspot?.selected ?? highlight;
  const ring = (id, x, y, r = 34) => active === id && <circle cx={x} cy={y} r={r} fill="none" stroke={C.sky} strokeWidth={4} />;
  const height = showLegend ? 500 : 400;
  return (
    <DiagramFrame viewBox={`0 0 640 ${height}`} alt={alt} hotspot={hotspot}>
      <rect x="0" y="0" width="640" height="400" rx="16" fill={C.white} />
      {/* terrain tint and contours */}
      <path d="M0 0 H330 V190 H0 Z" fill={C.amberSoft} opacity={0.55} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${-10 + i * 18} ${40 + i * 26} C 80 ${20 + i * 24}, 160 ${70 + i * 18}, 300 ${30 + i * 30}`} fill="none" stroke={C.amberInk} strokeWidth={1} opacity={0.35} />
      ))}
      {/* lake and river */}
      <path d="M300 228 C 330 204, 392 210, 400 240 C 408 268, 360 282, 330 272 C 300 264, 282 248, 300 228 Z" fill={C.skySoft} stroke={C.sky} strokeWidth={1.5} />
      <path d="M400 240 C 470 250, 520 220, 640 236" fill="none" stroke={C.sky} strokeWidth={3} />
      {/* highway */}
      <path d="M0 352 C 160 330, 320 380, 640 338" fill="none" stroke={C.lineStrong} strokeWidth={5} />
      <path d="M0 352 C 160 330, 320 380, 640 338" fill="none" stroke={C.white} strokeWidth={1.5} />
      {/* latitude/longitude ticks */}
      <line x1="330" y1="0" x2="330" y2="400" stroke={C.navy} strokeWidth={1.2} />
      <line x1="0" y1="190" x2="640" y2="190" stroke={C.navy} strokeWidth={1.2} />
      {Array.from({ length: 16 }, (_, i) => (
        <line key={`v${i}`} x1="324" y1={i * 25 + 6} x2="336" y2={i * 25 + 6} stroke={C.navy} strokeWidth={1} />
      ))}
      {Array.from({ length: 26 }, (_, i) => (
        <line key={`h${i}`} x1={i * 25 + 4} y1="184" x2={i * 25 + 4} y2="196" stroke={C.navy} strokeWidth={1} />
      ))}
      {/* maximum elevation figure */}
      {ring("mef", 170, 76, 42)}
      <text x="160" y="100" textAnchor="middle" fontSize="64" fontWeight="700" fill={C.navy} className="font-display">
        3
      </text>
      <text x="190" y="72" textAnchor="middle" fontSize="32" fontWeight="700" fill={C.navy} className="font-display">
        5
      </text>
      {/* obstacle */}
      {ring("obstacle", 92, 156, 30)}
      <path d="M84 170 L92 140 L100 170" fill="none" stroke={C.navy} strokeWidth={3} strokeLinejoin="round" />
      <circle cx="92" cy="174" r="3" fill={C.navy} />
      <Label x={106} y={146} anchor="start" size={15} weight={700} halo={C.amberSoft}>
        1249
      </Label>
      <Label x={106} y={164} anchor="start" size={13} halo={C.amberSoft}>
        (319)
      </Label>
      {/* towered airport */}
      {ring("airport-towered", 470, 112)}
      <AirportSymbol x={470} y={112} tone="towered" />
      <g className="font-display" fontWeight="700" fill={C.skyInk}>
        <text x="500" y="100" fontSize="14">
          ALDER FIELD (ALD)
        </text>
        <text x="500" y="118" fontSize="13">
          CT 118.3
        </text>
        <text x="500" y="135" fontSize="13">
          420 L 50 122.95
        </text>
      </g>
      {/* non-towered airport */}
      {ring("airport-nontowered", 214, 286)}
      <AirportSymbol x={214} y={286} tone="nontowered" />
      <g className="font-display" fontWeight="700" fill={C.navy}>
        <text x="96" y="318" fontSize="14">
          BIRCH POINT (BCH)
        </text>
        <text x="96" y="336" fontSize="13">
          CTAF 122.8
        </text>
        <circle cx="184" cy="331" r="7.5" fill="none" stroke={C.navy} strokeWidth={1.8} />
        <text x="184" y="335.5" fontSize="10" textAnchor="middle">
          C
        </text>
        <text x="96" y="353" fontSize="13">
          1150 L 32
        </text>
      </g>
      {/* VOR with compass rose */}
      {ring("vor", 446, 300, 50)}
      <circle cx="446" cy="300" r="40" fill="none" stroke={C.skyInk} strokeWidth={1.5} />
      {Array.from({ length: 36 }, (_, i) => {
        const [x1, y1] = polar(446, 300, 40, i * 10);
        const [x2, y2] = polar(446, 300, i % 9 === 0 ? 30 : 35, i * 10);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.skyInk} strokeWidth={1.2} />;
      })}
      <path d={pathFrom(Array.from({ length: 6 }, (_, i) => polar(446, 300, 10, i * 60 + 30)), true)} fill={C.white} stroke={C.navy} strokeWidth={2.2} />
      <circle cx="446" cy="300" r="2.5" fill={C.navy} />
      <rect x="496" y="276" width="132" height="44" rx="4" fill={C.white} stroke={C.skyInk} strokeWidth={1.5} />
      <g className="font-display" fontWeight="700" fill={C.skyInk}>
        <text x="562" y="294" fontSize="12" textAnchor="middle">
          CEDAR VALLEY
        </text>
        <text x="562" y="312" fontSize="12" textAnchor="middle">
          112.4 CDV
        </text>
      </g>
      <rect x="430" y="370" width="200" height="22" rx="11" fill={C.navy} />
      <text x="530" y="385" fontSize="11.5" fontWeight="700" textAnchor="middle" fill={C.cloud} className="font-display">
        Illustration only. Not for navigation.
      </text>
      {showLegend && (
        <g className="font-display" fontSize="12.5" fill={C.navy}>
          <rect x="0" y="408" width="640" height="92" rx="14" fill={C.mist} />
          <text x="18" y="432" fontWeight="700">
            Legend (real charts print towered airports in blue and non-towered airports in magenta)
          </text>
          <text x="18" y="454">Filled airport symbol with CT frequency: towered airport</text>
          <text x="18" y="474">Open airport symbol with CTAF frequency: non-towered airport</text>
          <text x="340" y="454">Hexagon in a compass rose: VOR</text>
          <text x="340" y="474">Tower symbol: obstacle, MSL height over (AGL)</text>
          <text x="18" y="494">Large figure: maximum elevation figure (MEF), 3,500 ft MSL here</text>
        </g>
      )}
      {hotspot && <HotspotLayer targets={targetList(VISUALS["chart-excerpt"].targets, CHART_ANCHORS)} hotspot={hotspot} r={15} hit={26} />}
    </DiagramFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Wind triangle                                                       */
/* ------------------------------------------------------------------ */

export function WindTriangle({ course = 90, tas = 105, windFrom = 360, windSpeed = 20, alt, hotspot }) {
  const tc = norm360(num(course, 90));
  const T = Math.max(40, num(tas, 105));
  const V = clamp(num(windSpeed, 20), 0, T * 0.8);
  const W = norm360(num(windFrom, 360));
  const wca = V ? Math.asin(clamp((V * Math.sin(rad(W - tc))) / T, -1, 1)) * (180 / Math.PI) : 0;
  const th = norm360(tc + wca);
  const gs = T * Math.cos(rad(wca)) - V * Math.cos(rad(W - tc));
  const hv = bearingVector(th).map((c) => c * T);
  const wv = bearingVector(W + 180).map((c) => c * V);
  // Fit O, O+H and O+H+W into the drawing area.
  const pts = [
    [0, 0],
    hv,
    [hv[0] + wv[0], hv[1] + wv[1]],
  ];
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const box = { x: 40, y: 60, w: 340, h: 220 };
  const s = Math.min(box.w / Math.max(1, Math.max(...xs) - Math.min(...xs)), box.h / Math.max(1, Math.max(...ys) - Math.min(...ys)), 2.4);
  const ox = box.x + (box.w - (Math.max(...xs) - Math.min(...xs)) * s) / 2 - Math.min(...xs) * s;
  const oy = box.y + (box.h - (Math.max(...ys) - Math.min(...ys)) * s) / 2 - Math.min(...ys) * s;
  const O = [ox, oy];
  const A = [ox + hv[0] * s, oy + hv[1] * s];
  const B = [A[0] + wv[0] * s, A[1] + wv[1] * s];
  const cdir = bearingVector(tc);
  const ext = [B[0] + cdir[0] * 46, B[1] + cdir[1] * 46];
  const back = [O[0] - cdir[0] * 30, O[1] - cdir[1] * 30];
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const anchors = {
    "course-line": { point: ext, marker: [ext[0] + 4, ext[1] - 30] },
    "heading-vector": { point: mid(O, A), marker: [mid(O, A)[0] - 6, mid(O, A)[1] - 34] },
    "wind-vector": { point: V ? mid(A, B) : A, marker: [(V ? mid(A, B) : A)[0] + 32, (V ? mid(A, B) : A)[1] + 4] },
  };
  const wcaText = Math.round(wca) === 0 ? "0°" : `${Math.abs(Math.round(wca))}° ${wca > 0 ? "R" : "L"}`;
  return (
    <DiagramFrame viewBox="0 0 420 360" alt={alt} hotspot={hotspot}>
      <rect x="0" y="0" width="420" height="360" rx="16" fill={C.white} />
      <g transform="translate(30 34)">
        <Arrow from={[0, 16]} to={[0, -14]} color={C.navy} width={2.4} head={9} />
        <Label x={0} y={30} size={12} weight={700}>
          N
        </Label>
      </g>
      <line x1={r2(back[0])} y1={r2(back[1])} x2={r2(ext[0])} y2={r2(ext[1])} stroke={C.navy} strokeWidth={2} strokeDasharray="8 6" />
      <Arrow from={O} to={B} color={C.success} width={4} head={14} />
      <Arrow from={O} to={A} color={C.sky} width={4.5} head={14} />
      {V > 0 && <Arrow from={A} to={B} color={C.amberInk} width={4} head={13} />}
      <circle cx={r2(O[0])} cy={r2(O[1])} r="4" fill={C.navy} />
      {!hotspot && (
        <>
          <Label x={mid(O, A)[0] - 8} y={mid(O, A)[1] - 12} anchor="end" size={12.5} color={C.skyInk} weight={700}>
            {`Heading ${fmtHeading(th)}°, TAS ${Math.round(T)} kt`}
          </Label>
          {V > 0 && (
            <Label x={mid(A, B)[0] + 10} y={mid(A, B)[1]} anchor="start" size={12.5} color={C.amberInk} weight={700}>
              {`Wind ${fmtHeading(W)}° at ${Math.round(V)} kt`}
            </Label>
          )}
          <Label x={mid(O, B)[0] + 6} y={mid(O, B)[1] + 22} anchor="middle" size={12.5} color={C.success} weight={700}>
            {`Track ${fmtHeading(tc)}°, GS ${Math.round(gs)} kt`}
          </Label>
          <Label x={ext[0]} y={ext[1] + (cdir[1] > 0 ? 18 : -10)} size={11.5} color={C.inkSoft}>
            True course
          </Label>
        </>
      )}
      <rect x="20" y="314" width="380" height="32" rx="10" fill={C.mist} />
      <Label x={210} y={335} size={13} mono halo={null}>
        {`TC ${fmtHeading(tc)}°  WCA ${wcaText}  TH ${fmtHeading(th)}°  GS ${Math.round(gs)} kt`}
      </Label>
      {hotspot && <HotspotLayer targets={targetList(VISUALS["wind-triangle"].targets, anchors)} hotspot={hotspot} r={14} hit={24} />}
    </DiagramFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Route map of the fictional training area                            */
/* ------------------------------------------------------------------ */

const MAP = { ox: 34, oy: 376, s: 2 };
const mx = (x) => MAP.ox + x * MAP.s;
const my = (y) => MAP.oy - y * MAP.s;

export function RouteMap({ from, to, selectable = false, selected, onAirfieldSelect, alt }) {
  const a = from && getAirfield(from);
  const b = to && getAirfield(to);
  const grid = [];
  for (let v = 0; v <= TRAINING_AREA.widthNm; v += 10) {
    const strong = v % 50 === 0;
    grid.push(<line key={`gx${v}`} x1={mx(v)} y1={my(0)} x2={mx(v)} y2={my(TRAINING_AREA.heightNm)} stroke={C.navy} strokeOpacity={strong ? 0.14 : 0.06} />);
    grid.push(<line key={`gy${v}`} x1={mx(0)} y1={my(v)} x2={mx(TRAINING_AREA.widthNm)} y2={my(v)} stroke={C.navy} strokeOpacity={strong ? 0.14 : 0.06} />);
  }
  let route = null;
  if (a && b && a.id !== b.id) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy);
    const tc = norm360((Math.atan2(dx, dy) * 180) / Math.PI);
    const m = [mx((a.x + b.x) / 2), my((a.y + b.y) / 2)];
    const nrm = [-dy / dist, -dx / dist]; // perpendicular in screen space
    const lbl = [m[0] + nrm[0] * 30, m[1] + nrm[1] * 30];
    route = (
      <g>
        <line x1={mx(a.x)} y1={my(a.y)} x2={mx(b.x)} y2={my(b.y)} stroke={C.sky} strokeWidth={4.5} strokeLinecap="round" />
        <g transform={`translate(${r2(m[0])} ${r2(m[1])}) rotate(${r2(tc)})`}>
          <path d="M0 -11 L2.4 -3 L12 2 L12 4.5 L2.2 2 L2 8 L5.5 10.5 L5.5 12.5 L0 11.5 L-5.5 12.5 L-5.5 10.5 L-2 8 L-2.2 2 L-12 4.5 L-12 2 L-2.4 -3 Z" fill={C.navy} stroke={C.white} strokeWidth={1.2} />
        </g>
        <g transform={`translate(${r2(clamp(lbl[0], 70, 330))} ${r2(clamp(lbl[1], 30, 360))})`}>
          <rect x="-56" y="-15" width="112" height="30" rx="8" fill={C.navy} />
          <text x="0" y="5" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.cloud} className="font-mono">
            {`${dist.toFixed(1)} NM · ${fmtHeading(tc)}°`}
          </text>
        </g>
      </g>
    );
  }
  const sel = selected ?? { from, to };
  return (
    <DiagramFrame viewBox="0 0 410 410" alt={alt} hotspot={selectable ? {} : undefined}>
      <rect x={mx(0)} y={my(TRAINING_AREA.heightNm)} width={TRAINING_AREA.widthNm * MAP.s} height={TRAINING_AREA.heightNm * MAP.s} rx="10" fill={C.white} stroke={C.line} />
      {grid}
      <path d={`M${mx(118)} ${my(118)} C ${mx(128)} ${my(132)}, ${mx(146)} ${my(136)}, ${mx(160)} ${my(130)} C ${mx(170)} ${my(124)}, ${mx(156)} ${my(108)}, ${mx(140)} ${my(108)} C ${mx(126)} ${my(108)}, ${mx(112)} ${my(108)}, ${mx(118)} ${my(118)} Z`} fill={C.skySoft} />
      <path d={`M${mx(0)} ${my(60)} C ${mx(40)} ${my(70)}, ${mx(70)} ${my(40)}, ${mx(110)} ${my(55)} S ${mx(150)} ${my(70)}, ${mx(170)} ${my(64)}`} fill="none" stroke={C.sky} strokeWidth={2} opacity={0.7} />
      {route}
      {AIRFIELDS.map((f) => {
        const x = mx(f.x);
        const y = my(f.y);
        const isFrom = sel?.from === f.id;
        const isTo = sel?.to === f.id;
        const labelLeft = f.x > 120;
        const inner = (
          <>
            {(isFrom || isTo) && <circle cx={x} cy={y} r="14" fill="none" stroke={isFrom ? C.sky : C.amberInk} strokeWidth={3.5} />}
            <circle cx={x} cy={y} r="8" fill={C.white} stroke={C.navy} strokeWidth={2.5} />
            <circle cx={x} cy={y} r="3" fill={C.navy} />
            <Label x={labelLeft ? x - 18 : x + 18} y={y - 3} anchor={labelLeft ? "end" : "start"} size={13} weight={700}>
              {f.id}
            </Label>
            <Label x={labelLeft ? x - 18 : x + 18} y={y + 12} anchor={labelLeft ? "end" : "start"} size={10.5} color={C.inkSoft}>
              {f.name}
            </Label>
          </>
        );
        if (!selectable) return <g key={f.id}>{inner}</g>;
        return (
          <g
            key={f.id}
            role="button"
            tabIndex={0}
            aria-label={`Select ${f.name} (${f.id})`}
            className="group cursor-pointer outline-none"
            onClick={() => onAirfieldSelect?.(f.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onAirfieldSelect?.(f.id);
              }
            }}
          >
            <circle cx={x} cy={y} r="22" fill="transparent" />
            <circle cx={x} cy={y} r="18" fill="none" stroke={C.sky} strokeWidth={3} className="opacity-0 transition-opacity group-hover:opacity-50 group-focus-visible:opacity-100" />
            {inner}
          </g>
        );
      })}
      <g transform={`translate(${mx(TRAINING_AREA.widthNm) - 14} ${my(TRAINING_AREA.heightNm) + 30})`}>
        <Arrow from={[0, 12]} to={[0, -16]} color={C.navy} width={2.4} head={9} />
        <Label x={0} y={28} size={11} weight={700}>
          N
        </Label>
      </g>
      <g transform={`translate(${mx(4)} ${my(4)})`}>
        <line x1="0" y1="-8" x2={20 * MAP.s} y2="-8" stroke={C.navy} strokeWidth={2.5} />
        <line x1="0" y1="-13" x2="0" y2="-3" stroke={C.navy} strokeWidth={2} />
        <line x1={20 * MAP.s} y1="-13" x2={20 * MAP.s} y2="-3" stroke={C.navy} strokeWidth={2} />
        <Label x={20 * MAP.s + 6} y={-4} anchor="start" size={10.5}>
          20 NM
        </Label>
      </g>
      <Label x={mx(3)} y={my(TRAINING_AREA.heightNm) + 18} anchor="start" size={12} weight={700}>
        Fictional training area
      </Label>
      <Label x={mx(3)} y={my(TRAINING_AREA.heightNm) + 33} anchor="start" size={10.5} color={C.inkSoft}>
        {`True north up · Variation ${TRAINING_AREA.variation.degrees}°${TRAINING_AREA.variation.direction}`}
      </Label>
    </DiagramFrame>
  );
}
