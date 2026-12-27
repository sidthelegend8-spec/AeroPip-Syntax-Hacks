import { arrowHead, pathFrom, r2 } from "./geometry";

/** The drawing colors from globals.css, by name. */
export const C = {
  ink: "var(--dg-ink)",
  soft: "var(--dg-soft)",
  muted: "var(--dg-muted)",
  faint: "var(--dg-faint)",
  paper: "var(--dg-paper)",
  land: "var(--dg-land)",
  main: "var(--dg-main)",
  mainFill: "var(--dg-main-fill)",
  mainText: "var(--dg-main-text)",
  good: "var(--dg-good)",
  goodFill: "var(--dg-good-fill)",
  bad: "var(--dg-bad)",
};

/** The drawing's own frame. To a screen reader it is one picture, or a group of buttons when parts of it can be picked. */
export function DiagramFrame({ viewBox, alt, hotspot, children }) {
  return (
    <svg viewBox={viewBox} role={hotspot ? "group" : "img"} aria-label={alt} className="block h-auto w-full select-none">
      {children}
    </svg>
  );
}

/** Words in a drawing, with an outline in the background's color so lines can pass behind them. */
export function Label({ x, y, size = 14, anchor = "middle", color = C.ink, weight = 600, halo = "var(--dg-halo)", mono = false, transform, children }) {
  return (
    <text
      x={r2(x)}
      y={r2(y)}
      transform={transform}
      textAnchor={anchor}
      fontSize={size}
      fontWeight={weight}
      fill={color}
      stroke={halo ?? "none"}
      strokeWidth={halo ? 4 : 0}
      strokeLinejoin="round"
      paintOrder="stroke"
      className={mono ? "font-mono" : "font-sans"}
    >
      {children}
    </text>
  );
}

export function Arrow({ from, to, color = C.ink, width = 3, head = 12, dashed = false }) {
  const { neck, corners } = arrowHead(from, to, head);
  return (
    <g>
      <path d={pathFrom([from, neck])} stroke={color} strokeWidth={width} strokeDasharray={dashed ? "8 6" : undefined} fill="none" />
      <path d={pathFrom([to, ...corners], true)} fill={color} />
    </g>
  );
}

/** Joins the names of a drawing's parts (visuals.js) with where they are in it. */
export const targetList = (targets, places) => targets.map((target) => ({ ...target, ...places[target.id] }));

/**
 * Lettered buttons on the parts of a drawing.
 * @param {{ selected?: string, answer?: string, onSelect?: (id: string) => void }} hotspot `answer` is set once it has been checked
 */
export function HotspotLayer({ targets, hotspot }) {
  const { selected, answer, onSelect } = hotspot;
  return targets.map(({ id, label, point, marker }, i) => {
    const letter = String.fromCharCode(65 + i);
    const picked = selected === id;
    const tone = answer && id === answer ? C.good : answer && picked ? C.bad : picked ? C.main : C.ink;
    const pick = () => !answer && onSelect(id);
    return (
      <g
        key={id}
        role="button"
        tabIndex={answer ? -1 : 0}
        aria-pressed={picked}
        aria-disabled={Boolean(answer)}
        aria-label={`${letter}: ${label}`}
        onClick={pick}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          pick();
        }}
        className={answer ? "outline-none" : "group cursor-pointer outline-none"}
      >
        <path d={pathFrom([point, marker])} stroke={tone} strokeWidth="2" strokeDasharray="4 4" />
        <circle cx={r2(point[0])} cy={r2(point[1])} r="4" fill={tone} />
        <circle cx={r2(marker[0])} cy={r2(marker[1])} r="32" fill="transparent" />
        <circle
          cx={r2(marker[0])}
          cy={r2(marker[1])}
          r="20"
          fill={picked || id === answer ? tone : C.paper}
          stroke={tone}
          strokeWidth="2.5"
          className="group-hover:stroke-(--dg-main) group-focus-visible:stroke-(--dg-main) group-focus-visible:[stroke-width:5]"
        />
        <text x={r2(marker[0])} y={r2(marker[1] + 6)} textAnchor="middle" fontSize="17" fontWeight="700" fill={picked || id === answer ? "var(--dg-halo)" : C.ink}>
          {letter}
        </text>
      </g>
    );
  });
}
