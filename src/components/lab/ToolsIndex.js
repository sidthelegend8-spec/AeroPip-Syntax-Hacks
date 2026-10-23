import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Diagram } from "@/components/diagrams";

const TOOLS = [
  {
    href: "/tools/four-forces",
    title: "Four forces lab",
    text: "Select lift, weight, thrust or drag, change power and angle of attack, and see how the airplane responds.",
    visual: { name: "four-forces", props: { state: "level" }, alt: "Airplane with lift, weight, thrust and drag arrows." },
  },
  {
    href: "/tools/route-planner",
    title: "Route planner",
    text: "Plan a leg in the fictional training area: course, variation, wind correction, groundspeed, time and fuel.",
    visual: { name: "route-map", props: { from: "ALD", to: "CDV" }, alt: "Map of the fictional training area with a planned route." },
  },
];

export function ToolsIndex() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Tools</p>
      <h1 className="mt-1 text-3xl font-semibold text-navy sm:text-[2.1rem]">Interactive labs</h1>
      <p className="mt-1 max-w-2xl text-ink-soft">Open these any time to explore an idea on your own. They are simplified models for learning, not flight tools.</p>
      <ul className="mt-8 grid gap-6 md:grid-cols-2">
        {TOOLS.map((t) => (
          <li key={t.href}>
            <Link href={t.href} className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-card transition-shadow hover:shadow-lift">
              <div className="border-b border-line bg-cloud p-3">
                <Diagram name={t.visual.name} props={t.visual.props} alt={t.visual.alt} />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-xl font-semibold text-navy">{t.title}</h2>
                <p className="mt-1 text-ink-soft">{t.text}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 font-display font-semibold text-sky-ink group-hover:underline">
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
