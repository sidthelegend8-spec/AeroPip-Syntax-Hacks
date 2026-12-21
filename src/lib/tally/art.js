// Pip, PilotPip's mascot (called Tally in the code): side-view drawings of its eight stages, as plain data.
// Each stage is drawn in a 240 x 120 box, facing right. Shapes carry a style key (see TALLY_STYLE),
// so the website and the video render the same art their own way. Shapes marked `trail` are the
// stage's own vapour or dotted path, and `ground` marks a parked shadow; renderers may skip either.

const eye = (cx, cy, r = 5) => [
  { el: "circle", cls: "e", cx, cy, r },
  { el: "circle", cls: "w", cx: +(cx + r * 0.35).toFixed(2), cy: +(cy - r * 0.35).toFixed(2), r: +(r * 0.38).toFixed(2) },
];

const windows = (from, to, step, cy, r) => {
  const out = [];
  for (let cx = from; cx <= to; cx += step) out.push({ el: "circle", cls: "g", cx, cy, r });
  return out;
};

export const TALLY_STYLE = {
  b: { fill: "#F4F7FA", stroke: "#0B1F33", strokeWidth: 2.5, strokeLinejoin: "round" }, // body
  d: { fill: "#C9D8E6", stroke: "#0B1F33", strokeWidth: 2.5, strokeLinejoin: "round" }, // wings, engines
  g: { fill: "#46B8FF", stroke: "#0B1F33", strokeWidth: 1.6 }, // glass
  s: { fill: "none", stroke: "#46B8FF", strokeWidth: 3.5, strokeLinecap: "round" }, // cheatline
  a: { fill: "#FFB547", stroke: "#0B1F33", strokeWidth: 2.5, strokeLinejoin: "round" }, // amber tail tip
  e: { fill: "#0B1F33" }, // eye
  n: { fill: "#0B1F33" }, // engine intake
  w: { fill: "#FFFFFF" }, // eye glint
  p: { fill: "#9FB3C8", opacity: 0.55 }, // propeller blur
  k: { fill: "#0B1F33", stroke: "#C9D8E6", strokeWidth: 1.5 }, // wheels
  l: { fill: "none", stroke: "#C9D8E6", strokeWidth: 3, strokeLinecap: "round" }, // gear legs
  st: { fill: "none", stroke: "#0B1F33", strokeWidth: 2.5, strokeLinecap: "round" }, // wing strut
  fold: { fill: "none", stroke: "#46B8FF", strokeWidth: 2 }, // paper fold
  sh: { fill: "#000000", opacity: 0.25 }, // ground shadow
  dot: { fill: "none", stroke: "#9FB3C8", strokeWidth: 3, strokeLinecap: "round", strokeDasharray: "1 8" }, // dotted path
  t: { fill: "none", stroke: "#F4F7FA", strokeLinecap: "round", opacity: 0.85 }, // contrail
};

// `anchor` is where a flight path attaches: the tail, or the engines once Tally is a jet.
export const TALLY_ART = {
  paper: {
    anchor: [58, 52],
    shapes: [
      { el: "path", cls: "dot", d: "M58 52 Q30 56 2 50", trail: true },
      { el: "path", cls: "d", d: "M208 62 L52 44 L104 64 Z" },
      { el: "path", cls: "b", d: "M208 62 L104 64 L70 92 Z" },
      { el: "path", cls: "b", d: "M208 62 L34 32 L104 64 Z" },
      { el: "path", cls: "fold", d: "M206 61 L70 40" },
      ...eye(150, 69, 4.5),
    ],
  },
  trainer: {
    anchor: [42, 71],
    shapes: [
      { el: "ellipse", cls: "sh", cx: 120, cy: 112, rx: 70, ry: 4, ground: true },
      { el: "ellipse", cls: "d", cx: 56, cy: 68, rx: 20, ry: 3.5 },
      { el: "path", cls: "b", d: "M46 70 L32 36 L50 36 L70 64 Z" },
      { el: "path", cls: "a", d: "M32 36 L50 36 L54.3 42 L34.5 42 Z" },
      { el: "path", cls: "l", d: "M138 88 L140 97 M184 87 L184 96" },
      { el: "circle", cls: "k", cx: 140, cy: 102, r: 6 },
      { el: "circle", cls: "k", cx: 184, cy: 101, r: 5 },
      { el: "path", cls: "b", d: "M192 66 L192 82 Q192 87 186 87 L124 89 Q100 89 48 74 L40 68 Q80 63 114 52 L150 50 Q160 52 172 64 Z" },
      { el: "path", cls: "s", d: "M188 81 L126 84 Q102 84 56 73" },
      { el: "path", cls: "g", d: "M118 56 L136 55 L136 65 L118 66 Z" },
      { el: "path", cls: "g", d: "M140 55 L150 55 L159 64 L140 65 Z" },
      { el: "path", cls: "d", d: "M100 48 Q128 40 164 46 L164 50 L100 51 Z" },
      { el: "path", cls: "st", d: "M124 51 L146 85" },
      { el: "path", cls: "b", d: "M192 68 Q202 75 192 82 Z" },
      { el: "ellipse", cls: "p", cx: 199, cy: 75, rx: 2.5, ry: 18 },
      ...eye(176, 75),
    ],
  },
  sport: {
    anchor: [40, 72],
    shapes: [
      { el: "ellipse", cls: "sh", cx: 122, cy: 112, rx: 66, ry: 4, ground: true },
      { el: "ellipse", cls: "d", cx: 54, cy: 70, rx: 20, ry: 3.5 },
      { el: "path", cls: "b", d: "M44 72 L30 38 L48 38 L68 66 Z" },
      { el: "path", cls: "a", d: "M30 38 L48 38 L52.3 44 L32.5 44 Z" },
      { el: "path", cls: "l", d: "M140 88 L140 94 M184 86 L184 93" },
      { el: "ellipse", cls: "b", cx: 140, cy: 99, rx: 10, ry: 6 },
      { el: "ellipse", cls: "b", cx: 184, cy: 97, rx: 7, ry: 5 },
      { el: "path", cls: "b", d: "M190 64 Q198 70 196 78 Q194 85 186 86 L124 88 Q92 88 46 76 L38 68 Q84 67 112 62 Q150 56 190 64 Z" },
      { el: "path", cls: "g", d: "M114 62 Q126 46 150 48 Q168 51 180 62 Q150 60 114 62 Z" },
      { el: "path", cls: "s", d: "M188 80 L126 83 Q100 83 54 72" },
      { el: "path", cls: "d", d: "M100 86 Q134 80 170 85 L170 89 Q134 94 100 90 Z" },
      { el: "path", cls: "b", d: "M196 66 Q212 75 196 84 Q192 75 196 66 Z" },
      { el: "ellipse", cls: "p", cx: 204, cy: 75, rx: 2.5, ry: 19 },
      ...eye(181, 74),
    ],
  },
  twin: {
    anchor: [40, 74],
    shapes: [
      { el: "path", cls: "dot", d: "M40 74 Q22 77 2 72", trail: true },
      { el: "ellipse", cls: "d", cx: 54, cy: 74, rx: 22, ry: 3.5 },
      { el: "path", cls: "b", d: "M44 76 L28 34 L48 34 L72 70 Z" },
      { el: "path", cls: "a", d: "M28 34 L48 34 L52.7 41 L30.7 41 Z" },
      { el: "path", cls: "b", d: "M206 72 Q208 80 200 84 L124 88 Q88 88 44 78 L36 70 Q84 66 120 60 L160 58 Q186 60 206 72 Z" },
      { el: "path", cls: "g", d: "M162 60 Q178 62 190 70 L166 70 Z" },
      ...[122, 136, 150].map((x) => ({ el: "rect", cls: "g", x, y: 64, width: 9, height: 7, rx: 2 })),
      { el: "path", cls: "s", d: "M198 81 L126 84 Q96 84 52 75" },
      { el: "path", cls: "d", d: "M96 84 Q130 78 166 84 L166 88 Q130 93 96 88 Z" },
      { el: "path", cls: "d", d: "M140 78 L174 78 Q182 82.5 174 87 L140 87 Z" },
      { el: "ellipse", cls: "p", cx: 181, cy: 82.5, rx: 2.5, ry: 14 },
      ...eye(197, 75, 4.5),
    ],
  },
  turboprop: {
    anchor: [24, 66],
    shapes: [
      { el: "path", cls: "dot", d: "M24 66 Q12 68 0 64", trail: true },
      { el: "path", cls: "b", d: "M30 62 L20 24 L40 24 L60 60 Z" },
      { el: "path", cls: "a", d: "M20 24 L40 24 L43.9 31 L21.8 31 Z" },
      { el: "ellipse", cls: "d", cx: 30, cy: 23, rx: 18, ry: 3.5 },
      { el: "path", cls: "b", d: "M214 74 Q214 84 202 86 L72 88 Q44 86 26 70 L22 62 Q40 60 72 60 L190 60 Q207 62 214 74 Z" },
      { el: "path", cls: "g", d: "M190 62 Q203 64 209 71 L194 71 Z" },
      ...windows(84, 176, 13, 68, 3.2),
      { el: "path", cls: "s", d: "M206 82 L74 85 Q50 84 32 73" },
      { el: "path", cls: "d", d: "M98 57 Q132 49 170 55 L170 59 L98 60 Z" },
      { el: "path", cls: "d", d: "M146 56 L180 56 Q186 60 180 64 L148 64 Z" },
      { el: "ellipse", cls: "p", cx: 186, cy: 60, rx: 2.5, ry: 15 },
      ...eye(203, 77, 4.5),
    ],
  },
  regional: {
    anchor: [48, 56.5],
    shapes: [
      { el: "path", cls: "t", strokeWidth: 4, d: "M48 55.5 L0 53", trail: true },
      { el: "path", cls: "t", strokeWidth: 2.5, d: "M48 57.5 L0 60", trail: true },
      { el: "path", cls: "b", d: "M32 63 L16 22 L36 22 L60 61 Z" },
      { el: "path", cls: "a", d: "M16 22 L36 22 L40.3 29 L18.7 29 Z" },
      { el: "ellipse", cls: "d", cx: 26, cy: 22, rx: 16, ry: 3.2 },
      { el: "path", cls: "b", d: "M216 74 Q216 82 204 84 L62 86 Q38 84 24 70 L20 63 Q40 61 66 61 L192 61 Q208 63 216 74 Z" },
      { el: "path", cls: "d", d: "M50 51 L84 51 Q90 55.5 84 60 L50 60 Q46 55.5 50 51 Z" },
      { el: "path", cls: "g", d: "M192 63 Q205 65 210 71 L196 71 Z" },
      ...windows(92, 180, 11, 68, 2.8),
      { el: "path", cls: "s", d: "M208 80 L66 83 Q44 82 30 71" },
      { el: "path", cls: "d", d: "M100 82 Q138 76 176 81 L176 85 Q138 90 100 86 Z" },
      ...eye(204, 75, 4.5),
    ],
  },
  airliner: {
    anchor: [138, 95],
    shapes: [
      { el: "path", cls: "t", strokeWidth: 5, d: "M138 93 L0 88", trail: true },
      { el: "path", cls: "t", strokeWidth: 3, d: "M138 97 L0 98", trail: true },
      { el: "path", cls: "b", d: "M26 66 L10 20 L30 20 L56 62 Z" },
      { el: "path", cls: "a", d: "M10 20 L30 20 L34.3 27 L12.4 27 Z" },
      { el: "path", cls: "b", d: "M222 76 Q222 86 208 88 L58 90 Q32 88 18 72 L14 64 Q34 62 60 62 L196 62 Q214 64 222 76 Z" },
      { el: "ellipse", cls: "d", cx: 34, cy: 71, rx: 20, ry: 3.5 },
      { el: "path", cls: "g", d: "M198 64 Q212 66 217 73 L202 73 Z" },
      ...windows(70, 190, 10, 70, 2.6),
      { el: "path", cls: "s", d: "M214 83 L62 86 Q36 85 22 73" },
      { el: "path", cls: "d", d: "M90 86 Q134 78 180 84 L180 88 Q134 95 90 90 Z" },
      { el: "path", cls: "d", d: "M150 88 L160 83 L172 83 L168 88 Z" },
      { el: "path", cls: "d", d: "M140 88 L178 88 Q184 94 178 100 L140 100 Q136 94 140 88 Z" },
      { el: "ellipse", cls: "n", cx: 179, cy: 94, rx: 2.5, ry: 5.5 },
      ...eye(210, 78, 4.5),
    ],
  },
  super: {
    anchor: [144, 103.5],
    shapes: [
      { el: "path", cls: "t", strokeWidth: 5, d: "M144 102 L0 96", trail: true },
      { el: "path", cls: "t", strokeWidth: 4, d: "M106 101 L0 99", trail: true },
      { el: "path", cls: "t", strokeWidth: 3, d: "M144 105 L0 108", trail: true },
      { el: "path", cls: "t", strokeWidth: 2.5, d: "M106 104 L0 111", trail: true },
      { el: "path", cls: "b", d: "M24 66 L6 10 L30 10 L60 58 Z" },
      { el: "path", cls: "a", d: "M6 10 L30 10 L35 18 L8.6 18 Z" },
      { el: "path", cls: "b", d: "M224 80 Q224 93 210 95 L52 95 Q28 93 14 76 L10 64 Q24 50 58 46 L188 46 Q218 50 224 80 Z" },
      { el: "ellipse", cls: "d", cx: 32, cy: 74, rx: 22, ry: 4 },
      ...windows(72, 182, 10, 58, 2.5),
      ...windows(62, 192, 10, 76, 2.5),
      { el: "path", cls: "g", d: "M202 62 Q215 66 220 72 L205 72 Z" },
      { el: "path", cls: "s", d: "M218 87 L58 90 Q32 89 18 76" },
      { el: "path", cls: "d", d: "M80 92 Q130 82 186 90 L186 94 Q130 102 80 97 Z" },
      { el: "path", cls: "d", opacity: 0.9, d: "M108 96 L138 96 Q143 101 138 106 L108 106 Q104 101 108 96 Z" },
      { el: "path", cls: "d", d: "M146 96 L182 96 Q188 102 182 108 L146 108 Q142 102 146 96 Z" },
      { el: "ellipse", cls: "n", cx: 183, cy: 102, rx: 2.5, ry: 5.5 },
      { el: "ellipse", cls: "n", cx: 139, cy: 101, rx: 2, ry: 4.5 },
      ...eye(212, 80),
    ],
  },
};

// Stage order, lowest to highest.
export const TALLY_ORDER = ["paper", "trainer", "sport", "twin", "turboprop", "regional", "airliner", "super"];
