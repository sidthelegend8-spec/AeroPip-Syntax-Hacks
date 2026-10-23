import { VISUALS } from "@/content/visuals";
import { clamp, num, polar, r2, rad } from "./geometry";
import { Arrow, C, Callout, DiagramFrame, FORCE_COLORS, HotspotLayer, Label, partStyle, targetList } from "./primitives";

/* ------------------------------------------------------------------ */
/* Side view of a generic high-wing, single-engine trainer (nose right) */
/* ------------------------------------------------------------------ */

const EMPENNAGE = ["vertical-stabilizer", "rudder", "horizontal-stabilizer", "elevator"];

export function SideSilhouette({ highlight }) {
  const hl = (id) => highlight === id || (highlight === "empennage" && EMPENNAGE.includes(id));
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* vertical stabilizer (fixed) and rudder (hinged) */}
      <path d="M178 122 L122 54 L110 54 L106 132 Z" {...partStyle(hl("vertical-stabilizer"))} />
      <path d="M110 54 L95 56 L88 138 L106 132 Z" {...partStyle(hl("rudder"), C.mist)} />
      {/* fuselage */}
      <path
        d="M470 126 L438 106 L318 104 C282 106 204 118 116 130 L104 146 C200 160 300 184 382 188 L470 180 Z"
        {...partStyle(hl("fuselage"))}
      />
      <path d="M426 110 L456 128 L344 128 L344 108 Z" fill={C.skySoft} stroke={C.navy} strokeWidth={1.6} />
      <line x1="392" y1="108" x2="392" y2="128" stroke={C.navy} strokeWidth={1.4} />
      <path d="M392 132 L392 176" stroke={C.lineStrong} strokeWidth={1.4} />
      {/* horizontal stabilizer and elevator, seen edge-on */}
      <path d="M176 138 C166 132 140 132 124 135 L124 142 C140 143 166 142 176 140 Z" {...partStyle(hl("horizontal-stabilizer"))} />
      <path d="M124 135 L92 139 L124 142 Z" {...partStyle(hl("elevator"), C.mist)} />
      {/* wing seen edge-on (an airfoil) and strut */}
      <path d="M300 104 L446 104 C454 104 454 93 440 91 C402 87 340 94 300 104 Z" {...partStyle(hl("wing"), C.navy)} fill={hl("wing") ? C.skySoft : C.navy} />
      <line x1="396" y1="174" x2="352" y2="104" stroke={hl("wing") ? C.sky : C.navy} strokeWidth={3} />
      {/* landing gear */}
      <g {...(hl("landing-gear") ? { stroke: C.sky } : { stroke: C.navy })}>
        <path d="M384 186 L372 222" strokeWidth={5} fill="none" />
        <path d="M498 178 L502 222" strokeWidth={4} fill="none" />
      </g>
      <circle cx="370" cy="232" r="14" fill={hl("landing-gear") ? C.sky : C.navy} />
      <circle cx="370" cy="232" r="5" fill={C.cloud} />
      <circle cx="503" cy="232" r="11" fill={hl("landing-gear") ? C.sky : C.navy} />
      <circle cx="503" cy="232" r="4" fill={C.cloud} />
      {/* powerplant: cowling, spinner, propeller disc */}
      <path d="M470 126 L520 131 C538 135 542 145 542 153 C542 162 538 170 520 174 L470 180 Z" {...partStyle(hl("powerplant"))} />
      <path d="M486 140 L520 142 M486 166 L520 164" stroke={C.lineStrong} strokeWidth={1.4} />
      <path d="M542 142 C556 146 558 160 542 164 Z" fill={hl("powerplant") ? C.sky : C.navy} />
      <ellipse cx="552" cy="153" rx="4" ry="58" fill={hl("powerplant") ? C.sky : C.inkMuted} opacity={0.45} />
    </g>
  );
}

const SIDE_ANCHORS = {
  powerplant: { point: [530, 152], marker: [596, 92] },
  fuselage: { point: [270, 150], marker: [250, 228] },
  wing: { point: [392, 95], marker: [420, 40] },
  "landing-gear": { point: [372, 224], marker: [440, 270] },
  "vertical-stabilizer": { point: [142, 96], marker: [196, 44] },
  rudder: { point: [100, 96], marker: [44, 60] },
  "horizontal-stabilizer": { point: [150, 138], marker: [176, 210] },
  elevator: { point: [106, 139], marker: [60, 196] },
};

const SIDE_LABELS = {
  powerplant: { point: [530, 152], label: [590, 80], text: "Powerplant" },
  fuselage: { point: [270, 150], label: [262, 236], text: "Fuselage" },
  wing: { point: [392, 95], label: [420, 44], text: "Wing" },
  "landing-gear": { point: [372, 224], label: [446, 282], text: "Landing gear" },
  empennage: { point: [128, 112], label: [120, 30], text: "Empennage (tail)" },
};

export function AircraftSide({ highlight, showLabels = false, alt, hotspot }) {
  const active = hotspot?.selected ?? highlight;
  return (
    <DiagramFrame viewBox="0 0 640 300" alt={alt} hotspot={hotspot}>
      <line x1="40" y1="250" x2="600" y2="250" stroke={C.line} strokeWidth={2} strokeDasharray="2 8" />
      <SideSilhouette highlight={active} />
      {showLabels &&
        !hotspot &&
        Object.entries(SIDE_LABELS).map(([id, l]) => (
          <Callout key={id} at={l} label={l.text} emphasis={highlight === id || (highlight && EMPENNAGE.includes(highlight) && id === "empennage")} />
        ))}
      {hotspot && <HotspotLayer targets={targetList(VISUALS["aircraft-side"].targets, SIDE_ANCHORS)} hotspot={hotspot} r={15} hit={28} />}
    </DiagramFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Top (plan) view, nose up the page. Pilot's left is the viewer's left */
/* ------------------------------------------------------------------ */

const TOP_ANCHORS = {
  wing: { point: [500, 128], marker: [520, 62] },
  fuselage: { point: [320, 220], marker: [400, 200] },
  ailerons: { point: [118, 153], marker: [96, 214] },
  flaps: { point: [238, 153], marker: [222, 222] },
  "horizontal-stabilizer": { point: [376, 284], marker: [470, 270] },
  elevator: { point: [356, 301], marker: [462, 330] },
  "trim-tab": { point: [276, 304], marker: [188, 330] },
};

const TOP_LABELS = {
  wing: { point: [500, 128], label: [520, 70], text: "Wing" },
  fuselage: { point: [320, 220], label: [410, 210], text: "Fuselage" },
  ailerons: { point: [118, 153], label: [100, 210], text: "Aileron" },
  flaps: { point: [238, 153], label: [232, 214], text: "Flap" },
  "horizontal-stabilizer": { point: [376, 284], label: [500, 262], text: "Horizontal stabilizer" },
  elevator: { point: [356, 301], label: [470, 334], text: "Elevator" },
  "trim-tab": { point: [276, 304], label: [190, 338], text: "Trim tab" },
};

function DeflectTag({ x, y, dir }) {
  const up = dir === "up";
  return (
    <g>
      <rect x={x - 26} y={y - 12} width="52" height="24" rx="12" fill={up ? C.navy : C.amber} />
      <path d={up ? `M${x - 15} ${y + 4} l5 -8 l5 8` : `M${x - 15} ${y - 4} l5 8 l5 -8`} fill="none" stroke={up ? C.cloud : C.navy} strokeWidth={2.2} strokeLinejoin="round" />
      <text x={x + 6} y={y + 4.5} fontSize="12" fontWeight="700" textAnchor="middle" fill={up ? C.cloud : C.navy} className="font-display">
        {up ? "UP" : "DOWN"}
      </text>
    </g>
  );
}

export function AircraftTop({ highlight, showLabels = false, deflect, alt, hotspot }) {
  const active = hotspot?.selected ?? highlight;
  const hl = (id) => active === id;
  const ail = { "roll-left": ["up", "down"], "roll-right": ["down", "up"] }[deflect];
  const elev = { "pitch-up": "up", "pitch-down": "down" }[deflect];
  return (
    <DiagramFrame viewBox="0 0 640 360" alt={alt} hotspot={hotspot}>
      <g strokeLinejoin="round">
        {/* wings */}
        <path d="M298 108 L56 112 Q40 113 40 126 L40 150 Q40 158 54 158 L298 161 Z" {...partStyle(hl("wing"))} />
        <path d="M342 108 L584 112 Q600 113 600 126 L600 150 Q600 158 586 158 L342 161 Z" {...partStyle(hl("wing"))} />
        {/* ailerons outboard, flaps inboard */}
        {[
          [60, 172],
          [468, 580],
        ].map(([a, b], i) => (
          <rect key={`ail${i}`} x={a} y="146" width={b - a} height="12" rx="2" {...partStyle(hl("ailerons"), ail ? (ail[i] === "up" ? C.navy : C.amber) : C.mist)} />
        ))}
        {[
          [182, 294],
          [346, 458],
        ].map(([a, b], i) => (
          <rect key={`flap${i}`} x={a} y="147" width={b - a} height="13" rx="2" {...partStyle(hl("flaps"), C.mist)} />
        ))}
        {/* fuselage */}
        <path d="M320 36 C336 36 342 52 342 70 L344 150 C344 200 332 260 328 314 L312 314 C308 260 296 200 296 150 L298 70 C298 52 304 36 320 36 Z" {...partStyle(hl("fuselage"))} />
        <path d="M306 74 Q320 66 334 74 L334 100 L306 100 Z" fill={C.skySoft} stroke={C.navy} strokeWidth={1.5} />
        <ellipse cx="320" cy="32" rx="46" ry="3.5" fill={C.inkMuted} opacity={0.5} />
        <path d="M312 32 Q320 22 328 32 Z" fill={C.navy} />
        {/* horizontal stabilizer, elevator and trim tab */}
        <path d="M318 278 L236 282 Q228 283 228 290 L228 292 L412 292 L412 290 Q412 283 404 282 L322 278 Z" {...partStyle(hl("horizontal-stabilizer"))} />
        <path d="M230 292 L410 292 L406 306 Q404 308 398 308 L242 308 Q236 308 234 306 Z" {...partStyle(hl("elevator"), elev === "up" ? C.navy : elev === "down" ? C.amber : C.mist)} />
        <rect x="262" y="302" width="28" height="7" rx="1.5" {...partStyle(hl("trim-tab"), C.white)} />
        <rect x="316" y="270" width="8" height="46" rx="3" fill={C.navy} />
      </g>
      {ail && (
        <>
          <DeflectTag x={116} y={186} dir={ail[0]} />
          <DeflectTag x={524} y={186} dir={ail[1]} />
        </>
      )}
      {elev && <DeflectTag x={320} y={334} dir={elev} />}
      {(ail || elev) && (
        <>
          <Label x={40} y={24} anchor="start" size={13} color={C.inkSoft}>
            Pilot&apos;s left
          </Label>
          <Label x={600} y={24} anchor="end" size={13} color={C.inkSoft}>
            Pilot&apos;s right
          </Label>
        </>
      )}
      {showLabels && !hotspot && Object.entries(TOP_LABELS).map(([id, l]) => <Callout key={id} at={l} label={l.text} emphasis={highlight === id} />)}
      {hotspot && <HotspotLayer targets={targetList(VISUALS["aircraft-top"].targets, TOP_ANCHORS)} hotspot={hotspot} r={15} hit={28} />}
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
    Object.entries(tips).map(([id, p]) => [id, { point: p, marker: [p[0] + (id === "drag" ? -26 : 26), p[1] + (id === "lift" ? -10 : id === "weight" ? 12 : -26)] }]),
  );
  return (
    <DiagramFrame viewBox="0 0 640 300" alt={alt} hotspot={hotspot}>
      <g transform={`rotate(${s.pitch} ${cg[0]} ${cg[1]}) translate(${cg[0]} ${cg[1]}) scale(0.62) translate(-372 -150)`}>
        <SideSilhouette />
      </g>
      {Object.entries(tips).map(([id, p]) => (
        <Arrow key={id} from={cg} to={p} color={FORCE_COLORS[id]} width={active === id ? 7 : 5} head={16} opacity={active && active !== id ? 0.35 : 1} />
      ))}
      <circle cx={cg[0]} cy={cg[1]} r="6" fill={C.white} stroke={C.navy} strokeWidth={2} />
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

const AXIS_COLORS = { longitudinal: C.sky, lateral: C.amber, vertical: C.success };

export function Axes({ highlight, showLabels = true, alt, hotspot }) {
  const active = hotspot?.selected ?? highlight;
  // Simple oblique projection: x (nose) toward lower right, y (right wing) toward upper right, z up.
  const P = (x, y, z) => [r2(320 + x * 30 + y * 26), r2(178 + x * 13 - y * 15 - z * 30)];
  const poly = (pts) => pts.map((p) => P(...p).join(",")).join(" ");
  const ends = {
    longitudinal: [P(-6.6, 0, 0), P(6.4, 0, 0)],
    lateral: [P(0, -8.4, 0), P(0, 8.4, 0)],
    vertical: [P(0, 0, -3.6), P(0, 0, 3.8)],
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
      <g strokeLinejoin="round">
        <polygon points={poly([[-4.6, -2.3, 0.15], [-3.8, -2.3, 0.15], [-3.6, 2.3, 0.15], [-4.6, 2.3, 0.15]])} fill={C.white} stroke={C.navy} strokeWidth={2} />
        <polygon points={poly([[-5, -0.45, 0], [3.8, -0.55, 0.1], [4.3, 0, 0.2], [3.8, 0.55, 0.1], [-5, 0.45, 0]])} fill={C.white} stroke={C.navy} strokeWidth={2} />
        <polygon points={poly([[1.3, -6.2, 0.55], [-0.1, -6.2, 0.55], [-0.1, 6.2, 0.55], [1.3, 6.2, 0.55]])} fill={C.white} stroke={C.navy} strokeWidth={2} />
        <polygon points={poly([[-4.9, 0, 0.1], [-3.7, 0, 0.1], [-4.6, 0, 1.9], [-5.1, 0, 1.9]])} fill={C.mist} stroke={C.navy} strokeWidth={2} />
        <polygon points={poly([[2.4, -0.4, 0.45], [3.3, -0.45, 0.25], [3.3, 0.45, 0.25], [2.4, 0.4, 0.45]])} fill={C.skySoft} stroke={C.navy} strokeWidth={1.4} />
      </g>
      {Object.entries(ends).map(([id, [, b]]) => (
        <Arrow key={id} from={[320, 178]} to={b} color={AXIS_COLORS[id]} width={active === id ? 4.5 : 3.5} head={13} opacity={dim(id)} />
      ))}
      <circle cx="320" cy="178" r="6" fill={C.white} stroke={C.navy} strokeWidth={2} />
      <Label x={336} y={206} anchor="start" size={12} color={C.inkSoft}>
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
              <Label x={pos[0]} y={pos[1] + 17} anchor={pos[2]} size={13} color={C.inkSoft}>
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
  const cx = 200;
  const cy = 170;
  const W = 92;
  const n = 1 / Math.cos(rad(b));
  const L = Math.min(W * n, 210);
  const liftTip = polar(cx, cy, L, b);
  const vertTip = [cx, cy - W];
  const horizTip = [r2(cx + W * Math.tan(rad(b))), cy];
  return (
    <DiagramFrame viewBox="0 0 420 330" alt={alt}>
      <line x1="30" y1={cy} x2="390" y2={cy} stroke={C.line} strokeWidth={2} strokeDasharray="3 7" />
      <g transform={`rotate(${b} ${cx} ${cy})`} strokeLinejoin="round">
        <path d={`M${cx - 165} ${cy + 2} L${cx + 165} ${cy + 2} L${cx + 165} ${cy - 4} L${cx - 165} ${cy - 4} Z`} fill={C.navy} />
        <path d={`M${cx - 54} ${cy + 26} L${cx + 54} ${cy + 26}`} stroke={C.navy} strokeWidth={4} strokeLinecap="round" />
        <path d={`M${cx} ${cy + 26} L${cx} ${cy - 30}`} stroke={C.navy} strokeWidth={4} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="20" fill={C.white} stroke={C.navy} strokeWidth={2.5} />
      </g>
      {showComponents && (
        <>
          <Arrow from={[cx, cy]} to={vertTip} color={C.sky} width={2.5} dashed head={11} />
          {b > 2 && <Arrow from={[cx, cy]} to={horizTip} color={C.amberInk} width={2.5} dashed head={11} />}
        </>
      )}
      <Arrow from={[cx, cy]} to={liftTip} color={C.sky} width={5} head={15} />
      <Arrow from={[cx, cy]} to={[cx, cy + W]} color={C.navy} width={5} head={15} />
      {b > 2 && (
        <>
          <path d={`M${cx} ${cy - 54} A54 54 0 0 1 ${polar(cx, cy, 54, b).join(" ")}`} fill="none" stroke={C.navy} strokeWidth={1.5} />
          <Label x={polar(cx, cy, 70, b / 2)[0]} y={polar(cx, cy, 70, b / 2)[1] + 4} size={13} mono>
            {Math.round(b)}°
          </Label>
        </>
      )}
      <Label x={liftTip[0] + 10} y={liftTip[1] - 6} anchor="start" size={14} weight={700} color={C.skyInk}>
        Total lift
      </Label>
      {showComponents && (
        <>
          <Label x={cx - 8} y={cy - W - 8} anchor="end" size={12} color={C.inkSoft}>
            Vertical component
          </Label>
          {b > 2 && (
            <Label x={horizTip[0] + 4} y={cy + 20} anchor="start" size={12} color={C.amberInk}>
              Horizontal component (turns the airplane)
            </Label>
          )}
        </>
      )}
      <Label x={cx + 10} y={cy + W + 6} anchor="start" size={14} weight={700}>
        Weight
      </Label>
      <rect x="20" y="286" width="380" height="32" rx="10" fill={C.mist} />
      <Label x={210} y={307} size={14} halo={null} mono>
        {`Bank ${Math.round(b)}°  ·  Load factor ${n.toFixed(2)} G`}
      </Label>
    </DiagramFrame>
  );
}
