import { heading, keyframes, measure, pathData, round } from "./flight";

// The home page opening: two trails draw and the plane flies in along the front one, once. Words never wait for it.

const BACK = [[74, 326], [[166, 326], [238, 264], [296, 152]]];
const FRONT = [[96, 398], [[216, 398], [308, 316], [372, 180]]];
const PARKED = { x: 428, y: 29, tilt: 33 }; // where the plane ends up, off the end of the front trail
const FRAMES = 24;

const flight = measure(FRONT);
export const TRAILS = { back: pathData(BACK), front: pathData(FRONT) };

const settle = (t) => 1 - (1 - t) ** 3;

export function planeAt(time) {
  if (time >= 1) return { ...PARKED, scale: 1 };
  const t = settle(time);
  const [x, y] = flight.at(t);
  const [endX, endY] = flight.at(1);
  const parkedHeading = heading(flight, 1);
  return {
    x: round(x + (PARKED.x - endX)),
    y: round(y + (PARKED.y - endY)),
    tilt: round(PARKED.tilt + heading(flight, t) - parkedHeading),
    scale: round(0.5 + 0.5 * t, 2),
  };
}

export const planeTransform = ({ x, y, tilt, scale }) => `translate(${x}px,${y}px) rotate(${tilt}deg) scale(${scale})`;

export const OPENING_CSS =
  keyframes("opening-plane", FRAMES, (t) => ({ transform: planeTransform(planeAt(t)) })) +
  "@keyframes opening-trail{from{stroke-dasharray:1 2;stroke-dashoffset:1.08;opacity:0}5%{opacity:1}to{stroke-dasharray:1 2;stroke-dashoffset:0;opacity:1}}";
