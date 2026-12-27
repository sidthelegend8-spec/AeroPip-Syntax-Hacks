import { useId } from "react";
import { SHAPES } from "./shapes";

const part = (p, i) =>
  typeof p === "string" ? <path key={i} d={p} fill="currentColor" stroke="none" /> : <path key={i} d={p[0]} fill="none" stroke="currentColor" strokeWidth={p[1]} />;

/** One drawing from shapes.js. Decorative: the words beside it, or the button's label, say what it means. */
export function Icon({ name, turn = 0, className = "h-5 w-5", ...rest }) {
  const id = useId();
  const { draw, cut, top, plane } = SHAPES[name];
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true" {...rest}>
      {cut && (
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="#fff" />
          <g color="#000">{cut.map(part)}</g>
        </mask>
      )}
      <g transform={turn ? `rotate(${turn} 12 12)` : undefined}>
        <g mask={cut ? `url(#${id})` : undefined}>{draw.map(part)}</g>
        {top?.map(part)}
        {plane && <path d={SHAPES.plane.draw[0]} fill="currentColor" transform="rotate(52 12 10) translate(2.2 .6) scale(.82)" />}
      </g>
    </svg>
  );
}

const icon = (name, turn) => {
  const Named = (props) => <Icon name={name} turn={turn} {...props} />;
  Named.displayName = `Icon(${name})`;
  return Named;
};

// The names used around the site.
export const BookOpen = icon("book");
export const Wind = icon("forces");
export const Map = icon("route");
export const Radio = icon("headset");
export const Fuel = icon("fuel");
export const FlareMark = icon("flare");
export const ArrowRight = icon("arrow");
export const ArrowLeft = icon("arrow", 180);
export const MoveUp = icon("arrow", -90);
export const MoveDown = icon("arrow", 90);
export const ArrowLeftRight = icon("swap");
export const Check = icon("tick");
export const X = icon("close");
export const CircleCheck = icon("done");
export const Info = icon("info");
export const TriangleAlert = icon("warning");
export const Lock = icon("lock");
export const RotateCcw = icon("again");
export const Lightbulb = icon("bulb");
export const Play = icon("play");
export const Square = icon("stop");
export const Mic = icon("mic");
export const Volume2 = icon("sound");
export const VolumeX = icon("mute");
