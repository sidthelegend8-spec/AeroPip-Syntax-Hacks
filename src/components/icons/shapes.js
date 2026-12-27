// Our own icons: solid, one color, drawn like the pictograms on airport signs. All on a 24 x 24 grid.
// `draw` is what you see and `cut` is punched out of it. A string is a filled path, [path, width] is a line.
// `turn` rotates another icon.

const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const PLANE = "M12 1.6c1 0 1.7 1.3 1.7 3.1v3.9l8.1 5.2v2.5l-8.1-2.5-.45 4.3 2.65 2v1.9L12 21l-3.9 1v-1.9l2.65-2-.45-4.3-8.1 2.5v-2.5l8.1-5.2V4.7c0-1.8.7-3.1 1.7-3.1z";
const TICK = "m9.7 18.7-6.2-6.2 2-2 4.2 4.2 8.8-9 2 2z";
const SPEAKER = "M2 8.5h4.5L12 3.5v17L6.5 15.5H2z";

export const SHAPES = {
  book: { draw: ["M5.5 2.5H20v19H5.5a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2z"], cut: [["M7.7 2v20", 1.5], ["M11 7.7h6M11 11.2h4", 1.9]] },
  forces: { draw: ["M12 1l4 5.2h-2.7v3h-2.6v-3H8zM12 23l-4-5.2h2.7v-3h2.6v3H16zM1 12l5.2-4v2.7h3v2.6h-3V16zM23 12l-5.2 4v-2.7h-3v-2.6h3V8z"] },
  route: { draw: [["m8.3 15.3 1.9-1.9m2-2 1.9-1.9", 2.3], "M6 13.7 11 22H1z", ["M18 4.2 21.2 9.7h-6.4z", 2.2]] },
  headset: { draw: [["M4.2 14v-2.7a7.8 7.8 0 0 1 15.6 0V14", 2.3], "M2 12h4.9v7.3H4a2 2 0 0 1-2-2zM17.1 12H22v5.3a2 2 0 0 1-2 2h-2.9z", ["M19.8 18.5v1a2 2 0 0 1-2 2H13", 2], "M10 19.9h4v3h-4z"] },
  plane: { draw: [PLANE] },
  fuel: { draw: ["M3 2.5h11.5v19H3z", ["M14.5 11h2a1.7 1.7 0 0 1 1.7 1.7v4.1a1.7 1.7 0 0 0 3.3 0V8.5l-3.5-3.5", 2]], cut: ["M5.5 5H12v5H5.5z"] },
  // the last seconds before touchdown: down, then the nose comes up
  flare: { draw: ["M2 20.3h20v2.2H2z", ["M2.8 3.2C5 11.5 8.6 15.6 14.6 15.9", 2.5], "M14.2 11.2 22.4 14.3 14.6 19z"] },
  arrow: { draw: ["M12.6 4 20.8 12l-8.2 8-1.8-1.8 4.75-4.9H3.2v-2.6h12.35L10.8 5.8z"] },
  swap: { draw: ["M6.5 2.5v3.7h15v2.6h-15v3.7L1.5 7.5zM17.5 11.5v3.7h-15v2.6h15v3.7l5-5z"] },
  tick: { draw: [TICK] },
  close: { draw: ["m5.9 4.2 6.1 6.1 6.1-6.1 1.7 1.7-6.1 6.1 6.1 6.1-1.7 1.7-6.1-6.1-6.1 6.1-1.7-1.7 6.1-6.1-6.1-6.1z"] },
  done: { draw: [dot(12, 12, 10.3)], cut: [["m7.2 12.3 3.3 3.3 6.3-6.7", 2.4]] },
  info: { draw: [dot(12, 12, 10.3)], cut: [dot(12, 7.3, 1.5), "M10.7 10.5h2.6v7.5h-2.6z"] },
  warning: { draw: ["M12 1.8 23 21.5H1z"], cut: ["M10.7 8.5h2.6v6.5h-2.6z", dot(12, 17.8, 1.5)] },
  lock: { draw: ["M4.5 10.5h15V21h-15z", ["M8 11V7.5a4 4 0 0 1 8 0V11", 2.3]], cut: [["M12 14v3.5", 2]] },
  again: { draw: [["M6.2 7.2A7.8 7.8 0 1 1 4.3 13", 2.5], "M3.2 2.8v8h8z"] },
  bulb: { draw: ["M12 1.5a7.2 7.2 0 0 1 4 13.2V17H8v-2.3a7.2 7.2 0 0 1 4-13.2zM8.5 18.5h7v1.9h-7zM10 21.5h4V23h-4z"] },
  play: { draw: ["M5 2.5 21 12 5 21.5z"] },
  stop: { draw: ["M4 4h16v16H4z"] },
  mic: { draw: ["M12 1.5a3.7 3.7 0 0 1 3.7 3.7v6a3.7 3.7 0 0 1-7.4 0v-6A3.7 3.7 0 0 1 12 1.5z", ["M5 10.5v.7a7 7 0 0 0 14 0v-.7M12 18v3.5M7.5 21.7h9", 2.2]] },
  sound: { draw: [SPEAKER, ["M15 8.3a5.2 5.2 0 0 1 0 7.4M17.9 5.3a9.4 9.4 0 0 1 0 13.4", 2.2]] },
  mute: { draw: [SPEAKER, ["m15.5 9 6 6m0-6-6 6", 2.3]] },
};
