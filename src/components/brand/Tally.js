import Image from "next/image";
import { PICTURES, TAXI } from "@/lib/tally/pictures";
import { TALLY_STAGES } from "@/lib/tally/stage";

/** "a trainer", "an airliner" */
export function withArticle(name) {
  const lower = name.toLowerCase();
  return `${/^[aeiou]/.test(lower) ? "an" : "a"} ${lower}`;
}

const idOf = (stage) => (TALLY_STAGES[stage] ?? TALLY_STAGES[0]).id;

/**
 * Pip, PilotPip's mascot (called Tally in the code), at a given stage (0–7). Every picture is twice as wide as it is
 * tall, and Pip fills more of it from stage to stage. Pass `title` when the picture carries meaning; otherwise it is
 * decorative and hidden from assistive technology. A locked stage is a flat silhouette in the current text color.
 */
export function Tally({ stage = 0, title, className = "h-auto w-40", silhouette = false }) {
  const src = `${PICTURES}/${idOf(stage)}.webp`;
  if (silhouette) {
    const mask = `url(${src})`;
    return (
      <span
        role={title ? "img" : undefined}
        aria-label={title}
        aria-hidden={title ? undefined : true}
        className={`block aspect-[2/1] bg-current mask-contain mask-center mask-no-repeat ${className}`}
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      />
    );
  }
  // The files are already small and in one size, so they skip the image optimizer.
  return <Image unoptimized src={src} alt={title ?? ""} width={800} height={400} draggable={false} className={className} />;
}

// One blade of a propeller with a radius of 1, pointing up.
const BLADE = "M-.06 -.2C-.15 -.45 -.12 -.88 -.03 -.99Q0 -1.01 .03 -.99C.09 -.8 .1 -.45 .06 -.2Z";

const turn = ([, command, numbers], angle) => {
  const n = numbers.match(/-?[\d.]+/g).map(Number);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  let points = "";
  for (let i = 0; i < n.length; i += 2) points += ` ${(n[i] * cos - n[i + 1] * sin).toFixed(3)} ${(n[i] * sin + n[i + 1] * cos).toFixed(3)}`;
  return command + points;
};
const propeller = (blades) =>
  Array.from({ length: blades }, (_, i) => `${[...BLADE.matchAll(/([MCQ])([^A-Z]+)/g)].map((step) => turn(step, 0.5 + (i * 2 * Math.PI) / blades)).join("")}Z`).join("");
const PROPELLERS = Object.fromEntries([2, 3, 6].map((blades) => [blades, propeller(blades)]));

/**
 * Pip inside another drawing, standing on (x, y). `turning` is the class that spins the propellers; the jets have none.
 * `picture` replaces the picture's address, for a copy that is built in.
 */
export function PipOn({ stage = 2, x = 0, y = 0, scale = 1, turning, picture }) {
  const id = idOf(stage);
  const { ground, propellers } = TAXI[id];
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) translate(-120 -${ground})`}>
      <image href={picture ?? `${PICTURES}/${id}-taxi.webp`} width="240" height="120" />
      {propellers.map(({ matrix, blades }) => (
        <g key={matrix} transform={`matrix(${matrix})`}>
          <path d={PROPELLERS[blades]} fill="#8d8c87" className={turning} style={{ transformOrigin: "0 0" }} />
        </g>
      ))}
    </g>
  );
}
