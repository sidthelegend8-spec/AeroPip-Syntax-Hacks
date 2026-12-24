import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EXAMPLE_NOTICE as EXAMPLE_AIRPLANE_NOTICE } from "@/lib/performance/example-airplane";
import { FeedbackCard } from "@/components/reports/ReportButtons";
import { AirspaceExplorer } from "./AirspaceExplorer";
import { FourForcesExplorer } from "./FourForcesExplorer";
import { LoadAndBalanceLab } from "./LoadAndBalanceLab";
import { MetarDecoder } from "./MetarDecoder";
import { RadioPractice } from "./RadioPractice";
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
      <FeedbackCard className="mt-6" title="Spot a problem, or have an idea?" text="Tell us and we'll make this lab better." />
      <p className="mt-8 text-sm text-ink-muted">This simplified conceptual model is for learning only. It is not a flight simulator or an aerodynamic model.</p>
    </div>
  );
}

export function RoutePlannerLabContent({ inApp = false }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <LabHeader title="Route planner">
        Pick a departure and a destination in the fictional PilotPip training area, then choose an example wind. The planner draws the route and works through the same steps a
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
      <FeedbackCard className="mt-6" title="Spot a problem, or have an idea?" text="Tell us and we'll make this lab better." />
      <p className="mt-8 text-sm text-ink-muted">
        All places, distances and winds here are fictional examples for learning. They are not live weather, real airports or a navigation source.
      </p>
    </div>
  );
}

export function AirspaceExplorerLabContent({ inApp = false }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <LabHeader title="Airspace explorer">
        Fly an airplane through a side view of an example area with a Class B, a Class C and a Class D airport and a small non-towered field. Move it across and up and down to
        see which airspace it is in, what a VFR pilot needs before entering, and the weather minimums that apply there by day and by night.
      </LabHeader>
      <div className="mt-8">
        <AirspaceExplorer />
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-navy">Try this</h2>
          <ol className="mt-3 grid list-decimal gap-2 pl-5 text-ink-soft">
            <li>Start over Birch Point at 1,500 ft MSL, then climb slowly. Where does Class G end, and why is it lower here than over the ridge?</li>
            <li>Fly under the Class C shelf at Granite City at 1,500 ft MSL. Which class are you in, and do you need to talk to ATC?</li>
            <li>In Class G below 1,200 ft AGL, switch between day and night. Which minimums change?</li>
          </ol>
        </section>
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-navy">What this model leaves out</h2>
          <ul className="mt-3 grid list-disc gap-2 pl-5 text-ink-soft">
            <li>Heights are stretched so the low layers are visible. Real Class B and C areas are individually shaped, and their shelves often reach 20 to 30 NM.</li>
            <li>The area is a single slice. Real airspace is three-dimensional, and its exact limits come from current charts and the Chart Supplement.</li>
            <li>
              Class E here starts at 1,200 ft AGL everywhere except the 700 ft transition area. In some places Class G reaches higher, up to 14,500 ft MSL, and Class E surface areas
              are not shown.
            </li>
            <li>Special use airspace, TFRs, part-time towers, speed limits and special VFR (14 CFR 91.157) are not modeled.</li>
            <li>
              Minimums are the 14 CFR 91.155(a) table for airplanes. The 91.155(b) night traffic-pattern exception, the 1,000 ft ceiling and 3 SM ground visibility rules for surface
              areas, and helicopter rules are not applied.
            </li>
            <li>Pilot certificates, endorsements and aircraft without an engine-driven electrical system (which have transponder and ADS-B exceptions) are simplified.</li>
          </ul>
        </section>
      </div>
      <div className="mt-6">
        <NextStep
          title="Learn the weather minimums"
          text="The VFR Weather Minimums lesson in the Airspace and Airports course explains each row of the table and how to remember it."
          href={inApp ? "/learn/airspace/vfr-weather-minimums" : "/curriculum/airspace/vfr-weather-minimums"}
          cta={inApp ? "Open the lesson" : "Read the lesson overview"}
        />
      </div>
      <FeedbackCard className="mt-6" title="Spot a problem, or have an idea?" text="Tell us and we'll make this lab better." />
      <p className="mt-8 text-sm text-ink-muted">
        This is a learning model of a fictional area, not a chart and not for flight. Before flying, check current charts, the Chart Supplement, NOTAMs and the regulations.
      </p>
    </div>
  );
}

export function MetarDecoderLabContent({ inApp = false }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <LabHeader title="METAR decoder">
        A METAR is the short coded weather report an airport sends out, usually every hour. Pick one of six example reports, from a clear day to a thunderstorm, then tap each
        group of letters and numbers to see what it means in plain words and how the ceiling and visibility set the flight category.
      </LabHeader>
      <div className="mt-8">
        <MetarDecoder />
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-navy">Try this</h2>
          <ol className="mt-3 grid list-decimal gap-2 pl-5 text-ink-soft">
            <li>In the Clear skies report, find the wind. Which way is it coming from, and how strong is it?</li>
            <li>In the Light snow report, what does the M in M04/M07 tell you?</li>
            <li>Compare Rain and mist with Morning fog. Which group is the ceiling in each, and why is one IFR and the other LIFR?</li>
            <li>The Thunderstorm report has a 700 ft ceiling, which on its own would be IFR. Why is it LIFR?</li>
          </ol>
        </section>
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-navy">What this decoder leaves out</h2>
          <ul className="mt-3 grid list-disc gap-2 pl-5 text-ink-soft">
            <li>It reads US-style reports: statute miles, feet and inches of mercury. Other countries use meters and hectopascals.</li>
            <li>Only a few remarks are explained (AO1, AO2, SLP and the exact temperature group). Real remarks can hold much more, such as when rain began or where lightning is.</li>
            <li>
              Flight categories are a quick summary for awareness. They are not the VFR weather minimums in 14 CFR 91.155, and they do not say whether a flight is legal or safe.
            </li>
            <li>A METAR shows one moment at one airport. A full briefing also covers forecasts (TAFs), AIRMETs, SIGMETs, pilot reports and NOTAMs.</li>
          </ul>
        </section>
      </div>
      <div className="mt-6">
        <NextStep
          title="Learn to read a METAR"
          text="The Reading a METAR lesson in the Weather course walks through a report one group at a time."
          href={inApp ? "/learn/weather/reading-a-metar" : "/curriculum/weather/reading-a-metar"}
          cta={inApp ? "Open the lesson" : "Read the lesson overview"}
        />
      </div>
      <FeedbackCard className="mt-6" title="Spot a problem, or have an idea?" text="Tell us and we'll make this lab better." />
      <p className="mt-8 text-sm text-ink-muted">
        All stations and reports here are fictional examples for learning, not live weather. For real flights, get an official weather briefing, for example from Flight Service at
        1-800-WX-BRIEF.
      </p>
    </div>
  );
}

export function LoadAndBalanceLabContent({ inApp = false }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <LabHeader title="Load and balance lab">
        Put people, bags and fuel into an example four-seat airplane and watch the load sheet add up the weights and moments. See where the center of gravity (CG) lands on
        the envelope, what happens as fuel burns, and how heat and height change the density altitude.
      </LabHeader>
      <div className="mt-8">
        <LoadAndBalanceLab />
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-navy">Try this</h2>
          <ol className="mt-3 grid list-decimal gap-2 pl-5 text-ink-soft">
            <li>Set the front seats to 440 lb, empty the back seats and the baggage, and fill the fuel to 50 gal. The airplane is under maximum weight, so why is it still outside the limits?</li>
            <li>Now try one 170 lb pilot, 400 lb in the back seats, 120 lb of baggage and 10 gal of fuel. Which limit is broken, and what would you move to fix it?</li>
            <li>Go back to the starting load and show the landing point. As the fuel burns, which way does the CG move? Hint: compare the fuel arm with the CG.</li>
            <li>Keep the field at 5,000 ft and raise the temperature from 15 °C to 35 °C. How much does the density altitude go up?</li>
          </ol>
        </section>
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-navy">What this lab leaves out</h2>
          <ul className="mt-3 grid list-disc gap-2 pl-5 text-ink-soft">
            <li>This is one made-up airplane. A real airplane&apos;s empty weight, arms and limits come from its POH and its own weight and balance records.</li>
            <li>Fuel is counted at 6 lb per gallon, a common figure for avgas. Real fuel weight changes a little with temperature.</li>
            <li>Real airplanes can also have a maximum landing or ramp weight, a separate utility category area, and a limit for each seat or baggage area.</li>
            <li>Density altitude uses the rule of thumb of about 120 ft per °C. Real takeoff and climb charts use pressure altitude and temperature directly.</li>
          </ul>
        </section>
      </div>
      <div className="mt-6">
        <NextStep
          title="Learn it properly"
          text="The Performance and Weight and Balance course explains weight, arm, moment and CG, and how heat and height change the distance an airplane needs to take off."
          href={inApp ? "/learn/performance/computing-weight-and-cg" : "/curriculum/performance/computing-weight-and-cg"}
          cta={inApp ? "Open the lesson" : "Read the lesson overview"}
        />
      </div>
      <FeedbackCard className="mt-6" title="Spot a problem, or have an idea?" text="Tell us and we'll make this lab better." />
      <p className="mt-8 text-sm text-ink-muted">{EXAMPLE_AIRPLANE_NOTICE} This lab is a learning model, not a flight planning tool.</p>
    </div>
  );
}

export function RadioPracticeLabContent({ inApp = false }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <LabHeader title="Radio practice">
        Talk to ground, talk to the tower, and look after yourself where there is no tower at all. Tap phrases to build each call, send it, and see what comes back.
      </LabHeader>
      <div className="mt-8">
        <RadioPractice />
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-navy">Try this</h2>
          <ol className="mt-3 grid list-decimal gap-2 pl-5 text-ink-soft">
            <li>In Taxi and hold short, send the readback without the hold short part. What does ground say?</li>
            <li>In Takeoff, read back line up and wait as cleared for takeoff. Why does the tower say negative?</li>
            <li>In No tower, leave out the airport name at the end. Who could that confuse?</li>
            <li>Once a call feels easy, say it out loud before you tap anything.</li>
          </ol>
        </section>
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-navy">What this lab leaves out</h2>
          <ul className="mt-3 grid list-disc gap-2 pl-5 text-ink-soft">
            <li>Real controllers and pilots talk faster, vary their wording and share the frequency with many others.</li>
            <li>It covers visual flights at a small towered airport and one with no tower. Busy airports, flight following and instrument flights work differently.</li>
            <li>It does not teach emergency calls. Learn those with your flight instructor.</li>
            <li>The wording follows the FAA Aeronautical Information Manual and controller handbook as checked in December 2026. Both change, so use the current editions.</li>
          </ul>
        </section>
      </div>
      <div className="mt-6">
        <NextStep
          title="Learn who talks to whom"
          text="The Towered and Non-Towered Airports lesson explains ground, tower, CTAF and light signals."
          href={inApp ? "/learn/airspace/towered-and-nontowered" : "/curriculum/airspace/towered-and-nontowered"}
          cta={inApp ? "Open the lesson" : "Read the lesson overview"}
        />
      </div>
      <FeedbackCard className="mt-6" title="Spot a problem, or have an idea?" text="Tell us and we'll make this lab better." />
      <p className="mt-8 text-sm text-ink-muted">
        PilotPip is a study aid, not flight training. Only transmit on aviation frequencies when you are flying or training with an instructor.
      </p>
    </div>
  );
}
