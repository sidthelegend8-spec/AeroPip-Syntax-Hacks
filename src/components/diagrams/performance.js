import { C, Arrow, DiagramFrame, HotspotLayer, Label, targetList } from "./primitives";
import { num, pathFrom, r2 } from "./geometry";
import { MAP_PLANE } from "./trainer";
import { VISUALS } from "@/content/visuals";
import { EXAMPLE_AIRPLANE, EXAMPLE_NOTICE, TAKEOFF_TABLE, forwardLimitAt, windComponents } from "@/lib/performance/example-airplane";

const fmt = (n) => Math.round(n).toLocaleString("en-US");
const tint = (on) => (on ? { fill: C.mainFill, stroke: C.main, strokeWidth: 3 } : null);

/* ---------------------------------------------------------------------------------------------- */
/* CG envelope                                                                                     */
/* ---------------------------------------------------------------------------------------------- */

const CG = { minIn: 34, maxIn: 47, minLb: 1500, maxLb: 2500, left: 92, right: 600, top: 70, bottom: 350 };
const cgX = (inches) => CG.left + ((inches - CG.minIn) / (CG.maxIn - CG.minIn)) * (CG.right - CG.left);
const lbY = (lb) => CG.bottom - ((lb - CG.minLb) / (CG.maxLb - CG.minLb)) * (CG.bottom - CG.top);
const clampX = (x) => Math.min(CG.right, Math.max(CG.left, x));
const clampY = (y) => Math.min(CG.bottom, Math.max(CG.top, y));

const CG_ALT =
  "CG envelope of the example trainer: weight up the side, CG in inches across the bottom, with the allowed area shaded between the forward limit, the aft limit and the maximum weight.";

const A = EXAMPLE_AIRPLANE;
const midFwd = [(A.forwardLimit.lowArmIn + A.forwardLimit.maxArmIn) / 2, (A.forwardLimit.lowWeightLb + A.maxWeightLb) / 2];

const CG_ANCHORS = {
  "aft-limit": { point: [cgX(A.aftLimitIn), lbY(1800)], marker: [618, lbY(1800)] },
  envelope: { point: [cgX(42.5), lbY(1950)], marker: [cgX(42.5), lbY(1950)] },
  "forward-limit": { point: [cgX(midFwd[0]), lbY(midFwd[1])], marker: [cgX(midFwd[0]) - 56, lbY(midFwd[1]) - 34] },
  "max-weight": { point: [cgX(43), lbY(A.maxWeightLb)], marker: [cgX(43), 42] },
};

function outside({ cgIn, weightLb }) {
  return weightLb > A.maxWeightLb || cgIn < forwardLimitAt(weightLb) || cgIn > A.aftLimitIn;
}

export function CgEnvelope({ points = [], highlight, showLabels = true, alt = CG_ALT, hotspot }) {
  const active = hotspot?.selected ?? highlight;
  const labels = showLabels && !hotspot;
  const plotted = (Array.isArray(points) ? points : [])
    .slice(0, 3)
    .filter((p) => p && Number.isFinite(p.cgIn) && Number.isFinite(p.weightLb))
    .map((p) => ({ ...p, x: clampX(cgX(p.cgIn)), y: clampY(lbY(p.weightLb)), out: outside(p) }));
  const envelope = A.envelope.map(([arm, lb]) => [cgX(arm), lbY(lb)]);
  const fwdLine = A.envelope.slice(0, 3).map(([arm, lb]) => [cgX(arm), lbY(lb)]);
  const aftLine = [envelope[3], envelope[4]];
  const topLine = [envelope[2], envelope[3]];
  const lineStyle = (id) => (active === id ? { stroke: C.main, strokeWidth: 5 } : { stroke: C.ink, strokeWidth: 3 });

  return (
    <DiagramFrame viewBox="0 0 640 420" alt={alt} hotspot={hotspot}>
      <rect x="0" y="0" width="640" height="420" rx="16" fill={C.paper} />
      <Label x={20} y={30} size={15} anchor="start" weight={700}>
        Example CG envelope
      </Label>

      {/* grid and axes */}
      {Array.from({ length: 11 }, (_, i) => CG.minLb + i * 100).map((lb) => (
        <g key={lb}>
          <line x1={CG.left} x2={CG.right} y1={r2(lbY(lb))} y2={r2(lbY(lb))} stroke={C.faint} strokeWidth={1} />
          {(lb - CG.minLb) % 200 === 0 && (
            <Label x={CG.left - 8} y={lbY(lb) + 5} size={13} anchor="end" color={C.soft} weight={500} halo={null} mono>
              {fmt(lb)}
            </Label>
          )}
        </g>
      ))}
      {Array.from({ length: CG.maxIn - CG.minIn + 1 }, (_, i) => CG.minIn + i).map((inch) => (
        <g key={inch}>
          <line x1={r2(cgX(inch))} x2={r2(cgX(inch))} y1={CG.top} y2={CG.bottom} stroke={C.faint} strokeWidth={1} />
          <Label x={cgX(inch)} y={CG.bottom + 20} size={13} color={C.soft} weight={500} halo={null} mono>
            {inch}
          </Label>
        </g>
      ))}
      <Label x={(CG.left + CG.right) / 2} y={CG.bottom + 42} size={13} color={C.soft} weight={600} halo={null}>
        CG (inches aft of the datum)
      </Label>
      <Label x={24} y={(CG.top + CG.bottom) / 2} size={13} color={C.soft} weight={600} halo={null} transform={`rotate(-90 24 ${(CG.top + CG.bottom) / 2})`}>
        Weight (lb)
      </Label>

      {/* the envelope */}
      <path d={pathFrom(envelope, true)} fill={active === "envelope" ? C.mainFill : C.goodFill} stroke="none" />
      <path d={pathFrom(fwdLine)} fill="none" strokeLinejoin="round" {...lineStyle("forward-limit")} />
      <path d={pathFrom(aftLine)} fill="none" {...lineStyle("aft-limit")} />
      <path d={pathFrom(topLine)} fill="none" {...lineStyle("max-weight")} />
      <line x1={r2(envelope[0][0])} y1={r2(envelope[0][1])} x2={r2(envelope[4][0])} y2={r2(envelope[4][1])} stroke={C.ink} strokeWidth={1.5} strokeDasharray="4 4" />

      {labels && (
        <g>
          <Label x={cgX(midFwd[0]) - 14} y={lbY(midFwd[1]) - 10} size={14} anchor="end">
            Forward limit
          </Label>
          <Label x={cgX(A.aftLimitIn) + 8} y={lbY(2000) - 8} size={14} anchor="start">
            Aft limit
          </Label>
          <Label x={cgX(A.aftLimitIn) + 8} y={lbY(2000) + 10} size={13} anchor="start" weight={500} mono>
            {A.aftLimitIn.toFixed(1)} in
          </Label>
          <Label x={cgX(40) - 12} y={lbY(A.maxWeightLb) + 2} size={14} anchor="end">
            {`Maximum weight ${fmt(A.maxWeightLb)} lb`}
          </Label>
          <Label x={cgX(42)} y={lbY(1780)} size={14} color={C.good} weight={700} halo={C.goodFill}>
            Allowed range
          </Label>
        </g>
      )}

      {/* loading points */}
      {plotted.length > 1 && <path d={pathFrom(plotted.map((p) => [p.x, p.y]))} fill="none" stroke={C.ink} strokeWidth={2} strokeDasharray="6 5" />}
      {plotted.map((p, i) => {
        // Two points can sit close together, so the first is named on its left and the second on its right.
        const right = plotted.length > 1 ? i > 0 && p.x < 560 : p.x < 470;
        const under = plotted.length > 1 && i > 0 && !right;
        return (
          <g key={`${p.label}-${i}`}>
            <circle cx={r2(p.x)} cy={r2(p.y)} r={8} fill={p.out ? C.bad : C.ink} stroke={C.paper} strokeWidth={2.5} />
            {p.out && <path d={`M${r2(p.x - 3)} ${r2(p.y - 3)}l6 6m0 -6l-6 6`} stroke={C.paper} strokeWidth={2.5} strokeLinecap="round" />}
            <Label x={p.x + (right ? 14 : -14)} y={p.y + (under ? 24 : plotted.length > 1 ? 5 : -10)} size={14} anchor={right ? "start" : "end"} color={p.out ? C.bad : C.ink} weight={700}>
              {p.out && plotted.length === 1 ? `${p.label ?? "Load"} (outside limits)` : (p.label ?? "Load")}
            </Label>
          </g>
        );
      })}

      <Label x={320} y={410} size={13} color={C.soft} weight={600} halo={null}>
        {EXAMPLE_NOTICE}
      </Label>
      {hotspot && <HotspotLayer targets={targetList(VISUALS["cg-envelope"].targets, CG_ANCHORS)} hotspot={hotspot} />}
    </DiagramFrame>
  );
}

/* ---------------------------------------------------------------------------------------------- */
/* Wind components                                                                                 */
/* ---------------------------------------------------------------------------------------------- */

const WC_ALT =
  "Top view of a runway with a wind arrow at an angle to it. The wind is split into a part along the runway (headwind or tailwind) and a part across it (crosswind), drawn as a right triangle.";

const RWY = { x: 64, w: 42, top: 40, bottom: 392 };
const O = [400, 214];
const LEN = 172;
const runwayNumber = (heading) => String(Math.round(((heading % 360) + 360) % 360 / 10) % 36 || 36);
const pad3 = (d) => String(Math.round(((d % 360) + 360) % 360) || 360).padStart(3, "0");

export function WindComponents({ runwayHeadingDeg = 360, windDirDeg = 30, windKt = 20, showValues = true, highlight, showLabels = true, alt = WC_ALT, hotspot }) {
  const heading = num(runwayHeadingDeg, 360);
  const dir = num(windDirDeg, 30);
  const speed = Math.max(0, num(windKt, 20));
  const w = windComponents({ runwayHeadingDeg: heading, windDirDeg: dir, windKt: speed });
  const a = (w.angleDeg * Math.PI) / 180;
  const S = [O[0] + LEN * Math.sin(a), O[1] - LEN * Math.cos(a)];
  const H = [O[0], S[1]];
  const tail = w.headwindKt < -0.05;
  const hasCross = Math.abs(S[0] - O[0]) > 6;
  const hasAlong = Math.abs(S[1] - O[1]) > 6;
  const active = hotspot?.selected ?? highlight;
  const labels = showLabels && !hotspot;
  const crossSide = S[0] >= O[0] ? 1 : -1; // which side the wind comes from
  const along = tail ? "Tailwind" : "Headwind";
  const crossText = Math.round(w.crosswindKt) === 0 ? "no crosswind" : `crosswind ${Math.round(w.crosswindKt)} kt from the ${w.crosswindFrom}`;
  const glowW = (id) => (active === id ? 9 : 0);

  // Perpendicular offset for the wind label, away from the triangle's corner H.
  const mid = [(S[0] + O[0]) / 2, (S[1] + O[1]) / 2];
  const nx = -(O[1] - S[1]) / LEN;
  const ny = (O[0] - S[0]) / LEN;
  const awayFromH = (mid[0] + nx - H[0]) ** 2 + (mid[1] + ny - H[1]) ** 2 > (mid[0] - nx - H[0]) ** 2 + (mid[1] - ny - H[1]) ** 2 ? 1 : -1;
  const windLabel = [mid[0] + nx * 26 * awayFromH, mid[1] + ny * 26 * awayFromH];

  const anchors = {
    crosswind: { point: [(S[0] + H[0]) / 2, H[1]], marker: [(S[0] + H[0]) / 2, H[1] + (S[1] <= O[1] ? -34 : 34)] },
    wind: { point: mid, marker: [mid[0] + nx * 46 * awayFromH, mid[1] + ny * 46 * awayFromH] },
    headwind: { point: [O[0], (H[1] + O[1]) / 2], marker: [O[0] - crossSide * 44, (H[1] + O[1]) / 2] },
    runway: { point: [RWY.x + RWY.w, 300], marker: [RWY.x + RWY.w + 40, 300] },
  };

  return (
    <DiagramFrame viewBox="0 0 640 440" alt={alt} hotspot={hotspot}>
      <rect x="0" y="0" width="640" height="440" rx="16" fill={C.paper} />

      {/* runway, takeoff toward the top of the drawing */}
      {active === "runway" && <rect x={RWY.x - 6} y={RWY.top - 6} width={RWY.w + 12} height={RWY.bottom - RWY.top + 12} rx={6} fill={C.mainFill} stroke={C.main} strokeWidth={3} />}
      <rect x={RWY.x} y={RWY.top} width={RWY.w} height={RWY.bottom - RWY.top} rx={3} fill={C.land} />
      <line x1={RWY.x + RWY.w / 2} x2={RWY.x + RWY.w / 2} y1={RWY.top + 16} y2={RWY.bottom - 60} stroke={C.ink} strokeWidth={2.5} strokeDasharray="14 12" />
      <Label x={RWY.x + RWY.w / 2} y={RWY.bottom - 16} size={20} color={C.ink} weight={700} halo={null}>
        {runwayNumber(heading)}
      </Label>
      <Arrow from={[RWY.x + RWY.w + 16, 170]} to={[RWY.x + RWY.w + 16, 110]} color={C.soft} width={2} head={9} />
      {labels && (
        <g>
          <Label x={RWY.x + RWY.w + 26} y={126} size={13} anchor="start" color={C.soft}>
            Takeoff
          </Label>
          <Label x={RWY.x + RWY.w + 26} y={142} size={13} anchor="start" color={C.soft}>
            direction
          </Label>
          <Label x={RWY.x + RWY.w + 8} y={268} size={14} anchor="start">
            {`Runway ${runwayNumber(heading)}`}
          </Label>
        </g>
      )}

      {/* airplane at the corner where the wind arrives */}
      <path d={MAP_PLANE} transform={`translate(${O[0]} ${O[1]}) scale(1.35)`} fill={C.soft} />

      {/* components and the wind */}
      {hasCross && hasAlong && (
        <path d={`M${r2(H[0] + crossSide * 12)} ${r2(H[1])} L${r2(H[0] + crossSide * 12)} ${r2(H[1] + (O[1] > H[1] ? 12 : -12))} L${r2(H[0])} ${r2(H[1] + (O[1] > H[1] ? 12 : -12))}`} fill="none" stroke={C.muted} strokeWidth={1.5} />
      )}
      {hasCross && (
        <g>
          {active === "crosswind" && <line x1={r2(S[0])} y1={r2(H[1])} x2={r2(H[0])} y2={r2(H[1])} stroke={C.mainFill} strokeWidth={glowW("crosswind") + 8} strokeLinecap="round" />}
          <Arrow from={S} to={H} color={C.mainText} width={4} head={13} dashed />
        </g>
      )}
      {hasAlong && (
        <g>
          {active === "headwind" && <line x1={r2(O[0])} y1={r2(H[1])} x2={r2(O[0])} y2={r2(O[1])} stroke={C.mainFill} strokeWidth={glowW("headwind") + 8} strokeLinecap="round" />}
          <Arrow from={H} to={[O[0], O[1] + (O[1] > H[1] ? -18 : 18)]} color={C.main} width={5} head={14} />
        </g>
      )}
      {active === "wind" && <line x1={r2(S[0])} y1={r2(S[1])} x2={r2(O[0])} y2={r2(O[1])} stroke={C.mainFill} strokeWidth={17} strokeLinecap="round" />}
      <Arrow from={S} to={[O[0] + (S[0] - O[0]) * 0.13, O[1] + (S[1] - O[1]) * 0.13]} color={C.ink} width={4} head={14} />

      {labels && (
        <g>
          <Label x={windLabel[0]} y={windLabel[1] + 5} size={14} weight={700}>
            Wind
          </Label>
          {hasCross && (
            <Label x={(S[0] + H[0]) / 2} y={H[1] + (S[1] <= O[1] ? -12 : 24)} size={14} color={C.mainText} weight={700}>
              Crosswind
            </Label>
          )}
          {hasAlong && (
            <Label x={O[0] - crossSide * 14} y={(H[1] + O[1]) / 2 + 5} size={14} anchor={crossSide > 0 ? "end" : "start"} color={C.mainText} weight={700}>
              {along}
            </Label>
          )}
        </g>
      )}

      {showValues && (
        <g>
          <Label x={150} y={408} size={14} anchor="start" weight={600} halo={null}>
            {`Wind ${pad3(dir)}° at ${Math.round(speed)} kt, ${Math.abs(Math.round(w.angleDeg))}° off runway ${runwayNumber(heading)}`}
          </Label>
          <Label x={150} y={428} size={14} anchor="start" weight={700} color={C.mainText} halo={null}>
            {`${along} ${Math.abs(Math.round(w.headwindKt))} kt, ${crossText}`}
          </Label>
        </g>
      )}
      {hotspot && <HotspotLayer targets={targetList(VISUALS["wind-components"].targets, anchors)} hotspot={hotspot} />}
    </DiagramFrame>
  );
}

/* ---------------------------------------------------------------------------------------------- */
/* Takeoff table                                                                                   */
/* ---------------------------------------------------------------------------------------------- */

const T = TAKEOFF_TABLE;
const TB = { left: 44, right: 588, headTop: 84, headH: 38, rowH: 60, firstW: 104 };
const colW = (TB.right - TB.left - TB.firstW) / T.tempsC.length;
const colX = (c) => TB.left + TB.firstW + c * colW;
const rowY = (r) => TB.headTop + TB.headH + r * TB.rowH;
const TABLE_BOTTOM = rowY(T.rows.length);

const TT_ALT =
  "Example takeoff distance table for the example trainer at 2,450 lb: pressure altitudes down the side, temperatures across the top, and in each cell the ground roll and the distance to clear a 50 ft obstacle.";

export function TakeoffTable({ highlightCell, showNotes = true, highlight, showLabels = true, alt = TT_ALT, hotspot }) {
  const active = hotspot?.selected ?? highlight;
  const labels = showLabels && !hotspot;
  const cellR = highlightCell ? T.pressureAltitudesFt.indexOf(highlightCell.pressureAltitudeFt) : -1;
  const cellC = highlightCell ? T.tempsC.indexOf(highlightCell.tempC) : -1;
  const hasCell = cellR >= 0 && cellC >= 0;
  const notesTop = TABLE_BOTTOM + 26;
  const noticeY = showNotes ? notesTop + T.notes.length * 20 + 14 : TABLE_BOTTOM + 30;
  const height = noticeY + 16;
  const numColor = (id) => (active === id ? C.mainText : C.ink);

  const lastCol = T.tempsC.length - 1;
  const anchors = {
    temperature: { point: [TB.right - 6, TB.headTop + TB.headH / 2], marker: [614, TB.headTop + TB.headH / 2] },
    "over-50-ft": { point: [colX(lastCol) + colW - 8, rowY(2) + 44], marker: [614, rowY(2) + 44] },
    "pressure-altitude": { point: [TB.left + 4, rowY(3) + TB.rowH / 2], marker: [22, rowY(3) + TB.rowH / 2] },
    "ground-roll": { point: [colX(lastCol) + colW - 8, rowY(0) + 19], marker: [614, rowY(0) + 19] },
    notes: { point: [TB.right - 6, showNotes ? notesTop - 5 : noticeY - 5], marker: [614, showNotes ? notesTop - 5 : noticeY - 5] },
  };

  return (
    <DiagramFrame viewBox={`0 0 640 ${height}`} alt={alt} hotspot={hotspot}>
      <rect x="0" y="0" width="640" height={height} rx="16" fill={C.paper} />
      <Label x={TB.left} y={30} size={15} anchor="start" weight={700}>
        {`Example takeoff distance at ${fmt(T.weightLb)} lb`}
      </Label>
      <Label x={TB.left} y={50} size={13} anchor="start" color={C.soft} weight={500} halo={null}>
        {T.conditions}
      </Label>
      {labels && (
        <Label x={TB.left} y={70} size={13} anchor="start" color={C.soft} weight={500} halo={null}>
          Each cell: ground roll (top), total to clear a 50 ft obstacle (bottom), in feet
        </Label>
      )}

      {/* region tints */}
      {active === "temperature" && <rect x={TB.left + TB.firstW} y={TB.headTop} width={TB.right - TB.left - TB.firstW} height={TB.headH} {...tint(true)} />}
      {active === "pressure-altitude" && <rect x={TB.left} y={TB.headTop + TB.headH} width={TB.firstW} height={TABLE_BOTTOM - TB.headTop - TB.headH} {...tint(true)} />}
      {hasCell && (
        <g>
          <rect x={TB.left} y={rowY(cellR)} width={TB.right - TB.left} height={TB.rowH} fill={C.mainFill} />
          <rect x={colX(cellC)} y={TB.headTop} width={colW} height={TABLE_BOTTOM - TB.headTop} fill={C.mainFill} />
        </g>
      )}

      {/* header */}
      <rect x={TB.left} y={TB.headTop} width={TB.right - TB.left} height={TB.headH} fill="none" stroke={C.ink} strokeWidth={1.5} />
      {labels && (
        <Label x={TB.left + 8} y={TB.headTop + 25} size={14} anchor="start" weight={700} halo={null}>
          Press. alt.
        </Label>
      )}
      {T.tempsC.map((t, c) => (
        <Label key={t} x={colX(c) + colW / 2} y={TB.headTop + 26} size={17} weight={700} halo={null}>
          {`${t} °C`}
        </Label>
      ))}

      {/* rows */}
      {T.rows.map((row, r) => (
        <g key={row.pressureAltitudeFt}>
          <line x1={TB.left} x2={TB.right} y1={rowY(r + 1)} y2={rowY(r + 1)} stroke={C.faint} strokeWidth={1.2} />
          <Label x={TB.left + 8} y={rowY(r) + 36} size={16} anchor="start" weight={700} halo={null} mono>
            {`${fmt(row.pressureAltitudeFt)} ft`}
          </Label>
          {row.groundRollFt.map((g, c) => (
            <g key={c}>
              <Label x={colX(c) + colW / 2} y={rowY(r) + 25} size={18} weight={500} color={numColor("ground-roll")} halo={null} mono>
                {fmt(g)}
              </Label>
              <Label x={colX(c) + colW / 2} y={rowY(r) + 49} size={18} weight={700} color={numColor("over-50-ft")} halo={null} mono>
                {fmt(row.over50FtFt[c])}
              </Label>
            </g>
          ))}
        </g>
      ))}
      {T.tempsC.map((t, c) => (
        <line key={t} x1={colX(c)} x2={colX(c)} y1={TB.headTop} y2={TABLE_BOTTOM} stroke={c === 0 ? C.ink : C.faint} strokeWidth={c === 0 ? 1.5 : 1.2} />
      ))}
      <rect x={TB.left} y={TB.headTop} width={TB.right - TB.left} height={TABLE_BOTTOM - TB.headTop} fill="none" stroke={C.ink} strokeWidth={1.5} />
      {hasCell && <rect x={colX(cellC) + 2} y={rowY(cellR) + 2} width={colW - 4} height={TB.rowH - 4} rx={4} fill="none" stroke={C.main} strokeWidth={3} />}

      {showNotes && (
        <g>
          {active === "notes" && <rect x={TB.left - 6} y={notesTop - 18} width={TB.right - TB.left + 12} height={T.notes.length * 20 + 10} rx={6} {...tint(true)} />}
          {T.notes.map((n, i) => (
            <Label key={n} x={TB.left} y={notesTop + i * 20} size={13} anchor="start" color={C.soft} weight={500} halo={null}>
              {n}
            </Label>
          ))}
        </g>
      )}
      <Label x={TB.left} y={noticeY} size={13} anchor="start" color={C.soft} weight={600} halo={null}>
        {EXAMPLE_NOTICE}
      </Label>
      {hotspot && <HotspotLayer targets={targetList(VISUALS["takeoff-table"].targets, anchors)} hotspot={hotspot} />}
    </DiagramFrame>
  );
}
