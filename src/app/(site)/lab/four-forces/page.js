import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FourForcesExplorer } from "@/components/lab/FourForcesExplorer";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Four forces of flight explorer",
  description:
    "An interactive diagram of lift, weight, thrust and drag. Change power and angle of attack and see how the forces affect speed and flight path in a simplified model.",
  path: "/lab/four-forces",
});

export default function FourForcesLabPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky-ink">Interactive lab</p>
      <h1 className="mt-2 max-w-3xl text-4xl font-semibold leading-tight text-navy sm:text-5xl">Four forces of flight explorer</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Every airplane in flight is acted on by lift, weight, thrust and drag. Select a force to see which way it acts, then change the power and the angle of attack to see what
        happens when the forces are no longer balanced. Start at the reset setting, where the airplane holds steady, level flight.
      </p>
      <div className="mt-10">
        <FourForcesExplorer />
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-navy">What this model leaves out</h2>
          <ul className="mt-3 grid list-disc gap-2 pl-5 text-ink-soft">
            <li>It shows the direction of each change, not real numbers. Arrow lengths are illustrative.</li>
            <li>Real airplanes trade speed and altitude continuously and settle at new steady speeds; this model only shows the immediate tendency.</li>
            <li>Thrust is drawn along the flight path. In reality it acts along the propeller axis.</li>
            <li>The critical angle of attack here is a fixed example. Real values depend on the wing design.</li>
          </ul>
        </section>
        <section className="rounded-card border border-line bg-navy p-6 text-cloud">
          <h2 className="text-xl font-semibold">Learn it properly</h2>
          <p className="mt-2 text-cloud/75">
            The Four Forces of Flight lesson explains each force step by step, and Lift and Drag goes deeper into stalls and the drag curve.
          </p>
          <Link href="/curriculum/flight-fundamentals/four-forces-of-flight" className="mt-4 inline-flex items-center gap-1.5 font-display font-semibold text-sky hover:underline">
            Read the lesson overview <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </section>
      </div>
      <p className="mt-8 text-sm text-ink-muted">This simplified conceptual model is for learning only. It is not a flight simulator or an aerodynamic model.</p>
    </div>
  );
}
