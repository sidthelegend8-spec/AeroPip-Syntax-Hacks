import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FourForcesExplorer } from "./FourForcesExplorer";
import { RoutePlanner } from "./RoutePlanner";

// Lab page bodies, shared by the public /lab pages and the in-app Tools section.
// `inApp` points follow-up links at the lesson player instead of the public overview pages.

function LabHeader({ title, children }) {
  return (
    <>
      <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky-ink">Interactive lab</p>
      <h1 className="mt-2 max-w-3xl text-4xl font-semibold leading-tight text-navy sm:text-5xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">{children}</p>
    </>
  );
}

function NextStep({ title, text, href, cta }) {
  return (
    <section className="rounded-card border border-line bg-navy p-6 text-cloud">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-cloud/75">{text}</p>
      <Link href={href} className="mt-4 inline-flex items-center gap-1.5 font-display font-semibold text-sky hover:underline">
        {cta} <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </Link>
    </section>
  );
}

export function FourForcesLabContent({ inApp = false }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <LabHeader title="Four forces of flight explorer">
        Every airplane in flight is acted on by lift, weight, thrust and drag. Select a force to see which way it acts, then change the power and the angle of attack to see
        what happens when the forces are no longer balanced. Start at the reset setting, where the airplane holds steady, level flight.
      </LabHeader>
      <div className="mt-8">
        <FourForcesExplorer />
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-navy">What this model leaves out</h2>
          <ul className="mt-3 grid list-disc gap-2 pl-5 text-ink-soft">
            <li>It shows the direction of each change, not real numbers. Arrow lengths are illustrative.</li>
            <li>Real airplanes trade speed and altitude continuously and settle at new steady speeds; this model only shows the immediate tendency.</li>
            <li>Thrust is drawn along the flight path. In reality it acts along the propeller axis.</li>
            <li>The critical angle of attack here is a fixed example. Real values depend on the wing design.</li>
          </ul>
        </section>
        <NextStep
          title="Learn it properly"
          text="The Four Forces of Flight lesson explains each force step by step, and Lift and Drag goes deeper into stalls and the drag curve."
          href={inApp ? "/learn/flight-fundamentals/four-forces-of-flight" : "/curriculum/flight-fundamentals/four-forces-of-flight"}
          cta={inApp ? "Open the lesson" : "Read the lesson overview"}
        />
      </div>
      <p className="mt-8 text-sm text-ink-muted">This simplified conceptual model is for learning only. It is not a flight simulator or an aerodynamic model.</p>
    </div>
  );
}

export function RoutePlannerLabContent({ inApp = false }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <LabHeader title="Route planner">
        Pick a departure and a destination in the fictional Contrail training area, then choose an example wind. The planner draws the route and works through the same steps a
        pilot uses on a navigation log: course, variation, wind correction, groundspeed, time and fuel.
      </LabHeader>
      <div className="mt-8">
        <RoutePlanner />
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-navy">Try this</h2>
          <ol className="mt-3 grid list-decimal gap-2 pl-5 text-ink-soft">
            <li>Plan Alder Field to Eagle Lake with calm wind and note the heading and time.</li>
            <li>Switch to the 360° at 20 kt wind. Which way does the heading change, and why?</li>
            <li>Fly the same leg in the other direction. Does the wind help or hurt now?</li>
          </ol>
        </section>
        <NextStep
          title="Learn the steps"
          text="The Navigation and Flight Planning course covers each calculation, from latitude and longitude to fuel reserves."
          href={inApp ? "/lessons#navigation" : "/curriculum/navigation"}
          cta="See the navigation course"
        />
      </div>
      <p className="mt-8 text-sm text-ink-muted">
        All places, distances and winds here are fictional examples for learning. They are not live weather, real airports or a navigation source.
      </p>
    </div>
  );
}
