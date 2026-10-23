import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RoutePlanner } from "@/components/lab/RoutePlanner";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Route planner: course, heading, wind and fuel",
  description:
    "Plan a practice flight in a fictional training area. See distance, true and magnetic course, wind correction angle, groundspeed, time en route and fuel with a VFR reserve.",
  path: "/lab/route-planner",
});

export default function RoutePlannerLabPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky-ink">Interactive lab</p>
      <h1 className="mt-2 max-w-3xl text-4xl font-semibold leading-tight text-navy sm:text-5xl">Route planner</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Pick a departure and a destination in the fictional Contrail training area, then choose an example wind. The planner draws the route and works through the same steps
        a pilot uses on a navigation log: course, variation, wind correction, groundspeed, time and fuel.
      </p>
      <div className="mt-10">
        <RoutePlanner />
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-navy">Try this</h2>
          <ol className="mt-3 grid list-decimal gap-2 pl-5 text-ink-soft">
            <li>Plan Alder Field to Eagle Lake with calm wind and note the heading and time.</li>
            <li>Switch to the 360° at 20 kt wind. Which way does the heading change, and why?</li>
            <li>Fly the same leg in the other direction. Does the wind help or hurt now?</li>
          </ol>
        </section>
        <section className="rounded-card border border-line bg-navy p-6 text-cloud">
          <h2 className="text-xl font-semibold">Learn the steps</h2>
          <p className="mt-2 text-cloud/75">The Navigation and Flight Planning course covers each calculation, from latitude and longitude to fuel reserves.</p>
          <Link href="/curriculum/navigation" className="mt-4 inline-flex items-center gap-1.5 font-display font-semibold text-sky hover:underline">
            See the navigation course <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </section>
      </div>
      <p className="mt-8 text-sm text-ink-muted">
        All places, distances and winds here are fictional examples for learning. They are not live weather, real airports or a navigation source.
      </p>
    </div>
  );
}
