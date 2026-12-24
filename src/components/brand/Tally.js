import { TALLY_ART, TALLY_STYLE } from "@/lib/tally/art";
import { TALLY_STAGES } from "@/lib/tally/stage";

/** "a trainer", "an airliner" */
export function withArticle(name) {
  const lower = name.toLowerCase();
  return `${/^[aeiou]/.test(lower) ? "an" : "a"} ${lower}`;
}

// Locked stages draw as a flat silhouette in the current text color.
function silhouetteStyle(style) {
  const filled = style.fill && style.fill !== "none";
  return filled
    ? { fill: "currentColor", stroke: "currentColor", strokeWidth: 2.5, strokeLinejoin: "round" }
    : { fill: "none", stroke: "currentColor", strokeWidth: style.strokeWidth ?? 2.5, strokeLinecap: "round" };
}

/**
 * Pip, PilotPip's mascot (called Tally in the code), at a given stage (0–7). Every stage shares a 240 x 120 box, so Tally
 * visibly grows from stage to stage. Pass `title` when the drawing carries meaning; otherwise it is
 * decorative and hidden from assistive technology.
 */
export function Tally({ stage = 0, title, className = "h-auto w-40", silhouette = false, ground = true }) {
  const { id } = TALLY_STAGES[stage] ?? TALLY_STAGES[0];
  const art = TALLY_ART[id];
  return (
    <svg viewBox="0 0 240 120" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {art.shapes
        .filter((s) => !s.trail && (ground || !s.ground) && !(silhouette && (s.ground || s.cls === "w")))
        .map(({ el: El, cls, trail, ground: isGround, ...attrs }, i) => (
          <El key={i} {...(silhouette ? silhouetteStyle(TALLY_STYLE[cls]) : TALLY_STYLE[cls])} {...attrs} />
        ))}
    </svg>
  );
}

// The lowest point of each stage in its own box: wheels, floats or belly.
const LOWEST = { paper: 92, trainer: 108, sport: 105, twin: 93, turboprop: 90, regional: 91, airliner: 100, super: 108 };

/** Pip inside another drawing, standing on (x, y). `turning` spins the propeller; stages without one just stay still. */
export function PipOn({ stage = 2, x = 0, y = 0, scale = 1, turning = "" }) {
  const { id } = TALLY_STAGES[stage] ?? TALLY_STAGES[0];
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) translate(-120 -${LOWEST[id]})`}>
      {TALLY_ART[id].shapes
        .filter((s) => !s.trail && !s.ground)
        .map(({ el: El, cls, ...attrs }, i) => (
          <El key={i} {...TALLY_STYLE[cls]} {...attrs} className={cls === "p" ? `origin-center [transform-box:fill-box] ${turning}` : undefined} />
        ))}
    </g>
  );
}
