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
export const Route = icon("learn");
export const BookOpen = icon("book");
export const BookOpenCheck = icon("book");
export const BookMarked = icon("book");
export const ClipboardCheck = icon("practice");
export const ListChecks = icon("practice");
export const Gauge = icon("gauge");
export const Wrench = icon("yoke");
export const FlaskConical = icon("yoke");
export const Settings = icon("levers");
export const SlidersHorizontal = icon("levers");
export const MessageSquare = icon("speech");
export const LayoutDashboard = icon("panel");
export const Wind = icon("forces");
export const Map = icon("route");
export const Layers = icon("airspace");
export const Windsock = icon("windsock");
export const Scale = icon("balance");
export const RadioTower = icon("headset");
export const Radio = icon("headset");
export const Plane = icon("plane");
export const Compass = icon("compass");
export const CloudSun = icon("cloud");
export const Sun = icon("sun");
export const Moon = icon("moon");
export const Fuel = icon("fuel");
export const FlareMark = icon("flare");
export const SidePanel = icon("sidePanel");
export const FloatingPanel = icon("floating");
export const PlaneTakeoff = icon("takeoff");
export const Trophy = icon("wings");
export const Award = icon("wings");
export const Stripes = icon("stripes");
export const CalendarCheck = icon("stripes");
export const Target = icon("target");
export const Crosshair = icon("target");
export const Flag = icon("flag");
export const ArrowRight = icon("arrow");
export const MoveRight = icon("arrow");
export const ArrowLeft = icon("arrow", 180);
export const MoveUp = icon("arrow", -90);
export const MoveDown = icon("arrow", 90);
export const ArrowLeftRight = icon("swap");
export const ChevronRight = icon("chevron");
export const ChevronDown = icon("chevron", 90);
export const ChevronUp = icon("chevron", -90);
export const Check = icon("tick");
export const X = icon("close");
export const CircleCheck = icon("done");
export const CircleMinus = icon("minus");
export const Info = icon("info");
export const CircleAlert = icon("info", 180);
export const TriangleAlert = icon("warning");
export const ShieldAlert = icon("warning");
export const Bug = icon("warning");
export const WifiOff = icon("offline");
export const Timer = icon("clock");
export const Clock = icon("clock");
export const Lock = icon("lock");
export const RotateCcw = icon("again");
export const RefreshCw = icon("again");
export const Shuffle = icon("shuffle");
export const Menu = icon("menu");
export const GripVertical = icon("grip");
export const Trash2 = icon("bin");
export const Download = icon("download");
export const Share = icon("share");
export const AddToScreen = icon("addToScreen");
export const LogOut = icon("leave");
export const Lightbulb = icon("bulb");
export const CloudUpload = icon("cloudUp");
export const CloudCheck = icon("cloudDone");
export const Play = icon("play");
export const Square = icon("stop");
export const Mic = icon("mic");
export const Volume2 = icon("sound");
export const VolumeX = icon("mute");
