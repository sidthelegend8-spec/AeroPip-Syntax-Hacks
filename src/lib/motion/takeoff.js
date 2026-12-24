import { heading, keyframes, measure, pathData, round } from "./flight";

// Pip's takeoff at the end of a lesson, in a 340 x 190 scene: a run along the runway, then a climb to the right.

export const RUNWAY_Y = 158;
const PATH = [
  [34, RUNWAY_Y],
  [[70, RUNWAY_Y], [105, RUNWAY_Y], [140, RUNWAY_Y]],
  [[196, RUNWAY_Y], [222, 118], [286, 66]],
];
const FRAMES = 30;
const NOSE_UP = 0.6; // Pip pitches up less than the path climbs, as a real airplane does

const flight = measure(PATH);
export const TAKEOFF_PATH = pathData(PATH);

/** Share of the path flown after a share of the time: speeds up along the runway, eases into the climb. */
export function flown(time) {
  return time < 0.55 ? time ** 2 / 0.55 : 1 - 0.45 * ((1 - time) / 0.45) ** 2;
}

export function pipAt(time) {
  const [x, y] = flight.at(flown(time));
  return { x: round(x), y: round(y), tilt: round(heading(flight, flown(time)) * NOSE_UP) };
}

const GAP = round(72 / flight.length, 3); // the trail starts behind Pip's tail

const styles = {
  "takeoff-pip": (t) => {
    const { x, y, tilt } = pipAt(t);
    return { transform: `translate(${x}px,${y}px) rotate(${tilt}deg)` };
  },
  "takeoff-trail": (t) => ({
    "stroke-dasharray": `${Math.max(0.001, round(flown(t) - GAP, 3))} 2`,
    opacity: flown(t) > GAP ? 1 : 0,
  }),
  "takeoff-shadow": (t) => {
    const { x, y } = pipAt(t);
    const height = (RUNWAY_Y - y) / 92;
    return { transform: `translateX(${x}px) scaleX(${round(1 - height * 0.6, 2)})`, opacity: round(0.6 * (1 - height), 2) };
  },
};

export const TAKEOFF_CSS = Object.entries(styles)
  .map(([name, styleAt]) => keyframes(name, FRAMES, styleAt))
  .join("");
