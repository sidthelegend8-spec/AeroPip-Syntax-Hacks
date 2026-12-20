"use client";

import { useId, useState } from "react";
import { CircleCheck, Fuel, Info, RotateCcw, TriangleAlert } from "lucide-react";
import { Diagram } from "@/components/diagrams";
import { EXAMPLE_AIRPLANE, EXAMPLE_NOTICE, densityAltitude, isaTempC, loadSheet, pressureAltitude } from "@/lib/performance/example-airplane";

// All weight and balance and density altitude math comes from example-airplane.js; this file only
// collects the inputs and shows the results.

export const DEFAULT_LOAD = { front: 320, rear: 120, baggage: 30, fuelGal: 30 };
export const DEFAULT_BURN_GAL = 15;
export const DEFAULT_AIR = { elevationFt: 5000, altimeterInHg: 30.02, oatC: 30 };

const { maxWeightLb, stations, fuel, datum } = EXAMPLE_AIRPLANE;
const stationById = Object.fromEntries(stations.map((s) => [s.id, s]));

const LOAD_SLIDERS = [
  { id: "front", max: 440, step: 5 },
  { id: "rear", max: 400, step: 5 },
  { id: "baggage", max: stationById.baggage.maxLb, step: 5 },
];

const num = (n, digits = 1) => (n || 0).toLocaleString("en-US", { maximumFractionDigits: digits });
const lb = (n) => `${num(n)} lb`;
const inches = (n) => `${n.toFixed(2)} in`;
const term = (n, digits) => (n < 0 ? `(${num(n, digits)})` : num(n, digits));
const lowerFirst = (s) => (s.startsWith("CG") ? s : s.charAt(0).toLowerCase() + s.slice(1));

function joinAnd(parts) {
  if (parts.length < 2) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
}

/** Plain words for a loadSheet() result: a short label for the status line and one detail per problem. */
export function describeLoad(sheet) {
  const { totalWeightLb: w, cgIn: cg, forwardLimitIn: fwd, aftLimitIn: aft } = sheet;
  const found = {
    "over-weight": {
      label: "over maximum weight",
      detail: `${lb(w)} is ${lb(w - maxWeightLb)} more than the ${lb(maxWeightLb)} maximum. Take some weight out.`,
    },
    "forward-of-limit": {
      label: "CG ahead of the forward limit",
      detail: `The CG at ${inches(cg)} is ahead of the ${inches(fwd)} forward limit for this weight. Move weight back, or take some out of the front.`,
    },
    "aft-of-limit": {
      label: "CG behind the aft limit",
      detail: `The CG at ${inches(cg)} is behind the ${inches(aft)} aft limit. Move weight forward or take some out of the back, for example less baggage.`,
    },
    "baggage-over-limit": {
      label: "too much baggage",
      detail: `The baggage area holds at most ${lb(stationById.baggage.maxLb)}.`,
    },
    "fuel-over-capacity": {
      label: "more fuel than the tanks hold",
      detail: `The tanks hold ${fuel.usableGal} gal of usable fuel.`,
    },
  };
  const issues = sheet.problems.map((id) => ({ id, ...(found[id] ?? { label: id, detail: "" }) }));
  if (sheet.withinLimits) {
    const spare = maxWeightLb - w;
    return {
      ok: true,
      label: "Within limits",
      detail: `${lb(w)}, ${spare > 0 ? `${lb(spare)} under the maximum` : "right at the maximum"}. CG ${inches(cg)}, inside the ${inches(fwd)} to ${inches(aft)} range for this weight.`,
      issues,
    };
  }
  const label = joinAnd(issues.map((i) => i.label));
  return { ok: false, label: label.charAt(0).toUpperCase() + label.slice(1), detail: null, issues };
}

export function LoadAndBalanceLab() {
  const uid = useId();
  const [load, setLoad] = useState(DEFAULT_LOAD);
  const [showLanding, setShowLanding] = useState(false);
  const [burnGal, setBurnGal] = useState(DEFAULT_BURN_GAL);
  const [air, setAir] = useState(DEFAULT_AIR);

  const takeoff = loadSheet(load);
  const burn = Math.min(burnGal, load.fuelGal);
  const landingOn = showLanding && load.fuelGal > 0;
  const landing = landingOn ? loadSheet({ ...load, fuelGal: load.fuelGal - burn }) : null;
  const fuelRow = takeoff.rows.find((r) => r.id === "fuel");

  const points = landing
    ? [
        { label: "Takeoff", cgIn: takeoff.cgIn, weightLb: takeoff.totalWeightLb },
        { label: "Landing", cgIn: landing.cgIn, weightLb: landing.totalWeightLb },
      ]
    : [{ label: "Loaded", cgIn: takeoff.cgIn, weightLb: takeoff.totalWeightLb }];
  const sheets = landing ? [takeoff, landing] : [takeoff];
  const alt = `CG envelope of the example airplane. ${points
    .map((p, i) => `${p.label}: ${lb(p.weightLb)} with the CG at ${inches(p.cgIn)}, ${lowerFirst(describeLoad(sheets[i]).label)}.`)
    .join(" ")}`;

  const setPart = (id) => (v) => setLoad((l) => ({ ...l, [id]: v }));
  const reset = () => {
    setLoad(DEFAULT_LOAD);
    setShowLanding(false);
    setBurnGal(DEFAULT_BURN_GAL);
  };

  return (
    <div className="@container overflow-hidden rounded-card border border-line bg-white shadow-card">
      <p className="flex items-start gap-2 border-b border-line bg-sky-soft px-4 py-3 text-sm font-semibold text-navy sm:px-6">
        <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-sky-ink" />
        {EXAMPLE_NOTICE}
      </p>

      <div className="grid gap-6 p-5 sm:p-6 @3xl:grid-cols-[1fr_1.15fr]">
        <section aria-labelledby={`${uid}-load`} className="grid content-start gap-5">
          <div>
            <h3 id={`${uid}-load`} className="font-display text-lg font-semibold text-navy">
              Load the airplane
            </h3>
            <p className="mt-1 text-sm text-ink-soft">Arms are measured from the datum, {datum}.</p>
          </div>
          {LOAD_SLIDERS.map((s) => {
            const row = takeoff.rows.find((r) => r.id === s.id);
            return (
              <Slider
                key={s.id}
                id={`${uid}-${s.id}`}
                label={stationById[s.id].label}
                value={load[s.id]}
                min={0}
                max={s.max}
                step={s.step}
                onChange={setPart(s.id)}
                display={lb(load[s.id])}
                valueText={`${num(load[s.id])} pounds`}
                hint={`Arm ${num(row.armIn)} in`}
                ends={["0 lb", lb(s.max)]}
              />
            );
          })}
          <Slider
            id={`${uid}-fuel`}
            label="Fuel"
            value={load.fuelGal}
            min={0}
            max={fuel.usableGal}
            step={1}
            onChange={setPart("fuelGal")}
            display={`${load.fuelGal} gal`}
            valueText={`${load.fuelGal} gallons, ${num(fuelRow.weightLb)} pounds`}
            hint={`${lb(fuelRow.weightLb)} at ${fuel.lbPerGal} lb per gallon. Arm ${num(fuelRow.armIn)} in`}
            ends={["0 gal", `${fuel.usableGal} gal`]}
          />
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center gap-2 justify-self-start rounded-control px-3 font-display text-sm font-semibold text-sky-ink hover:bg-sky-soft"
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4" /> Reset the load
          </button>
        </section>

        <section aria-labelledby={`${uid}-envelope`} className="grid content-start gap-4">
          <h3 id={`${uid}-envelope`} className="font-display text-lg font-semibold text-navy">
            Where the CG falls
          </h3>
          <div className="rounded-control bg-cloud p-2 ring-1 ring-inset ring-line">
            <Diagram name="cg-envelope" props={{ points }} alt={alt} />
          </div>

          {sheets.map((sheet, i) => (
            <LoadStatus key={i} title={landing ? points[i].label : "This load"} sheet={sheet} />
          ))}

          <div className="grid gap-3 rounded-control bg-mist p-4">
            <button
              type="button"
              aria-pressed={showLanding}
              onClick={() => setShowLanding((on) => !on)}
              className={`inline-flex min-h-11 items-center gap-2 justify-self-start rounded-control px-3 py-2 text-left font-display text-sm font-semibold ring-1 ring-inset transition-colors motion-reduce:transition-none ${
                showLanding ? "bg-navy text-cloud ring-navy" : "bg-white text-navy ring-line-strong hover:bg-cloud"
              }`}
            >
              <Fuel aria-hidden="true" className="h-4 w-4 shrink-0" />
              Show the landing point
            </button>
            {showLanding &&
              (landing ? (
                <>
                  <Slider
                    id={`${uid}-burn`}
                    label="Fuel burned in flight"
                    value={burn}
                    min={0}
                    max={load.fuelGal}
                    step={1}
                    onChange={setBurnGal}
                    display={`${burn} gal`}
                    valueText={`${burn} gallons burned, ${load.fuelGal - burn} gallons left`}
                    hint={`${load.fuelGal - burn} gal left in the tanks at landing.`}
                    ends={["0 gal", `${load.fuelGal} gal`]}
                  />
                  <p className="text-sm leading-relaxed text-ink-soft">{burnSummary(takeoff, landing, burn)}</p>
                </>
              ) : (
                <p className="text-sm text-ink-soft">There is no fuel on board to burn. Add some fuel to see the CG move.</p>
              ))}
          </div>
        </section>
      </div>

      <section aria-labelledby={`${uid}-sheet`} className="border-t border-line p-5 sm:p-6">
        <h3 id={`${uid}-sheet`} className="font-display text-lg font-semibold text-navy">
          Load sheet
        </h3>
        <p className="mt-1 text-sm text-ink-soft">Each moment is weight × arm. Add up the weights and the moments, then divide the total moment by the total weight to find the CG.</p>
        <div className="mt-3 overflow-x-auto rounded-control ring-1 ring-line">
          <table className="w-full text-sm">
            <caption className="sr-only">Weight, arm and moment for each part of the load, with the totals and the CG</caption>
            <thead className="bg-mist text-xs text-ink-soft">
              <tr>
                <th scope="col" className="px-2 py-2 text-left font-semibold sm:px-3">
                  Item
                </th>
                <th scope="col" className="px-2 py-2 text-right font-semibold sm:px-3">
                  Weight (lb)
                </th>
                <th scope="col" className="px-2 py-2 text-right font-semibold sm:px-3">
                  Arm (in)
                </th>
                <th scope="col" className="px-2 py-2 text-right font-semibold sm:px-3">
                  Moment (lb-in)
                </th>
              </tr>
            </thead>
            <tbody>
              {takeoff.rows.map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <th scope="row" className="px-2 py-2 text-left font-medium text-navy sm:px-3">
                    {r.label}
                  </th>
                  <td className="px-2 py-2 text-right font-mono text-navy tabular sm:px-3">{num(r.weightLb)}</td>
                  <td className="px-2 py-2 text-right font-mono text-navy tabular sm:px-3">{num(r.armIn)}</td>
                  <td className="px-2 py-2 text-right font-mono text-navy tabular sm:px-3">{num(r.momentLbIn)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-line-strong bg-mist font-semibold">
                <th scope="row" className="px-2 py-2 text-left text-navy sm:px-3">
                  Total and CG
                </th>
                <td className="px-2 py-2 text-right font-mono text-navy tabular sm:px-3">{num(takeoff.totalWeightLb)}</td>
                <td className="px-2 py-2 text-right font-mono text-navy tabular sm:px-3">{takeoff.cgIn.toFixed(2)}</td>
                <td className="px-2 py-2 text-right font-mono text-navy tabular sm:px-3">{num(takeoff.totalMomentLbIn)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="mt-3 break-words font-mono text-sm font-bold text-navy">
          CG = {num(takeoff.totalMomentLbIn)} ÷ {num(takeoff.totalWeightLb)} = {inches(takeoff.cgIn)}
        </p>
        <p className="mt-1 text-xs text-ink-muted">The CG is in inches behind the datum. A bigger number means the weight sits farther back.</p>
      </section>

      <DensityAltitude uid={uid} air={air} setAir={setAir} />
    </div>
  );
}

function burnSummary(takeoff, landing, burn) {
  const burnedLb = takeoff.totalWeightLb - landing.totalWeightLb;
  const move = landing.cgIn - takeoff.cgIn;
  const where =
    Math.abs(move) < 0.005 ? "the CG stays where it was" : `the CG moves ${Math.abs(move).toFixed(2)} in ${move < 0 ? "forward" : "back"} to ${inches(landing.cgIn)}`;
  return `Burning ${burn} gal takes off ${lb(burnedLb)}. The airplane lands at ${lb(landing.totalWeightLb)}, and ${where}.`;
}

function LoadStatus({ title, sheet }) {
  const s = describeLoad(sheet);
  const Icon = s.ok ? CircleCheck : TriangleAlert;
  return (
    <div className={`rounded-control border-2 bg-white p-4 ${s.ok ? "border-success" : "border-alert"}`}>
      <p aria-hidden="true" className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">{title}</p>
      <p role="status" className={`mt-1 flex items-start gap-2 font-display text-lg font-semibold leading-snug ${s.ok ? "text-success" : "text-alert"}`}>
        <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
        <span>
          <span className="sr-only">{title}: </span>
          {s.label}
        </span>
      </p>
      {s.ok ? (
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.detail}</p>
      ) : (
        <ul className="mt-1 grid gap-1 text-sm leading-relaxed text-navy">
          {s.issues.map((issue) => (
            <li key={issue.id}>{issue.detail}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DensityAltitude({ uid, air, setAir }) {
  const { elevationFt, altimeterInHg, oatC } = air;
  const pa = pressureAltitude(elevationFt, altimeterInHg);
  const isa = isaTempC(pa);
  const da = densityAltitude(pa, oatC);
  const set = (key) => (v) => setAir((a) => ({ ...a, [key]: v }));
  const gap = da - pa;
  const summary =
    gap > 0
      ? `The air is warmer than standard, so the airplane takes off and climbs as if it were at ${num(da)} ft: a longer takeoff run and a slower climb.`
      : gap < 0
        ? `The air is colder than standard, so the airplane does a little better, as if it were at ${num(da)} ft.`
        : "The air is exactly standard, so density altitude equals pressure altitude.";

  return (
    <section aria-labelledby={`${uid}-da`} className="border-t border-line bg-cloud p-5 sm:p-6">
      <h3 id={`${uid}-da`} className="font-display text-lg font-semibold text-navy">
        Density altitude
      </h3>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-soft">
        Hot air, high fields and low pressure all make the air thinner. Thin air means less lift and less engine power, so the airplane acts as if it were higher up. That
        height is the density altitude.
      </p>
      <div className="mt-4 grid gap-6 @3xl:grid-cols-[1fr_1.15fr]">
        <div className="grid content-start gap-5">
          <Slider
            id={`${uid}-elevation`}
            label="Field elevation"
            value={elevationFt}
            min={0}
            max={10000}
            step={100}
            onChange={set("elevationFt")}
            display={`${num(elevationFt)} ft`}
            valueText={`${num(elevationFt)} feet`}
            hint="How high the airport is above sea level."
            ends={["0 ft", "10,000 ft"]}
          />
          <Slider
            id={`${uid}-altimeter`}
            label="Altimeter setting"
            value={altimeterInHg}
            min={28.5}
            max={31}
            step={0.01}
            onChange={set("altimeterInHg")}
            display={`${altimeterInHg.toFixed(2)} inHg`}
            valueText={`${altimeterInHg.toFixed(2)} inches of mercury`}
            hint="From the METAR. Standard is 29.92 inHg."
            ends={["28.50", "31.00"]}
          />
          <Slider
            id={`${uid}-oat`}
            label="Outside air temperature"
            value={oatC}
            min={-30}
            max={45}
            step={1}
            onChange={set("oatC")}
            display={`${oatC} °C`}
            valueText={`${oatC} degrees Celsius`}
            hint="Also from the METAR, the first number of the temperature group."
            ends={["-30 °C", "45 °C"]}
          />
        </div>

        <div className="grid content-start gap-3">
          <dl className="grid gap-px overflow-hidden rounded-control bg-line ring-1 ring-line">
            <Result label="Pressure altitude" value={`${num(pa)} ft`} working={`${num(elevationFt)} + (29.92 - ${altimeterInHg.toFixed(2)}) × 1,000 = ${num(pa)} ft`} />
            <Result label={`Standard temperature at ${num(pa)} ft`} value={`${num(isa, 2)} °C`} working={`15 - 2 × ${term(pa / 1000, 2)} = ${num(isa, 2)} °C`} />
            <Result
              label="Density altitude"
              value={`${num(da)} ft`}
              working={`${num(pa)} + 120 × (${oatC} - ${term(isa, 2)}) = ${num(da)} ft`}
              tag="Simplified"
            />
          </dl>
          <p className="text-sm leading-relaxed text-navy">{summary}</p>
          <p className="text-xs leading-relaxed text-ink-muted">
            Pressure altitude adds 1,000 ft for each inch of mercury below 29.92. Standard temperature is 15 °C at sea level and drops about 2 °C per 1,000 ft. Simplified:
            density altitude here uses the rule of thumb of about 120 ft for each °C warmer than standard. Real performance charts and flight computers are more exact.
          </p>
        </div>
      </div>
    </section>
  );
}

function Result({ label, value, working, tag }) {
  return (
    <div className="bg-white px-4 py-3">
      <dt className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
        {label}
        {tag && <span className="rounded-full bg-sky-soft px-2 py-0.5 font-semibold text-sky-ink">{tag}</span>}
      </dt>
      <dd className="mt-0.5 font-mono text-lg font-bold text-navy tabular">{value}</dd>
      <dd className="mt-0.5 break-words font-mono text-sm text-ink-soft">{working}</dd>
    </div>
  );
}

function Slider({ id, label, value, min, max, step, onChange, display, valueText, hint, ends }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-display text-sm font-semibold text-navy">
          {label}
        </label>
        <span className="shrink-0 font-mono text-sm font-bold text-navy tabular">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={valueText}
        aria-describedby={`${id}-hint`}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 h-11 w-full cursor-pointer accent-[var(--color-sky)]"
      />
      <div className="flex justify-between text-xs text-ink-muted" aria-hidden="true">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
      <p id={`${id}-hint`} className="mt-1 text-sm text-ink-soft">
        {hint}
      </p>
    </div>
  );
}
