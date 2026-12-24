"use client";

import { useState } from "react";
import { ArrowLeftRight, TriangleAlert } from "@/components/icons";
import { Diagram } from "@/components/diagrams";
import { formatCourse, planLeg } from "@/lib/nav-math";
import { AIRFIELDS, EXAMPLE_WINDS, TRAINING_AREA, getAirfield } from "@/lib/training-area";

const { aircraft, variation, reserveMinutes } = TRAINING_AREA;

function wcaText(wca) {
  const r = Math.round(wca);
  if (r === 0) return "0°";
  return `${Math.abs(r)}° ${r > 0 ? "right" : "left"}`;
}

export function RoutePlanner() {
  const [fromId, setFromId] = useState("ALD");
  const [toId, setToId] = useState("CDV");
  const [windId, setWindId] = useState("calm");
  const [picking, setPicking] = useState("from");

  const from = getAirfield(fromId);
  const to = getAirfield(toId);
  const wind = EXAMPLE_WINDS.find((w) => w.id === windId);
  const same = fromId === toId;
  const plan = same
    ? null
    : planLeg({
        from,
        to,
        tas: aircraft.trueAirspeedKt,
        wind: { from: wind.from, speed: wind.speed },
        variation,
        fuelBurnGph: aircraft.fuelBurnGph,
        reserveMinutes,
      });
  const overFuel = plan && plan.totalFuel > aircraft.usableFuelGal;

  const onMapSelect = (id) => {
    if (picking === "from") {
      setFromId(id);
      setPicking("to");
    } else {
      setToId(id);
      setPicking("from");
    }
  };

  return (
    <div className="@container overflow-hidden rounded-card bg-card shadow-card">
      <div className="grid @3xl:grid-cols-[1.15fr_1fr]">
        <div className="border-b border-hair bg-well p-3 sm:p-5 @3xl:border-b-0 @3xl:border-r">
          <Diagram
            name="route-map"
            props={{ from: same ? undefined : fromId, to: same ? undefined : toId, selectable: true, selected: { from: fromId, to: toId }, onAirfieldSelect: onMapSelect }}
            alt={`Map of the fictional training area. ${same ? "No route selected." : `Route from ${from.name} to ${to.name}.`}`}
          />
          <p className="mt-2 text-center text-xs text-muted">
            Tap an airfield to set the {picking === "from" ? "departure" : "destination"}. Fictional training data, not for real-world navigation.
          </p>
        </div>

        <div className="grid content-start gap-5 p-5 sm:p-6">
          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
            <AirfieldSelect id="route-from" label="Departure" value={fromId} onChange={setFromId} />
            <button
              type="button"
              onClick={() => {
                setFromId(toId);
                setToId(fromId);
              }}
              className="grid h-12 w-11 place-items-center rounded-control text-soft ring-1 ring-inset ring-rim hover:bg-key"
              aria-label="Swap departure and destination"
            >
              <ArrowLeftRight aria-hidden="true" className="h-4 w-4" />
            </button>
            <AirfieldSelect id="route-to" label="Destination" value={toId} onChange={setToId} />
          </div>

          <fieldset>
            <legend className="font-display text-sm font-semibold text-ink">Example wind (true)</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {EXAMPLE_WINDS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  aria-pressed={windId === w.id}
                  onClick={() => setWindId(w.id)}
                  className={`h-11 rounded-control px-3 text-sm font-semibold ring-1 ring-inset transition-colors ${
                    windId === w.id ? "bg-card text-ink ring-ink" : "bg-card text-ink ring-rim hover:bg-key"
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </fieldset>

          {same ? (
            <p className="rounded-control bg-key px-4 py-3 text-sm text-soft">Choose two different airfields to plan a route.</p>
          ) : (
            <div aria-live="polite">
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-control bg-shape ring-1 ring-hair">
                <Cell label="Distance" value={`${plan.distanceNm.toFixed(1)} NM`} />
                <Cell label="True course" value={formatCourse(plan.trueCourse)} />
                <Cell label="Magnetic course" value={formatCourse(plan.magneticCourse)} hint={`${variation.degrees}°${variation.direction} variation`} />
                <Cell label="Wind correction" value={wcaText(plan.wca)} />
                <Cell label="True heading" value={formatCourse(plan.trueHeading)} />
                <Cell label="Magnetic heading" value={formatCourse(plan.magneticHeading)} />
                <Cell label="Groundspeed" value={`${Math.round(plan.groundspeed)} kt`} />
                <Cell label="Time en route" value={`${Math.round(plan.eteMinutes)} min`} />
                <Cell label="Trip fuel" value={`${plan.tripFuel.toFixed(1)} gal`} />
                <Cell label={`Reserve (${reserveMinutes} min)`} value={`${plan.reserveFuel.toFixed(1)} gal`} />
              </dl>
              <div className={`mt-2 flex items-center justify-between rounded-control px-4 py-3 ${overFuel ? "bg-bad-bg" : "bg-good-bg"}`}>
                <span className="text-sm text-ink">Minimum fuel for this plan</span>
                <span className="font-mono text-lg font-bold text-ink tabular">{plan.totalFuel.toFixed(1)} gal</span>
              </div>
              {overFuel && (
                <p className="mt-2 flex items-start gap-2 text-sm text-ink">
                  <TriangleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-bad" />
                  This needs more than the example trainer&apos;s {aircraft.usableFuelGal} gal of usable fuel. Plan a fuel stop.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <details className="border-t border-hair px-5 py-4 sm:px-6">
        <summary className="cursor-pointer font-display font-semibold text-ink">How these numbers are calculated</summary>
        <ul className="mt-3 grid list-disc gap-1.5 pl-5 text-sm leading-relaxed text-soft">
          <li>Airfields sit on a flat grid measured in nautical miles with true north up. Distance and true course come straight from the grid.</li>
          <li>Magnetic = true minus {variation.degrees}° (east variation is subtracted). Real variation changes from place to place; here it is one value for the whole area.</li>
          <li>
            Wind correction angle = asin(wind speed × sin(wind direction minus course) ÷ true airspeed). Groundspeed = true airspeed × cos(WCA) minus the headwind component.
          </li>
          <li>
            Example trainer: {aircraft.trueAirspeedKt} kt true airspeed, {aircraft.fuelBurnGph} gal/h, {aircraft.usableFuelGal} gal usable. No allowance is made for taxi, climb or descent.
          </li>
          <li>Reserve: {reserveMinutes} minutes at cruise, the minimum for day VFR in an airplane under 14 CFR 91.151. Night VFR requires 45 minutes.</li>
          <li>Winds are examples, not forecasts. Real flights use an official weather briefing, current charts and the airplane&apos;s own performance data.</li>
        </ul>
      </details>
    </div>
  );
}

function AirfieldSelect({ id, label, value, onChange }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="font-display text-sm font-semibold text-ink">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 h-12 w-full rounded-control bg-card px-3 text-ink ring-1 ring-inset ring-rim focus:outline-3 focus:outline-sign"
      >
        {AIRFIELDS.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name} ({a.id})
          </option>
        ))}
      </select>
    </div>
  );
}

function Cell({ label, value, hint }) {
  return (
    <div className="bg-card px-4 py-3">
      <dt className="text-xs text-soft">{label}</dt>
      <dd className="mt-0.5 font-mono text-lg font-bold text-ink tabular">{value}</dd>
      {hint && <dd className="text-[0.7rem] text-muted">{hint}</dd>}
    </div>
  );
}
