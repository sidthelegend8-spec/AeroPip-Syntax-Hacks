// Made by video/planes/site.mjs from the 3D models. Don't edit by hand.

/** Pictures are cached for a year, so a redraw needs a new folder name. */
export const PICTURES = "/pip/v2";

// For the picture of each stage standing on its wheels, in a 240 x 120 box: how far down the ground is, and each
// propeller as an SVG matrix that turns a circle of radius 1 into the propeller's disc.
export const TAXI = {
  paper: { ground: 104.14, propellers: [] },
  trainer: { ground: 103.7, propellers: [{ matrix: "-10.57 3.76 -1.67 -26.43 211.72 59.1", blades: 2 }] },
  sport: { ground: 110.17, propellers: [{ matrix: "-13.11 4.71 -2.07 -32.54 210.55 61.44", blades: 3 }] },
  twin: { ground: 107.12, propellers: [{ matrix: "-10.16 3.65 -1.59 -23.63 170.69 76.21", blades: 3 }] },
  turboprop: { ground: 95.76, propellers: [{ matrix: "-8.63 2.85 -1.35 -19.28 144.06 67.95", blades: 6 }] },
  regional: { ground: 89.22, propellers: [] },
  airliner: { ground: 95.34, propellers: [] },
  super: { ground: 100.06, propellers: [] },
};
