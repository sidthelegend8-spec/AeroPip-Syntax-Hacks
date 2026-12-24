import { PipOn } from "@/components/brand/Tally";
import { RUNWAY_Y, TAKEOFF_CSS, TAKEOFF_PATH } from "@/lib/motion/takeoff";

const run = (name) => ({ animation: `${name} 1500ms linear both` });

/** The one big moment: Pip takes off when a lesson is finished. Drawn with CSS alone, and nothing waits for it. */
export function Takeoff({ stage, className = "" }) {
  return (
    <svg viewBox="0 0 340 190" aria-hidden="true" className={`block w-full overflow-visible ${className}`}>
      <style>{TAKEOFF_CSS}</style>
      <rect x="0" y={RUNWAY_Y + 3} width="340" height="14" rx="4" fill="var(--color-well)" />
      <path d={`M10 ${RUNWAY_Y + 10}H330`} stroke="var(--color-sign)" strokeWidth="2.5" strokeDasharray="16 12" />
      <path d={TAKEOFF_PATH} pathLength="1" fill="none" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" style={run("takeoff-trail")} />
      <ellipse cx="0" cy={RUNWAY_Y + 4} rx="30" ry="3.5" fill="#000" style={run("takeoff-shadow")} />
      <g style={run("takeoff-pip")}>
        <PipOn stage={stage} scale={0.39} turning="animate-prop-run" />
      </g>
    </svg>
  );
}
