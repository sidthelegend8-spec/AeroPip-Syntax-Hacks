import { r2 } from "./geometry";

// Shared drawing pieces. Colours come only from the design tokens.

export const C = {
  navy: "var(--color-navy)",
  sky: "var(--color-sky)",
  amber: "var(--color-amber)",
  cloud: "var(--color-cloud)",
  success: "var(--color-success)",
  alert: "var(--color-alert)",
  white: "var(--color-white)",
  inkSoft: "var(--color-ink-soft)",
  inkMuted: "var(--color-ink-muted)",
  line: "var(--color-line)",
  lineStrong: "var(--color-line-strong)",
  mist: "var(--color-mist)",
  skySoft: "var(--color-sky-soft)",
  skyInk: "var(--color-sky-ink)",
  amberSoft: "var(--color-amber-soft)",
  amberInk: "var(--color-amber-ink)",
  successSoft: "var(--color-success-soft)",
  alertSoft: "var(--color-alert-soft)",
  navy800: "var(--color-navy-800)",
};

export const FORCE_COLORS = { lift: C.sky, weight: C.navy, thrust: C.amber, drag: C.alert };

/** Fill and stroke for a part, tinted when it is highlighted. */
export function partStyle(highlighted, base = C.white) {
  return highlighted
    ? { fill: C.skySoft, stroke: C.sky, strokeWidth: 3 }
    : { fill: base, stroke: C.navy, strokeWidth: 2 };
}

export function DiagramFrame({ viewBox, alt, hotspot, className = "", children }) {
  const interactive = Boolean(hotspot);
  return (
    <svg
      viewBox={viewBox}
      className={`block h-auto w-full select-none ${className}`}
      role={interactive ? "group" : "img"}
      aria-label={alt}
      xmlns="http://www.w3.org/2000/svg"
    >
      {!interactive && alt && <title>{alt}</title>}
      {children}
    </svg>
  );
}

export function Arrow({ from, to, color = C.navy, width = 3, head = 12, dashed = false, opacity = 1 }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  const half = head * 0.55;
  const points = `${r2(x2)},${r2(y2)} ${r2(bx - uy * half)},${r2(by + ux * half)} ${r2(bx + uy * half)},${r2(by - ux * half)}`;
  return (
    <g opacity={opacity}>
      <line
        x1={r2(x1)}
        y1={r2(y1)}
        x2={r2(bx)}
        y2={r2(by)}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={dashed ? `${width * 2} ${width * 2.2}` : undefined}
      />
      <polygon points={points} fill={color} />
    </g>
  );
}

/** Text with a light halo so it stays legible over lines. */
export function Label({ x, y, children, size = 14, anchor = "middle", color = C.navy, weight = 600, halo = C.white, mono = false, ...rest }) {
  return (
    <text
      x={r2(x)}
      y={r2(y)}
      fontSize={size}
      fontWeight={weight}
      textAnchor={anchor}
      fill={color}
      stroke={halo}
      strokeWidth={halo ? size * 0.32 : 0}
      strokeLinejoin="round"
      paintOrder="stroke"
      className={mono ? "font-mono" : "font-display"}
      {...rest}
    >
      {children}
    </text>
  );
}

/** A labelled leader line from a label position to a point on the drawing. */
export function Callout({ at, label, anchor = "middle", size = 14, color = C.navy, emphasis = false }) {
  const [ax, ay] = at.point;
  const [lx, ly] = at.label;
  return (
    <g>
      <line x1={r2(lx)} y1={r2(ly)} x2={r2(ax)} y2={r2(ay)} stroke={emphasis ? C.sky : C.inkMuted} strokeWidth={emphasis ? 2 : 1.2} />
      <circle cx={r2(ax)} cy={r2(ay)} r={2.6} fill={emphasis ? C.sky : C.navy} />
      <Label x={lx} y={ly + (ly < ay ? -4 : 14)} size={size} anchor={anchor} color={emphasis ? C.skyInk : color} weight={emphasis ? 700 : 600}>
        {label}
      </Label>
    </g>
  );
}

// Markers are numbered, not lettered, so a label can never hint at a part name (a marker "C" on Class C).
const NUMBERS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];

function moveFocus(e, delta) {
  const group = e.currentTarget.parentNode;
  const items = [...group.querySelectorAll("[data-target]")];
  const i = items.indexOf(e.currentTarget);
  items[(i + delta + items.length) % items.length]?.focus();
}

/**
 * Numbered markers for "identify" questions. `targets` = [{ id, point:[x,y], marker:[x,y] }] in
 * registry order. Markers never reveal part names; a leader line joins each marker to its part.
 */
export function HotspotLayer({ targets, hotspot, r = 14, hit = 26 }) {
  const { selected, onSelect, reveal, disabled } = hotspot;
  const locked = Boolean(reveal) || disabled;
  return (
    <g role="radiogroup" aria-label="Numbered markers">
      {targets.map((t, i) => {
        const [mx, my] = t.marker ?? t.point;
        const [px, py] = t.point;
        const isSelected = selected === t.id;
        let fill = C.navy;
        let text = C.cloud;
        let ring = null;
        if (isSelected) {
          fill = C.sky;
          text = C.navy;
        }
        if (reveal) {
          if (t.id === reveal.correct) {
            fill = C.success;
            text = C.white;
            ring = C.success;
          } else if (t.id === reveal.chosen) {
            fill = C.alert;
            text = C.white;
            ring = C.alert;
          } else {
            fill = C.inkMuted;
          }
        }
        const glyph = reveal && t.id === reveal.correct ? "check" : reveal && t.id === reveal.chosen ? "x" : null;
        return (
          <g
            key={t.id}
            data-target={t.id}
            role="radio"
            aria-checked={isSelected}
            aria-label={`Marker ${NUMBERS[i]}${reveal && t.id === reveal.correct ? ", correct answer" : ""}${reveal && t.id === reveal.chosen && t.id !== reveal.correct ? ", your answer" : ""}`}
            aria-disabled={locked || undefined}
            tabIndex={locked ? -1 : 0}
            className={`group outline-none ${locked ? "" : "cursor-pointer"}`}
            onClick={locked ? undefined : () => onSelect(t.id)}
            onKeyDown={
              locked
                ? undefined
                : (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect(t.id);
                    } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                      e.preventDefault();
                      moveFocus(e, 1);
                    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                      e.preventDefault();
                      moveFocus(e, -1);
                    }
                  }
            }
          >
            {(mx !== px || my !== py) && (
              <line x1={r2(mx)} y1={r2(my)} x2={r2(px)} y2={r2(py)} stroke={isSelected ? C.sky : C.navy} strokeWidth={isSelected ? 2.4 : 1.4} strokeDasharray="3 3" />
            )}
            <circle cx={r2(px)} cy={r2(py)} r={3.2} fill={isSelected ? C.sky : C.navy} />
            <circle cx={r2(mx)} cy={r2(my)} r={hit} fill="transparent" />
            <circle cx={r2(mx)} cy={r2(my)} r={r + 5} fill="none" stroke={C.sky} strokeWidth={3} className="opacity-0 transition-opacity group-hover:opacity-60 group-focus-visible:opacity-100" />
            {ring && <circle cx={r2(mx)} cy={r2(my)} r={r + 5} fill="none" stroke={ring} strokeWidth={3} />}
            <circle cx={r2(mx)} cy={r2(my)} r={r} fill={fill} stroke={C.white} strokeWidth={2} />
            {glyph === "check" ? (
              <path d={`M${r2(mx - r * 0.42)} ${r2(my)} l${r2(r * 0.3)} ${r2(r * 0.32)} l${r2(r * 0.55)} ${r2(-r * 0.62)}`} fill="none" stroke={text} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
            ) : glyph === "x" ? (
              <path d={`M${r2(mx - r * 0.35)} ${r2(my - r * 0.35)} L${r2(mx + r * 0.35)} ${r2(my + r * 0.35)} M${r2(mx + r * 0.35)} ${r2(my - r * 0.35)} L${r2(mx - r * 0.35)} ${r2(my + r * 0.35)}`} stroke={text} strokeWidth={2.6} strokeLinecap="round" />
            ) : (
              <text x={r2(mx)} y={r2(my + r * 0.36)} textAnchor="middle" fontSize={r * 1.05} fontWeight={700} fill={text} className="font-mono">
                {NUMBERS[i]}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** Helper: turn a registry target list plus an anchor map into HotspotLayer targets. */
export function targetList(ids, anchors) {
  return ids.map((id) => ({ id, ...anchors[id] }));
}
