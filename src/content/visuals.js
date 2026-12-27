/** The parts of each drawing that a "tap the picture" question can ask for. The labels name what is seen, not the answer. */
export const VISUALS = {
  "cg-envelope": {
    targets: [
      { id: "aft-limit", label: "the straight line on the right side" },
      { id: "envelope", label: "the shaded area" },
      { id: "forward-limit", label: "the sloping line on the left side" },
      { id: "max-weight", label: "the line across the top" },
    ],
  },
  "takeoff-table": {
    targets: [
      { id: "temperature", label: "the headings across the top, in degrees" },
      { id: "over-50-ft", label: "the bottom number in a cell" },
      { id: "pressure-altitude", label: "the heights down the left side" },
      { id: "ground-roll", label: "the top number in a cell" },
      { id: "notes", label: "the small print under the table" },
    ],
  },
  "wind-components": {
    targets: [
      { id: "crosswind", label: "the dashed arrow across" },
      { id: "wind", label: "the slanted arrow" },
      { id: "headwind", label: "the arrow along the runway's direction" },
      { id: "runway", label: "the runway" },
    ],
  },
};
