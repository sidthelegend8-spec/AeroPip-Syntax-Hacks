"use client";

import { useId, useState } from "react";
import { ArrowRight, Check, RotateCcw } from "@/components/icons";
import { Diagram } from "@/components/diagrams";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Slider } from "@/components/ui/Slider";
import { logbook, useLogbook } from "@/components/use-logbook";
import { TRIPS } from "@/content/trips";
import { EXAMPLE_AIRPLANE, EXAMPLE_NOTICE } from "@/lib/performance/example-airplane";
import { checkTrip, movePerson, startOf } from "@/lib/trip";
import { Cabin } from "./Cabin";

const { maxWeightLb, fuel, stations } = EXAMPLE_AIRPLANE;
const MOST_BAGS = stations.find((s) => s.id === "baggage").maxLb;
const lb = (n) => `${Math.round(n).toLocaleString("en-US")} lb`;

const SAYS = {
  heavy: ({ weightLb }) => `${lb(weightLb - maxWeightLb)} too heavy. The most this airplane may weigh is ${lb(maxWeightLb)}.`,
  aft: () => "Tail-heavy. The balance point is too far back, and the airplane could be hard to control.",
  forward: () => "Nose-heavy. The balance point is too far forward, and raising the nose to land would be hard.",
};
const SHORT = {
  baggage: (trip) => `Your passengers need at least ${trip.baggage.need} lb of bags.`,
  fuel: (trip) => `This flight needs at least ${trip.fuel.need} gallons to arrive with a safe reserve.`,
};

export function LoadAirplane() {
  const { trips: done } = useLogbook();
  const [tripId, setTripId] = useState(TRIPS[0].id);
  const [plans, setPlans] = useState(() => Object.fromEntries(TRIPS.map((trip) => [trip.id, startOf(trip)])));
  const [hint, setHint] = useState(false);
  const id = useId();

  const trip = TRIPS.find((t) => t.id === tripId);
  const plan = plans[tripId];
  const { takeoff, landing, short, ready } = checkTrip(trip, plan);
  const next = TRIPS[TRIPS.indexOf(trip) + 1];

  const change = (to) => {
    setPlans({ ...plans, [tripId]: to });
    if (checkTrip(trip, to).ready) logbook.finish("trips", tripId);
  };
  const open = (to) => {
    setTripId(to);
    setHint(false);
  };
  const phases = [
    ["Takeoff", takeoff],
    ["Landing", landing],
  ];

  return (
    <div className="grid gap-6">
      <div role="group" aria-label="Flights" className="grid gap-2 sm:grid-cols-3">
        {TRIPS.map((t, i) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={t.id === tripId}
            onClick={() => open(t.id)}
            className={`flex min-h-14 items-center gap-3 rounded-control px-4 py-2 text-left font-semibold leading-tight transition-colors ${t.id === tripId ? "bg-ink text-ground" : "bg-card shadow-card hover:bg-key"}`}
          >
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-chip font-mono text-sm ${done[t.id] ? "bg-good text-on-good" : t.id === tripId ? "bg-ground text-ink" : "bg-well text-link"}`}>
              {done[t.id] ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            {t.title}
            {done[t.id] && <span className="sr-only">(loaded)</span>}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
        <section aria-label="Your load" className="grid content-start gap-6">
          <p className="text-lg leading-relaxed text-soft">{trip.story}</p>
          <Cabin people={trip.people} seats={plan.seats} baggage={plan.baggage} onMove={(person) => change(movePerson(trip, plan, person))} />
          <Slider id={`${id}-bags`} label="Bags" value={plan.baggage} max={MOST_BAGS} step={5} shown={`${plan.baggage} lb`} onChange={(baggage) => change({ ...plan, baggage })}>
            They need {trip.baggage.need} lb. {trip.baggage.spare ? `There are ${trip.baggage.spare} lb of sandbags at the flight school if you want weight in the back.` : ""}
          </Slider>
          <Slider id={`${id}-fuel`} label="Fuel" value={plan.fuel} max={fuel.usableGal} step={1} shown={`${plan.fuel} gal`} onChange={(gallons) => change({ ...plan, fuel: gallons })}>
            {`The flight burns ${trip.fuel.burn} gallons, and needs ${trip.fuel.need} with a safe reserve. Each gallon weighs ${fuel.lbPerGal} lb.`}
          </Slider>
          <div className="flex flex-wrap gap-2">
            <Button look="ghost" size="sm" onClick={() => change(startOf(trip))}>
              <RotateCcw className="h-4 w-4" /> Start again
            </Button>
            {!ready && !hint && (
              <Button look="ghost" size="sm" onClick={() => setHint(true)}>
                Give me a hint
              </Button>
            )}
          </div>
          {hint && !ready && <Notice kind="tip">{trip.hint}</Notice>}
        </section>

        <section aria-label="Is it safe?" className="grid content-start gap-4">
          <div className="rounded-card bg-well p-2 shadow-sunk sm:p-4">
            <Diagram
              name="cg-envelope"
              props={{ points: phases.map(([label, { cgIn, weightLb }]) => ({ label, cgIn, weightLb })) }}
              alt={`Weight up the side, balance point across. ${phases.map(([label, p]) => `${label}: ${lb(p.weightLb)}, balance point ${p.cgIn.toFixed(1)} inches, ${p.problems.length ? "outside the limits" : "inside the limits"}.`).join(" ")}`}
            />
          </div>
          <div role="status" className="grid gap-3">
            {phases.map(([label, phase]) => (
              <Notice key={label} kind={phase.problems.length ? "bad" : "good"} title={`${label}: ${phase.problems.length ? "not safe" : "safe"}`}>
                {phase.problems.length ? phase.problems.map((p) => <p key={p}>{SAYS[p](phase)}</p>) : <p>{`${lb(phase.weightLb)}, balance point ${phase.cgIn.toFixed(1)} in. Inside every limit.`}</p>}
              </Notice>
            ))}
            {short.map((what) => (
              <Notice key={what} kind="warn">
                {SHORT[what](trip)}
              </Notice>
            ))}
          </div>
          {ready && (
            <div className="grid animate-late gap-4 rounded-card bg-sign p-5 text-on-sign">
              <h2 className="text-2xl font-semibold">Loaded and ready to go</h2>
              <p className="leading-relaxed">{trip.lesson}</p>
              <div className="flex flex-wrap gap-3">
                {next && (
                  <Button look="secondary" onClick={() => open(next.id)}>
                    Next flight: {next.title}
                  </Button>
                )}
                <Button look="secondary" href="/radio">
                  Now talk to the tower <ArrowRight />
                </Button>
              </div>
            </div>
          )}
          <p className="text-sm text-muted">{EXAMPLE_NOTICE}</p>
        </section>
      </div>
    </div>
  );
}
