import { BCH, CDV, SCENES, offset } from "@/lib/radio/scenes";

// A small north-up sketch of where the airplane is. Not to scale, and not a real airport diagram.

const PLANE = "M0 -11 L2.4 -3 L12 2 L12 4.5 L2.2 2 L2 8 L5.5 10.5 L5.5 12.5 L0 11.5 L-5.5 12.5 L-5.5 10.5 L-2 8 L-2.2 2 L-12 4.5 L-12 2 L-2.4 -3 Z";
const cdv = (along, right) => offset(CDV.center, CDV.heading, along, right);
const line = (from, to) => ({ x1: from[0], y1: from[1], x2: to[0], y2: to[1] });

const RUNWAY = { stroke: "var(--color-cloud)", strokeOpacity: 0.55, strokeWidth: 11 };
const TAXIWAY = { stroke: "var(--color-cloud)", strokeOpacity: 0.22, strokeWidth: 7 };
const CENTERLINE = { stroke: "var(--color-navy)", strokeWidth: 1.2, strokeDasharray: "6 5" };
const HOLD = { stroke: "var(--color-sky)", strokeWidth: 2.4 };
const PATTERN = { stroke: "var(--color-sky)", strokeOpacity: 0.55, strokeWidth: 1.6, strokeDasharray: "3 5", fill: "none" };

function Text({ at, children, size = 12 }) {
  return (
    <text x={at[0]} y={at[1]} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight="700" fill="var(--color-cloud)" className="font-display">
      {children}
    </text>
  );
}

const points = (...pts) => pts.map((p) => p.join(",")).join(" ");

function CedarValley() {
  const { half, alpha, crossAt, pattern } = CDV;
  return (
    <>
      <polyline points={points(cdv(-88, 0), cdv(-88, -pattern), cdv(88, -pattern), cdv(88, 0))} {...PATTERN} />
      <line {...line(cdv(-60, alpha), cdv(52, alpha))} {...TAXIWAY} />
      <line {...line(cdv(-60, 0), cdv(-60, alpha))} {...TAXIWAY} />
      <line {...line(cdv(50, 0), cdv(50, 44))} {...TAXIWAY} />
      <line {...line(cdv(crossAt, -40), cdv(crossAt, 82))} {...RUNWAY} />
      <line {...line(cdv(crossAt, -40), cdv(crossAt, 82))} {...CENTERLINE} />
      <line {...line(cdv(-half, 0), cdv(half, 0))} {...RUNWAY} />
      <line {...line(cdv(-half, 0), cdv(half, 0))} {...CENTERLINE} />
      <line {...line(cdv(-4, alpha - 6), cdv(-4, alpha + 6))} {...HOLD} />
      <line {...line(cdv(-66, 14), cdv(-54, 14))} {...HOLD} />
      <polygon points={points(cdv(34, 44), cdv(70, 44), cdv(70, 70), cdv(34, 70))} fill="var(--color-cloud)" fillOpacity="0.14" />
      <Text at={cdv(-half - 12, 0)}>4</Text>
      <Text at={cdv(crossAt, -52)}>13</Text>
      <Text at={cdv(20, alpha + 13)}>A</Text>
      <Text at={cdv(52, 86)}>Ramp</Text>
    </>
  );
}

function BirchPoint() {
  const [x, y] = BCH.center;
  const { half, pattern } = BCH;
  return (
    <>
      <polyline points={points([x, y + half + 24], [x + pattern, y + half + 24], [x + pattern, y - half - 24], [x, y - half - 24], [x, y - half])} {...PATTERN} />
      <line {...line([x, y + 42], [x - 46, y + 42])} {...TAXIWAY} />
      <line {...line([x, y - half], [x, y + half])} {...RUNWAY} />
      <line {...line([x, y - half], [x, y + half])} {...CENTERLINE} />
      <line {...line([x - 14, y + 36], [x - 14, y + 48])} {...HOLD} />
      <rect x={x - 84} y={y + 26} width="38" height="32" rx="3" fill="var(--color-cloud)" fillOpacity="0.14" />
      <Text at={[x - 20, y - half + 4]}>18</Text>
      <Text at={[x - 65, y + 72]}>Ramp</Text>
    </>
  );
}

export function RadioScene({ scene }) {
  const { airport, at, heading, alt } = SCENES[scene];
  return (
    <svg viewBox="0 0 320 214" role="img" aria-label={`Sketch, not to scale. ${alt}`} className="block h-auto w-full rounded-control bg-navy">
      {airport === "cdv" ? <CedarValley /> : <BirchPoint />}
      <text x="12" y="20" fontSize="11" fontWeight="600" fill="var(--color-cloud)" fillOpacity="0.8" className="font-display">
        {airport === "cdv" ? "Cedar Valley" : "Birch Point"}
      </text>
      <g key={airport} style={{ transform: `translate(${at[0]}px, ${at[1]}px) rotate(${heading}deg)` }} className="transition-transform duration-700 ease-out motion-reduce:transition-none">
        <path d={PLANE} fill="var(--color-sky)" stroke="var(--color-navy)" strokeWidth="1.6" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
