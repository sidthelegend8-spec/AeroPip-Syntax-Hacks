import { VISUALS } from "@/content/visuals";
import { clamp, num, polar, r2, rad } from "./geometry";
import { Arrow, C, Callout, DiagramFrame, FORCE_COLORS, HotspotLayer, Label, targetList } from "./primitives";
import { QUARTER, TRAINER } from "./trainer";

/* ------------------------------------------------------------------ */
/* The lesson airplane: a high-wing, single-engine trainer, traced from */
/* the same 3D model as Pip's second stage. Every view shares it.       */
/* ------------------------------------------------------------------ */

/** Which outlines belong to each part a lesson can name. */
export const PARTS = {
  powerplant: ["cowl", "inlet", "spinner", "blade"],
  fuselage: ["fuselage"],
  wing: ["wing", "strut"],
  "landing-gear": ["pant", "leg", "tire", "hub"],
  "vertical-stabilizer": ["fin"],
  rudder: ["rudder"],
  "horizontal-stabilizer": ["stab"],
  elevator: ["elevator"],
  empennage: ["fin", "rudder", "stab", "elevator"],
  ailerons: ["aileron-left", "aileron-right"],
  flaps: ["flap"],
  "trim-tab": ["trim"],
};

const SOLID = ["strut", "leg", "tire", "spinner"];
const FINE = [...SOLID, "blade", "hub", "inlet", "trim"];
const FILL = {
  glass: C.mainFill,
  blade: C.muted,
  inlet: C.halo,
  trim: C.grid,
  ...Object.fromEntries(SOLID.map((part) => [part, C.ink])),
  ...Object.fromEntries(["rudder", "elevator", "flap", "aileron-left", "aileron-right"].map((part) => [part, C.shade])),
};

/** The trainer around its center of gravity, which sits at (0, 0). `line` is the outline's width, `tint` recolors parts. */
export function Trainer({ view = "side", highlight, line = 2, tint = {} }) {
  const lit = PARTS[highlight] ?? [];
  const isLit = ([part]) => lit.includes(part);
  const shapes = TRAINER[view];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {[...shapes.filter((s) => !isLit(s)), ...shapes.filter(isLit)].map(([part, d], i) => {
        const on = lit.includes(part);
        const fine = FINE.includes(part);
        const fill = on ? (fine ? C.main : C.mainFill) : (tint[part] ?? FILL[part] ?? C.paper);
        return <path key={i} d={d} fill={fill} stroke={on ? C.main : C.ink} strokeWidth={r2(line * (fine ? 0.5 : on ? 1.5 : 1))} data-part={part} />;
      })}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Side view, nose right                                                */
/* ------------------------------------------------------------------ */

export const SIDE = {
  size: [640, 300],
  center: [395, 151],
  anchors: {
    powerplant: { point: [500, 160], marker: [596, 92] },
    fuselage: { point: [262, 160], marker: [250, 228] },
    wing: { point: [372, 101], marker: [420, 40] },
    "landing-gear": { point: [352, 228], marker: [440, 270] },
    "vertical-stabilizer": { point: [130, 108], marker: [196, 44] },
    rudder: { point: [102, 100], marker: [44, 60] },
    "horizontal-stabilizer": { point: [140, 148], marker: [176, 210] },
    elevator: { point: [108, 148], marker: [60, 196] },
  },
  labels: {
    powerplant: { point: [500, 160], label: [588, 80], text: "Powerplant" },
    fuselage: { point: [262, 160], label: [250, 232], text: "Fuselage" },
    wing: { point: [372, 101], label: [420, 44], text: "Wing" },
    "landing-gear": { point: [352, 228], label: [446, 276], text: "Landing gear" },
    empennage: { point: [130, 104], label: [120, 30], text: "Empennage (tail)" },
  },
};

export function AircraftSide({ highlight, showLabels = false, alt, hotspot }) {
  const active = hotspot?.selected ?? highlight;
  return (
    <DiagramFrame viewBox={`0 0 ${SIDE.size.join(" ")}`} alt={alt} hotspot={hotspot}>
      <line x1="40" y1="251" x2="600" y2="251" stroke={C.faint} strokeWidth={2} strokeDasharray="2 8" />
      <g transform={`translate(${SIDE.center.join(" ")})`}>
        <Trainer highlight={active} />
      </g>
      {showLabels &&
        !hotspot &&
        Object.entries(SIDE.labels).map(([id, l]) => (
          <Callout key={id} at={l} label={l.text} emphasis={highlight === id || (id === "empennage" && PARTS.empennage.includes(PARTS[highlight]?.[0]))} />
        ))}
      {hotspot && <HotspotLayer targets={targetList(VISUALS["aircraft-side"].targets, SIDE.anchors)} hotspot={hotspot} r={15} hit={28} />}
    </DiagramFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Top (plan) view, nose up the page. Pilot's left is the viewer's left */
/* ------------------------------------------------------------------ */

export const TOP = {
  size: [640, 430],
  center: [320, 152],
  anchors: {
    wing: { point: [430, 150], marker: [572, 66] },
    fuselage: { point: [320, 280], marker: [410, 262] },
    ailerons: { point: [166, 197], marker: [96, 262] },
    flaps: { point: [251, 199], marker: [214, 274] },
    "horizontal-stabilizer": { point: [366, 370], marker: [470, 326] },
    elevator: { point: [276, 392], marker: [176, 388] },
    "trim-tab": { point: [354, 400], marker: [470, 398] },
  },
  labels: {
    wing: { point: [430, 150], label: [540, 76], text: "Wing" },
    fuselage: { point: [320, 280], label: [424, 270], text: "Fuselage" },
    ailerons: { point: [166, 197], label: [104, 252], text: "Aileron" },
    flaps: { point: [251, 199], label: [222, 264], text: "Flap" },
    "horizontal-stabilizer": { point: [366, 370], label: [510, 338], text: "Horizontal stabilizer" },
    elevator: { point: [276, 392], label: [160, 376], text: "Elevator" },
    "trim-tab": { point: [354, 400], label: [480, 396], text: "Trim tab" },
  },
};

function DeflectTag({ x, y, dir }) {
  const up = dir === "up";
  return (
    <g>
      <rect x={x - 33} y={y - 12} width="66" height="24" rx="6" fill={up ? C.ink : C.second} />
      <path d={up ? `M${x - 25} ${y + 4} l5 -8 l5 8` : `M${x - 25} ${y - 4} l5 8 l5 -8`} fill="none" stroke={C.paper} strokeWidth={2.2} strokeLinejoin="round" />
      <text x={x + 8} y={y + 4.5} fontSize="12" fontWeight="700" textAnchor="middle" fill={C.paper} className="font-display">
        {up ? "UP" : "DOWN"}
      </text>
    </g>
  );
}

export function AircraftTop({ highlight, showLabels = false, deflect, alt, hotspot }) {
  const active = hotspot?.selected ?? highlight;
  const color = (dir) => (dir === "up" ? C.ink : C.second);
  const ail = { "roll-left": ["up", "down"], "roll-right": ["down", "up"] }[deflect];
  const elev = { "pitch-up": "up", "pitch-down": "down" }[deflect];
  const tint = { ...(ail && { "aileron-left": color(ail[0]), "aileron-right": color(ail[1]) }), ...(elev && { elevator: color(elev) }) };
  return (
    <DiagramFrame viewBox={`0 0 ${TOP.size.join(" ")}`} alt={alt} hotspot={hotspot}>
      <g transform={`translate(${TOP.center.join(" ")})`}>
        <Trainer view="top" highlight={active} tint={tint} />
      </g>
      {ail && (
        <>
          <DeflectTag x={182} y={228} dir={ail[0]} />
          <DeflectTag x={458} y={228} dir={ail[1]} />
        </>
      )}
      {elev && <DeflectTag x={446} y={392} dir={elev} />}
      {(ail || elev) && (
        <>
          <Label x={40} y={24} anchor="start" size={13} color={C.soft}>
            Pilot&apos;s left
          </Label>
          <Label x={600} y={24} anchor="end" size={13} color={C.soft}>
            Pilot&apos;s right
          </Label>
        </>
      )}
      {showLabels && !hotspot && Object.entries(TOP.labels).map(([id, l]) => <Callout key={id} at={l} label={l.text} emphasis={highlight === id} />)}
      {hotspot && <HotspotLayer targets={targetList(VISUALS["aircraft-top"].targets, TOP.anchors)} hotspot={hotspot} r={15} hit={28} />}
    </DiagramFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Four forces (static)                                                 */
/* ------------------------------------------------------------------ */

const STATES = {
  level: { pitch: 0, lift: 100, weight: 100, thrust: 92, drag: 92 },
  climb: { pitch: -8, lift: 96, weight: 100, thrust: 104, drag: 88 },
  descent: { pitch: 6, lift: 96, weight: 100, thrust: 70, drag: 90 },
  accelerating: { pitch: 0, lift: 100, weight: 100, thrust: 128, drag: 78 },
  decelerating: { pitch: 0, lift: 100, weight: 100, thrust: 66, drag: 124 },
};

export function FourForces({ highlight, state = "level", showLabels = true, alt, hotspot }) {
  const s = STATES[state] ?? STATES.level;
  const cg = [320, 170];
  const active = hotspot?.selected ?? highlight;
  // Lift, thrust and drag tilt with the flight path; weight always points straight down.
  const dir = (angle, len) => [cg[0] + len * Math.cos(rad(angle)), cg[1] + len * Math.sin(rad(angle))];
  const tips = {
    lift: dir(-90 + s.pitch, s.lift),
    weight: [cg[0], cg[1] + s.weight],
    thrust: dir(s.pitch, s.thrust + 70),
    drag: dir(180 + s.pitch, s.drag + 70),
  };
  const labelOffset = { lift: [16, 0], weight: [16, -4], thrust: [0, -16], drag: [0, -16] };
  const anchors = Object.fromEntries(
    Object.entries(tips).map(([id, p]) => [id, { point: p, marker: [p[0] + (id === "drag" ? -26 : 26), p[1] + (id === "lift" ? -10 : id === "weight" ? -8 : -26)] }]),
  );
  return (
    <DiagramFrame viewBox="0 0 640 300" alt={alt} hotspot={hotspot}>
      <g transform={`translate(${cg.join(" ")}) rotate(${s.pitch}) scale(0.64)`}>
        <Trainer line={2.4} />
      </g>
      {Object.entries(tips).map(([id, p]) => (
        <Arrow key={id} from={cg} to={p} color={FORCE_COLORS[id]} width={active === id ? 7 : 5} head={16} opacity={active && active !== id ? 0.35 : 1} />
      ))}
      <circle cx={cg[0]} cy={cg[1]} r="6" fill={C.paper} stroke={C.ink} strokeWidth={2} />
      {showLabels &&
        !hotspot &&
        Object.entries(tips).map(([id, p]) => (
          <Label
            key={id}
            x={p[0] + labelOffset[id][0]}
            y={p[1] + labelOffset[id][1] + 5}
            anchor={id === "lift" || id === "weight" ? "start" : "middle"}
            size={16}
            weight={700}
          >
            {id[0].toUpperCase() + id.slice(1)}
          </Label>
        ))}
      {hotspot && <HotspotLayer targets={targetList(VISUALS["four-forces"].targets, anchors)} hotspot={hotspot} r={15} hit={26} />}
    </DiagramFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Axes of flight in a three-quarter view                               */
/* ------------------------------------------------------------------ */

const AXIS_COLORS = { longitudinal: C.main, lateral: C.second, vertical: C.good };

export function Axes({ highlight, showLabels = true, alt, hotspot }) {
  const active = hotspot?.selected ?? highlight;
  // Meters along the nose, the left wing and up, in the same view the airplane is drawn in.
  const P = (nose, wing, up) =>
    [0, 1].map((i) => r2([320, 178][i] + QUARTER.scale * (nose * QUARTER.nose[i] + wing * QUARTER.leftWing[i] + up * QUARTER.up[i])));
  const ends = {
    longitudinal: [P(-6.3, 0, 0), P(4.7, 0, 0)],
    lateral: [P(0, -5.9, 0), P(0, 5.9, 0)],
    vertical: [P(0, 0, -3.4), P(0, 0, 3.5)],
  };
  const names = { longitudinal: ["Longitudinal axis", "Roll"], lateral: ["Lateral axis", "Pitch"], vertical: ["Vertical axis", "Yaw"] };
  const anchors = {
    longitudinal: { point: ends.longitudinal[1], marker: [ends.longitudinal[1][0] + 20, ends.longitudinal[1][1] + 26] },
    lateral: { point: ends.lateral[1], marker: [ends.lateral[1][0] + 28, ends.lateral[1][1] - 6] },
    vertical: { point: ends.vertical[1], marker: [ends.vertical[1][0] + 30, ends.vertical[1][1] + 4] },
  };
  const dim = (id) => (active && active !== id ? 0.3 : 1);
  return (
    <DiagramFrame viewBox="0 0 640 360" alt={alt} hotspot={hotspot}>
      {Object.entries(ends).map(([id, [a]]) => (
        <line key={`back-${id}`} x1={a[0]} y1={a[1]} x2={320} y2={178} stroke={AXIS_COLORS[id]} strokeWidth={active === id ? 4 : 3} strokeDasharray="7 6" opacity={dim(id)} />
      ))}
      <g transform="translate(320 178)">
        <Trainer view="quarter" />
      </g>
      {Object.entries(ends).map(([id, [, b]]) => (
        <Arrow key={id} from={[320, 178]} to={b} color={AXIS_COLORS[id]} width={active === id ? 4.5 : 3.5} head={13} opacity={dim(id)} />
      ))}
      <circle cx="320" cy="178" r="6" fill={C.paper} stroke={C.ink} strokeWidth={2} />
      <Label x={336} y={206} anchor="start" size={12} color={C.soft}>
        Center of gravity
      </Label>
      {showLabels &&
        !hotspot &&
        Object.entries(ends).map(([id, [, b]]) => {
          const pos = { longitudinal: [b[0] - 4, b[1] + 30, "end"], lateral: [b[0] + 8, b[1] - 18, "start"], vertical: [b[0] + 16, b[1] + 4, "start"] }[id];
          return (
            <g key={`l-${id}`} opacity={dim(id)}>
              <Label x={pos[0]} y={pos[1]} anchor={pos[2]} size={15} weight={700}>
                {names[id][0]}
              </Label>
              <Label x={pos[0]} y={pos[1] + 17} anchor={pos[2]} size={13} color={C.soft}>
                Motion: {names[id][1]}
              </Label>
            </g>
          );
        })}
      {hotspot && <HotspotLayer targets={targetList(VISUALS.axes.targets, anchors)} hotspot={hotspot} r={15} hit={26} />}
    </DiagramFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Bank diagram: rear view, lift split into components                  */
/* ------------------------------------------------------------------ */

export function BankDiagram({ bank = 30, showComponents = true, alt }) {
  const b = clamp(num(bank, 30), 0, 70);
  const cx = 190;
  const cy = 156;
  const W = 80;
  const n = 1 / Math.cos(rad(b));
  const L = Math.min(W * n, 210);
  const liftTip = polar(cx, cy, L, b);
  const vertTip = [cx, cy - W];
  const horizTip = [r2(cx + W * Math.tan(rad(b))), cy];
  return (
    <DiagramFrame viewBox="0 0 480 330" alt={alt}>
      <line x1="30" y1={cy} x2="450" y2={cy} stroke={C.faint} strokeWidth={2} strokeDasharray="3 7" />
      <g transform={`translate(${cx} ${cy}) rotate(${b}) scale(0.5)`}>
        <Trainer view="behind" line={3} />
      </g>
      {showComponents && (
        <>
          <Arrow from={[cx, cy]} to={vertTip} color={C.main} width={2.5} dashed head={11} />
          {b > 2 && <Arrow from={[cx, cy]} to={horizTip} color={C.secondText} width={2.5} dashed head={11} />}
        </>
      )}
      <Arrow from={[cx, cy]} to={liftTip} color={C.main} width={5} head={15} />
      <Arrow from={[cx, cy]} to={[cx, cy + W]} color={C.ink} width={5} head={15} />
      {b > 2 && (
        <>
          <path d={`M${cx} ${cy - 54} A54 54 0 0 1 ${polar(cx, cy, 54, b).join(" ")}`} fill="none" stroke={C.ink} strokeWidth={1.5} />
          <Label x={polar(cx, cy, 70, b / 2)[0]} y={polar(cx, cy, 70, b / 2)[1] + 4} size={13} mono>
            {Math.round(b)}°
          </Label>
        </>
      )}
      <Label x={liftTip[0] + 10} y={liftTip[1] - 6} anchor="start" size={14} weight={700} color={C.mainText}>
        Total lift
      </Label>
      {showComponents && (
        <>
          <Label x={cx - 8} y={cy - W - 14} anchor="end" size={12} color={C.soft}>
            Vertical component
          </Label>
          {b > 2 && (
            <>
              <Label x={Math.min(horizTip[0] + 8, 344)} y={cy - 24} anchor="start" size={12} color={C.secondText}>
                Horizontal component
              </Label>
              <Label x={Math.min(horizTip[0] + 8, 344)} y={cy - 9} anchor="start" size={12} color={C.secondText}>
                (turns the airplane)
              </Label>
            </>
          )}
        </>
      )}
      <Label x={cx + 10} y={cy + W + 6} anchor="start" size={14} weight={700}>
        Weight
      </Label>
      <rect x="20" y="286" width="440" height="32" rx="10" fill={C.shade} />
      <Label x={240} y={307} size={14} halo={null} mono>
        {`Bank ${Math.round(b)}°  ·  Load factor ${n.toFixed(2)} G`}
      </Label>
    </DiagramFrame>
  );
}
