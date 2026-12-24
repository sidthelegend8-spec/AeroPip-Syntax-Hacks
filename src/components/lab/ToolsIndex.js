import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { Diagram } from "@/components/diagrams";
import { EXAMPLE_REPORTS, decodeMetar } from "@/lib/weather/metar";
import { loadSheet } from "@/lib/performance/example-airplane";

// Card picture for the Load and Balance Lab: the lab's starting load (DEFAULT_LOAD in LoadAndBalanceLab.js,
// copied here because that file is a client module) on the CG envelope.
const LOADED = loadSheet({ front: 320, rear: 120, baggage: 30, fuelGal: 30 });

const TOOLS = [
  {
    slug: "four-forces",
    title: "Four forces lab",
    text: "Select lift, weight, thrust or drag, change power and angle of attack, and see how the airplane responds.",
    visual: { name: "four-forces", props: { state: "level" }, alt: "Airplane with lift, weight, thrust and drag arrows." },
  },
  {
    slug: "route-planner",
    title: "Route planner",
    text: "Plan a leg in the fictional training area: course, variation, wind correction, groundspeed, time and fuel.",
    visual: { name: "route-map", props: { from: "ALD", to: "CDV" }, alt: "Map of the fictional training area with a planned route." },
  },
  {
    slug: "airspace-explorer",
    title: "Airspace explorer",
    text: "Move an airplane through Class A, B, C, D, E and G airspace and see the entry requirements and VFR weather minimums at each spot.",
    visual: {
      name: "airspace-profile",
      props: { aircraft: { x: 0.3, altitudeFt: 3500 } },
      alt: "Side view of airspace classes A, B, C, D, E and G with an airplane in Class E.",
    },
  },
  {
    slug: "metar-decoder",
    title: "METAR decoder",
    text: "Tap each group of an example airport weather report to see what it means, and how the ceiling and visibility set the flight category.",
    preview: <MetarPreview />,
  },
  {
    slug: "load-and-balance-lab",
    title: "Load and balance lab",
    text: "Load people, bags and fuel into an example airplane, see the CG on the envelope, and work out density altitude.",
    visual: {
      name: "cg-envelope",
      props: { points: [{ label: "Loaded", cgIn: LOADED.cgIn, weightLb: LOADED.totalWeightLb }] },
      alt: "CG envelope of the example airplane with one loaded point inside the limits.",
    },
  },
  {
    slug: "radio-practice",
    title: "Radio practice",
    text: "Build a call to ground or tower, send it, and hear what comes back. Six short missions, from the first call to going around.",
    preview: <RadioPreview />,
  },
];

// Card picture for the METAR decoder: the thunderstorm example split into groups, with one picked.
function MetarPreview() {
  const groups = decodeMetar(EXAMPLE_REPORTS[5].raw).groups.filter((g) => g.kind !== "remarks" && g.kind !== "remark");
  const picked = groups.find((g) => g.kind === "visibility");
  return (
    <div role="img" aria-label="An example METAR weather report split into groups, with the visibility group explained." className="grid h-full content-center gap-3 p-2 sm:p-4">
      <div aria-hidden="true" className="flex flex-wrap gap-1.5">
        {groups.map((g) => (
          <span key={g.text} className={`whitespace-nowrap rounded-md px-2 py-1 font-mono text-xs font-bold sm:text-sm ${g === picked ? "bg-sign text-on-sign" : "text-ink ring-1 ring-inset ring-hair"}`}>
            {g.text}
          </span>
        ))}
      </div>
      <p aria-hidden="true" className="text-sm text-soft">
        {picked.meaning.split(". ")[0]}.
      </p>
    </div>
  );
}

// Card picture for Radio practice: a hold short instruction and the readback.
function RadioPreview() {
  return (
    <div role="img" aria-label="Ground control says hold short of Runway one three, and the pilot reads it back." className="grid h-full content-center gap-3 p-2 text-sm font-semibold sm:p-4 sm:text-base">
      <p aria-hidden="true" className="mr-8 justify-self-start rounded-control bg-key px-3 py-2 text-ink">
        Hold short of Runway one three.
      </p>
      <p aria-hidden="true" className="ml-8 justify-self-end rounded-control bg-sign px-3 py-2 text-on-sign">
        Hold short of Runway one three, Skyhawk Four Two Bravo.
      </p>
    </div>
  );
}

/** All the labs as cards. `base` is "/tools" inside the app and "/lab" on the public site. */
export function ToolsIndex({ base = "/tools", eyebrow = "Tools" }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      <p className="font-display text-sm font-medium text-muted">{eyebrow}</p>
      <h1 className="mt-1 text-3xl font-semibold text-ink sm:text-[2.1rem]">Interactive labs</h1>
      <p className="mt-1 max-w-2xl text-soft">Open these any time to explore an idea on your own. They are simplified models for learning, not flight tools.</p>
      <ul className="mt-8 grid gap-6 md:grid-cols-2">
        {TOOLS.map((t) => (
          <li key={t.slug}>
            <Link href={`${base}/${t.slug}`} className="group flex h-full flex-col overflow-hidden rounded-card bg-card shadow-card transition-shadow hover:shadow-lift">
              <div className="aspect-[16/11] shrink-0 overflow-hidden border-b border-hair bg-well p-3 [&_svg]:h-full">
                {t.visual ? <Diagram name={t.visual.name} props={t.visual.props} alt={t.visual.alt} /> : t.preview}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-xl font-semibold text-ink">{t.title}</h2>
                <p className="mt-1 text-soft">{t.text}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 font-display font-semibold text-link group-hover:underline">
                  Open <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
