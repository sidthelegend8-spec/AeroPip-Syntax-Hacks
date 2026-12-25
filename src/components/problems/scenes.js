import { PipOn } from "@/components/brand/Tally";
import { STALLED_PIP } from "./stalled-pip";

// Small pictures for the moments when something is missing, broken or slow. They bleed off both sides of the
// screen, so the taxiway never looks cut, and Pip is always whole. Motion is CSS only.

const GROUND = 175;
const FAR = 900; // how far the pavement runs past the middle on each side

function Scene({ height = 190, viewBox = "0 0 640 190", children, className = "" }) {
  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={`block w-full overflow-visible ${className}`} style={{ height }}>
      {children}
    </svg>
  );
}

function Taxiway({ end = 640 + FAR, moving = false }) {
  return (
    <>
      <path d={`M${-FAR} ${GROUND}H${640 + FAR}`} stroke="var(--color-key)" strokeWidth="2" />
      <rect x={-FAR} y={GROUND - 15} width={FAR + end} height="15" fill="var(--color-well)" />
      <path d={`M${-FAR} ${GROUND - 7.5}H${end - 12}`} stroke="var(--color-sign)" strokeWidth="3" strokeDasharray="17 13" className={moving ? "animate-taxi-line" : ""} />
    </>
  );
}

function ParkedPip({ x, className = "", turning, picture }) {
  const y = GROUND - 17;
  return (
    <g className={className} style={{ transformOrigin: `${x}px ${y}px` }}>
      <ellipse cx={x} cy={y + 3} rx="50" ry="4" fill="#000" opacity="0.5" />
      <PipOn x={x} y={y} scale={0.76} turning={turning} picture={picture} />
    </g>
  );
}

/** The striped sign US airports put where a taxiway ends. */
export function TaxiwayEndsScene() {
  return (
    <Scene>
      <defs>
        <pattern id="taxiway-ends" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="26" height="26" fill="var(--color-on-sign)" />
          <rect width="13" height="26" fill="var(--color-sign)" />
        </pattern>
      </defs>
      <Taxiway end={346} />
      <path d={`M384 140V${GROUND}M434 140V${GROUND}`} stroke="var(--color-edge)" strokeWidth="5" />
      <rect x="362" y="86" width="94" height="58" rx="4" fill="url(#taxiway-ends)" stroke="var(--color-ink)" strokeWidth="3" />
      <ParkedPip x={256} className="animate-roll-in" turning="animate-prop-run" />
    </Scene>
  );
}

function Cone({ x, delay }) {
  return (
    <g className="animate-cone" style={{ animationDelay: delay }}>
      <path d={`M${x} ${GROUND}l12-42h10l12 42z`} fill="var(--color-warn)" />
      <path d={`M${x + 6.5} 152h21l-3-10h-15z`} fill="var(--color-ink)" />
      <rect x={x - 5} y={GROUND - 3} width="44" height="6" rx="2" fill="#c96f28" />
    </g>
  );
}

export function StalledScene() {
  return (
    <Scene>
      <Taxiway />
      <ParkedPip x={316} className="animate-cough" turning="animate-prop-cough" picture={STALLED_PIP} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={368 + i * 7} cy={128 - i * 4} r={10 + i * 3} fill="var(--color-edge)" className="origin-center animate-puff [transform-box:fill-box]" style={{ animationDelay: `${480 + i * 80}ms` }} />
      ))}
      <Cone x={176} delay="0ms" />
      <Cone x={424} delay="90ms" />
    </Scene>
  );
}

export function TaxiingScene() {
  return (
    <Scene height={120} viewBox="110 78 420 110">
      <Taxiway moving />
      <ParkedPip x={320} turning="animate-prop-idle" />
    </Scene>
  );
}
