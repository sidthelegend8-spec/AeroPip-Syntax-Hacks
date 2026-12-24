import { OPENING_CSS, TRAILS, planeAt, planeTransform } from "@/lib/motion/opening";

// The PilotPip mark as a solid object: copies of each shape stacked behind it make the thickness.

const PLANE =
  "M0 -60 L7 -46 L9.5 -30 L9.5 -14 L56 20 L56 33 L9.5 18 L7 43 L24 56 L24 65 L0 58 L-24 65 L-24 56 L-7 43 L-9.5 18 L-56 33 L-56 20 L-9.5 -14 L-9.5 -30 L-7 -46 Z";
const LAYERS = Array.from({ length: 12 }, (_, i) => 18 - i * 1.5); // px behind the front face

const parked = planeAt(1);
const turn = (parked.tilt * Math.PI) / 180;
/** The same direction on the page for the plane, whose own drawing is turned. */
const behindPlane = (d) => {
  const [x, y] = [d, d * 1.4];
  return `translate(${(x * Math.cos(turn) + y * Math.sin(turn)).toFixed(2)} ${(y * Math.cos(turn) - x * Math.sin(turn)).toFixed(2)})`;
};

function Trail({ d, face, side, delay = 0 }) {
  const draw = { animation: `opening-trail 1000ms var(--ease-out-soft) ${delay}ms both` };
  return (
    <g fill="none" strokeLinecap="round" strokeWidth="40">
      {LAYERS.map((depth) => (
        <path key={depth} d={d} pathLength="1" stroke={side} transform={`translate(${depth} ${depth * 1.4})`} style={draw} />
      ))}
      <path d={d} pathLength="1" stroke={face} style={draw} />
    </g>
  );
}

/** The home page picture. The trails draw and the plane flies in once, with CSS alone. */
export function HeroMark({ className = "" }) {
  return (
    <svg viewBox="20 -100 520 640" aria-hidden="true" className={`block h-auto w-full overflow-visible ${className}`}>
      <style>{OPENING_CSS}</style>
      <ellipse cx="270" cy="500" rx="200" ry="11" fill="var(--color-well)" />
      <Trail d={TRAILS.back} face="#3a3e41" side="#222527" />
      <Trail d={TRAILS.front} face="#f0ede4" side="#a3a097" delay={70} />
      <g style={{ transform: planeTransform(parked), animation: "opening-plane 1000ms linear both" }}>
        <g transform="scale(1.75)" strokeWidth="5" strokeLinejoin="round">
          {LAYERS.map((depth) => (
            <path key={depth} d={PLANE} fill="#9a7400" stroke="#9a7400" transform={behindPlane(depth / 1.75)} />
          ))}
          <path d={PLANE} fill="var(--color-sign)" stroke="var(--color-sign)" />
        </g>
      </g>
    </svg>
  );
}

/** The wide curve under the opening: the horizon, where the next section begins. */
export function Horizon() {
  return (
    <svg viewBox="0 0 1440 56" preserveAspectRatio="none" aria-hidden="true" className="block h-8 w-full sm:h-12 lg:h-14">
      <path d="M0 44 Q720 -36 1440 44 V57 H0Z" fill="var(--color-card)" />
      <path d="M0 44 Q720 -36 1440 44" fill="none" stroke="var(--color-sign)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
