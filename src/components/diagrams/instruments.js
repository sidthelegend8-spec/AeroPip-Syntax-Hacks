import { VISUALS } from "@/content/visuals";
import { arcPath, clamp, num, polar, r2 } from "./geometry";
import { C, DiagramFrame, HotspotLayer, Label, targetList } from "./primitives";

// Each face draws into a 200 x 200 box so faces can be reused inside the instrument panel.

const FACE = "#0b1f33";
const MARK = "var(--color-cloud)";

function Case({ children }) {
  return (
    <g>
      <rect x="2" y="2" width="196" height="196" rx="26" fill="var(--color-navy-800)" />
      <circle cx="100" cy="100" r="94" fill={FACE} stroke="rgb(244 247 250 / 0.22)" strokeWidth="3" />
      {[
        [16, 16],
        [184, 16],
        [16, 184],
        [184, 184],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill="rgb(244 247 250 / 0.18)" />
      ))}
      {children}
    </g>
  );
}

function range({ from, to, every }) {
  const out = [];
  for (let v = from; v <= to + 1e-9; v += every) out.push(v);
  return out;
}

function tickLines(values, angleOf, r1, rOuter, width, color = MARK) {
  return values.map((v) => {
    const [x1, y1] = polar(100, 100, r1, angleOf(v));
    const [x2, y2] = polar(100, 100, rOuter, angleOf(v));
    return <line key={`${v}-${r1}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeLinecap="round" />;
  });
}

function Needle({ angle, length = 74, tail = 16, width = 4, color = MARK }) {
  return (
    <g transform={`rotate(${r2(angle)} 100 100)`}>
      <path d={`M${100 - width / 2} ${100 + tail} L${100 - width / 2} ${100 - length + 10} L100 ${100 - length} L${100 + width / 2} ${100 - length + 10} L${100 + width / 2} ${100 + tail} Z`} fill={color} />
    </g>
  );
}

function Hub() {
  return <circle cx="100" cy="100" r="6" fill="var(--color-navy-800)" stroke={MARK} strokeWidth="1.5" />;
}

function Caption({ y, children, size = 7.5 }) {
  return (
    <text x="100" y={y} textAnchor="middle" fontSize={size} fontWeight="700" letterSpacing="0.8" fill={MARK} opacity="0.8" className="font-display">
      {children}
    </text>
  );
}

/* Airspeed indicator: example trainer arcs */
const ASI = { white: [40, 85], green: [48, 129], yellow: [129, 163], red: 163 };
const asiAngle = (kt) => 20 + clamp(kt, 0, 200) * 1.6;

export function AirspeedFace({ knots = 100 }) {
  const kt = clamp(num(knots, 100), 0, 200);
  const nums = range({ from: 40, to: 200, every: 20 });
  return (
    <Case>
      <path d={arcPath(100, 100, 63, asiAngle(ASI.white[0]), asiAngle(ASI.white[1]))} fill="none" stroke={MARK} strokeWidth="5" />
      <path d={arcPath(100, 100, 74, asiAngle(ASI.green[0]), asiAngle(ASI.green[1]))} fill="none" stroke="var(--color-success)" strokeWidth="8" />
      <path d={arcPath(100, 100, 74, asiAngle(ASI.yellow[0]), asiAngle(ASI.yellow[1]))} fill="none" stroke="var(--color-amber)" strokeWidth="8" />
      {(() => {
        const [x1, y1] = polar(100, 100, 66, asiAngle(ASI.red));
        const [x2, y2] = polar(100, 100, 84, asiAngle(ASI.red));
        return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--color-alert)" strokeWidth="4" />;
      })()}
      {tickLines(range({ from: 40, to: 200, every: 10 }), asiAngle, 80, 88, 1.4)}
      {tickLines(nums, asiAngle, 76, 88, 2.4)}
      {nums.map((v) => {
        const [x, y] = polar(100, 100, 56, asiAngle(v));
        return (
          <text key={v} x={x} y={y + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill={MARK} className="font-mono">
            {v}
          </text>
        );
      })}
      <Caption y={128}>KNOTS</Caption>
      <Caption y={80} size={6.5}>
        AIRSPEED
      </Caption>
      <Needle angle={asiAngle(kt)} length={78} />
      <Hub />
    </Case>
  );
}

/* Attitude indicator */
export function AttitudeFace({ pitch = 0, bank = 0 }) {
  const p = clamp(num(pitch, 0), -20, 20);
  const b = clamp(num(bank, 0), -60, 60);
  const PX = 2.6; // units per degree of pitch
  const bankMarks = [-60, -30, -20, -10, 10, 20, 30, 60];
  return (
    <Case>
      <defs>
        <clipPath id="ai-clip">
          <circle cx="100" cy="100" r="80" />
        </clipPath>
      </defs>
      <g clipPath="url(#ai-clip)">
        <g transform={`rotate(${r2(-b)} 100 100) translate(0 ${r2(p * PX)})`}>
          <rect x="-60" y="-160" width="320" height="260" fill="var(--color-sky)" />
          <rect x="-60" y="100" width="320" height="260" fill="var(--color-amber-ink)" />
          <line x1="-60" y1="100" x2="260" y2="100" stroke="white" strokeWidth="2.5" />
          {[-20, -15, -10, -5, 5, 10, 15, 20].map((d) => {
            const y = 100 - d * PX;
            const half = d % 10 === 0 ? 22 : 11;
            return (
              <g key={d}>
                <line x1={100 - half} y1={y} x2={100 + half} y2={y} stroke="white" strokeWidth="1.8" />
                {d % 10 === 0 && (
                  <text x={100 + half + 4} y={y + 3.5} fontSize="9" fontWeight="700" fill="white" className="font-mono">
                    {Math.abs(d)}
                  </text>
                )}
              </g>
            );
          })}
          {/* bank pointer on the rotating card */}
          <path d="M100 26 L94 38 L106 38 Z" fill="white" />
        </g>
      </g>
      {/* fixed bank scale on the case */}
      {bankMarks.map((d) => {
        const [x1, y1] = polar(100, 100, 82, d);
        const [x2, y2] = polar(100, 100, Math.abs(d) >= 30 ? 92 : 88, d);
        return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MARK} strokeWidth={Math.abs(d) >= 30 ? 2.6 : 1.8} />;
      })}
      <path d="M100 18 L95 8 L105 8 Z" fill={MARK} />
      {[-90, 90].map((d) => {
        const [x1, y1] = polar(100, 100, 82, d);
        const [x2, y2] = polar(100, 100, 92, d);
        return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MARK} strokeWidth="2.6" />;
      })}
      {/* fixed miniature airplane */}
      <path d="M56 100 L84 100 L92 108 L100 100 L108 108 L116 100 L144 100" fill="none" stroke="var(--color-amber)" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="100" cy="100" r="3.5" fill="var(--color-amber)" />
    </Case>
  );
}

/* Altimeter: three pointers */
export function AltimeterFace({ feet = 3000, setting = 29.92 }) {
  const ft = clamp(num(feet, 3000), 0, 20000);
  const hundreds = ((ft % 1000) / 1000) * 360;
  const thousands = ((ft % 10000) / 10000) * 360;
  const tenThousands = ((ft % 100000) / 100000) * 360;
  return (
    <Case>
      {tickLines(range({ from: 0, to: 49, every: 1 }), (v) => v * 7.2, 82, 88, 1.2)}
      {tickLines(range({ from: 0, to: 9, every: 1 }), (v) => v * 36, 76, 88, 2.6)}
      {range({ from: 0, to: 9, every: 1 }).map((d) => {
        const [x, y] = polar(100, 100, 64, d * 36);
        return (
          <text key={d} x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill={MARK} className="font-mono">
            {d}
          </text>
        );
      })}
      <rect x="120" y="92" width="38" height="16" rx="3" fill="var(--color-navy-800)" stroke={MARK} strokeWidth="1" />
      <text x="139" y="104" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={MARK} className="font-mono">
        {Number(setting).toFixed(2)}
      </text>
      <Caption y={74} size={7}>
        ALT
      </Caption>
      <Caption y={132} size={6.5}>
        100 FEET
      </Caption>
      {ft < 10000 && (
        <g>
          <rect x="84" y="138" width="32" height="10" rx="1.5" fill="white" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${86 + i * 5.5} 148 l5 -10`} stroke={FACE} strokeWidth="2" />
          ))}
        </g>
      )}
      {/* 10,000 ft pointer: thin, with a triangle near the rim */}
      <g transform={`rotate(${r2(tenThousands)} 100 100)`}>
        <line x1="100" y1="100" x2="100" y2="16" stroke={MARK} strokeWidth="1.3" />
        <path d="M100 13 L95 24 L105 24 Z" fill={MARK} />
      </g>
      {/* 1,000 ft hand: short and wide */}
      <g transform={`rotate(${r2(thousands)} 100 100)`}>
        <path d="M96 108 L94 62 L100 50 L106 62 L104 108 Z" fill={MARK} />
      </g>
      {/* 100 ft hand: long */}
      <g transform={`rotate(${r2(hundreds)} 100 100)`}>
        <path d="M98 112 L97.5 30 L100 18 L102.5 30 L102 112 Z" fill={MARK} />
      </g>
      <Hub />
    </Case>
  );
}

/* Turn coordinator */
export function TurnCoordinatorFace({ turnRate = 0, ball = 0 }) {
  const rate = clamp(num(turnRate, 0), -1.4, 1.4);
  const b = clamp(num(ball, 0), -1, 1);
  const STD = 25;
  const marks = [270, 270 - STD, 90, 90 + STD];
  const tubeY = (x) => 142 - ((x - 100) / 44) ** 2 * 7;
  const bx = 100 + b * 34;
  return (
    <Case>
      {marks.map((d) => {
        const [x1, y1] = polar(100, 100, 74, d);
        const [x2, y2] = polar(100, 100, 88, d);
        return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MARK} strokeWidth="3.2" />;
      })}
      <text {...{ x: polar(100, 100, 66, 270 - STD)[0], y: polar(100, 100, 66, 270 - STD)[1] + 12 }} textAnchor="middle" fontSize="13" fontWeight="700" fill={MARK} className="font-display">
        L
      </text>
      <text {...{ x: polar(100, 100, 66, 90 + STD)[0], y: polar(100, 100, 66, 90 + STD)[1] + 12 }} textAnchor="middle" fontSize="13" fontWeight="700" fill={MARK} className="font-display">
        R
      </text>
      <Caption y={44} size={7}>
        TURN COORDINATOR
      </Caption>
      <Caption y={176} size={6}>
        NO PITCH INFORMATION
      </Caption>
      <Caption y={164} size={7}>
        2 MIN
      </Caption>
      {/* inclinometer */}
      <path d={`M56 ${tubeY(56)} Q100 149 144 ${tubeY(144)}`} fill="none" stroke="rgb(244 247 250 / 0.85)" strokeWidth="14" strokeLinecap="round" />
      <line x1="92" y1="126" x2="92" y2="148" stroke={FACE} strokeWidth="1.5" />
      <line x1="108" y1="126" x2="108" y2="148" stroke={FACE} strokeWidth="1.5" />
      <circle cx={r2(bx)} cy={r2(tubeY(bx))} r="6" fill={FACE} />
      {/* miniature airplane, rear view */}
      <g transform={`rotate(${r2(rate * STD)} 100 100)`}>
        <path d="M30 100 L170 100" stroke={MARK} strokeWidth="5" strokeLinecap="round" />
        <circle cx="100" cy="100" r="9" fill={MARK} />
        <path d="M100 91 L100 78" stroke={MARK} strokeWidth="3.5" strokeLinecap="round" />
        <path d="M86 112 L114 112" stroke={MARK} strokeWidth="3" strokeLinecap="round" />
      </g>
    </Case>
  );
}

/* Heading indicator */
const CARD = { 0: "N", 30: "3", 60: "6", 90: "E", 120: "12", 150: "15", 180: "S", 210: "21", 240: "24", 270: "W", 300: "30", 330: "33" };

export function HeadingFace({ heading = 360 }) {
  const h = ((num(heading, 360) % 360) + 360) % 360;
  return (
    <Case>
      <g transform={`rotate(${r2(-h)} 100 100)`}>
        {tickLines(range({ from: 0, to: 355, every: 5 }), (v) => v, 80, 88, 1.3)}
        {tickLines(range({ from: 0, to: 350, every: 10 }), (v) => v, 74, 88, 2.2)}
        {Object.entries(CARD).map(([d, t]) => {
          const [x, y] = polar(100, 100, 62, Number(d));
          return (
            <text
              key={d}
              x={x}
              y={y + 5}
              transform={`rotate(${d} ${x} ${y})`}
              textAnchor="middle"
              fontSize={t.length === 1 && /[NESW]/.test(t) ? 16 : 13}
              fontWeight="700"
              fill={/[NESW]/.test(t) ? "var(--color-amber)" : MARK}
              className="font-mono"
            >
              {t}
            </text>
          );
        })}
      </g>
      {[45, 135, 225, 315].map((d) => {
        const [x, y] = polar(100, 100, 91, d);
        return <circle key={d} cx={x} cy={y} r="2.2" fill={MARK} />;
      })}
      <path d="M100 14 L94 4 L106 4 Z" fill="var(--color-amber)" />
      <line x1="100" y1="12" x2="100" y2="26" stroke="var(--color-amber)" strokeWidth="3" />
      {/* fixed aircraft symbol */}
      <path d="M100 66 L104 90 L132 104 L132 110 L104 104 L103 124 L112 131 L112 135 L100 132 L88 135 L88 131 L97 124 L96 104 L68 110 L68 104 L96 90 Z" fill="var(--color-amber)" />
    </Case>
  );
}

/* Vertical speed indicator: zero at 9 o'clock, climb clockwise */
const vsiAngle = (fpm) => {
  const f = clamp(fpm, -2000, 2000);
  return 270 + (f / 2000) * 170;
};

export function VsiFace({ fpm = 0 }) {
  const v = clamp(num(fpm, 0), -2000, 2000);
  const minor = [];
  for (let f = -2000; f <= 2000; f += 100) minor.push(f);
  const major = [-2000, -1500, -1000, -500, 0, 500, 1000, 1500, 2000];
  return (
    <Case>
      {tickLines(minor, vsiAngle, 82, 88, 1.2)}
      {tickLines(major, vsiAngle, 74, 88, 2.6)}
      {major.map((f) => {
        const [x, y] = polar(100, 100, 62, vsiAngle(f));
        return (
          <text key={f} x={x} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill={MARK} className="font-mono">
            {Math.abs(f) / 100}
          </text>
        );
      })}
      <text x="70" y="70" textAnchor="middle" fontSize="9" fontWeight="700" fill={MARK} className="font-display">
        UP
      </text>
      <text x="70" y="138" textAnchor="middle" fontSize="9" fontWeight="700" fill={MARK} className="font-display">
        DOWN
      </text>
      <Caption y={118} size={6}>
        100 FEET PER MINUTE
      </Caption>
      <Caption y={88} size={6.5}>
        VERTICAL SPEED
      </Caption>
      <Needle angle={vsiAngle(v)} length={78} />
      <Hub />
    </Case>
  );
}

/* Standalone instrument diagrams */

const ASI_ANCHORS = {
  "white-arc": { point: polar(100, 100, 63, asiAngle(60)) },
  "green-arc": { point: polar(100, 100, 74, asiAngle(105)) },
  "yellow-arc": { point: polar(100, 100, 74, asiAngle(146)) },
  "red-line": { point: polar(100, 100, 84, asiAngle(163)) },
};

export function AirspeedIndicator({ knots, alt, hotspot }) {
  const targets = targetList(VISUALS["airspeed-indicator"].targets, ASI_ANCHORS).map((t) => ({ ...t, marker: t.point }));
  return (
    <DiagramFrame viewBox="0 0 200 200" alt={alt} hotspot={hotspot} className="mx-auto max-w-[22rem]">
      <AirspeedFace knots={knots} />
      {hotspot && <HotspotLayer targets={targets} hotspot={hotspot} r={8.5} hit={14} />}
    </DiagramFrame>
  );
}

export function AttitudeIndicator({ pitch, bank, alt }) {
  return (
    <DiagramFrame viewBox="0 0 200 200" alt={alt} className="mx-auto max-w-[22rem]">
      <AttitudeFace pitch={pitch} bank={bank} />
    </DiagramFrame>
  );
}

export function Altimeter({ feet, setting, alt }) {
  return (
    <DiagramFrame viewBox="0 0 200 200" alt={alt} className="mx-auto max-w-[22rem]">
      <AltimeterFace feet={feet} setting={setting} />
    </DiagramFrame>
  );
}

export function TurnCoordinator({ turnRate, ball, alt }) {
  return (
    <DiagramFrame viewBox="0 0 200 200" alt={alt} className="mx-auto max-w-[22rem]">
      <TurnCoordinatorFace turnRate={turnRate} ball={ball} />
    </DiagramFrame>
  );
}

export function HeadingIndicator({ heading, alt }) {
  return (
    <DiagramFrame viewBox="0 0 200 200" alt={alt} className="mx-auto max-w-[22rem]">
      <HeadingFace heading={heading} />
    </DiagramFrame>
  );
}

export function VerticalSpeedIndicator({ fpm, alt }) {
  return (
    <DiagramFrame viewBox="0 0 200 200" alt={alt} className="mx-auto max-w-[22rem]">
      <VsiFace fpm={fpm} />
    </DiagramFrame>
  );
}

/* Six-pack panel */
const SLOTS = [
  ["airspeed-indicator", 20, 20, "Airspeed"],
  ["attitude-indicator", 230, 20, "Attitude"],
  ["altimeter", 440, 20, "Altimeter"],
  ["turn-coordinator", 20, 250, "Turn coordinator"],
  ["heading-indicator", 230, 250, "Heading"],
  ["vertical-speed-indicator", 440, 250, "Vertical speed"],
];

export function InstrumentPanel({ knots = 100, pitch = 0, bank = 0, feet = 3000, turnRate = 0, ball = 0, heading = 360, fpm = 0, highlight, showLabels = false, alt, hotspot }) {
  const faces = {
    "airspeed-indicator": <AirspeedFace knots={knots} />,
    "attitude-indicator": <AttitudeFace pitch={pitch} bank={bank} />,
    altimeter: <AltimeterFace feet={feet} />,
    "turn-coordinator": <TurnCoordinatorFace turnRate={turnRate} ball={ball} />,
    "heading-indicator": <HeadingFace heading={heading} />,
    "vertical-speed-indicator": <VsiFace fpm={fpm} />,
  };
  const active = hotspot?.selected ?? highlight;
  const anchors = Object.fromEntries(SLOTS.map(([id, x, y]) => [id, { point: [x + 100, y + 100], marker: [x + 18, y + 18] }]));
  const labelled = showLabels && !hotspot;
  return (
    <DiagramFrame viewBox={`0 0 660 ${labelled ? 500 : 470}`} alt={alt} hotspot={hotspot}>
      <rect x="0" y="0" width="660" height={labelled ? 500 : 470} rx="24" fill="var(--color-navy)" />
      {SLOTS.map(([id, x, y, name]) => (
        <g key={id}>
          {active === id && <rect x={x - 6} y={y - 6} width="212" height="212" rx="30" fill="none" stroke="var(--color-sky)" strokeWidth="4" />}
          <g transform={`translate(${x} ${y})`}>{faces[id]}</g>
          {labelled && (
            <Label x={x + 100} y={y + 222} size={14} color={C.cloud} halo={null}>
              {name}
            </Label>
          )}
        </g>
      ))}
      {hotspot && <HotspotLayer targets={targetList(VISUALS["instrument-panel"].targets, anchors).map((t) => ({ ...t, point: t.marker }))} hotspot={hotspot} r={15} hit={26} />}
    </DiagramFrame>
  );
}
