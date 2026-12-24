"use client";

import { useState } from "react";
import { Moon, RotateCcw, Sun, TriangleAlert } from "@/components/icons";
import { Diagram } from "@/components/diagrams";
import { CLASS_INFO, LOWEST_GROUND, WIDTH_NM, entryRequirements, groundAtNm, locate, nmToX, vfrMinimums, whereIs } from "@/lib/airspace/explorer";

const START = { nm: 30, altitude: 3500, night: false };
const MAX_ALTITUDE = 20000;
const STEP = 100;

const SWATCH = {
  A: "var(--dg-grid)",
  B: "var(--dg-main)",
  C: "var(--dg-bad)",
  D: "var(--dg-good)",
  E: "var(--dg-paper)",
  G: "var(--dg-second)",
};

const ft = (n) => `${Math.round(n).toLocaleString("en-US")} ft`;
const lowestAllowed = (nm) => Math.ceil(groundAtNm(nm) / STEP) * STEP;

function sameMinimums(a, b) {
  return ["visibilitySm", "clearOfClouds", "belowFt", "aboveFt", "horizontalFt", "horizontalSm"].every((k) => a[k] === b[k]);
}

export function AirspaceExplorer() {
  const [nm, setNm] = useState(START.nm);
  const [altitude, setAltitude] = useState(START.altitude);
  const [night, setNight] = useState(START.night);

  const x = nmToX(nm);
  const point = locate(x, altitude);
  const info = CLASS_INFO[point.cls];
  const entry = entryRequirements(point.cls, { x, altitudeFt: point.altitudeFt });
  const mins = vfrMinimums(point.cls, point.altitudeFt, point.aglFt, night);
  const nightMatters = mins.applicable && !sameMinimums(mins, vfrMinimums(point.cls, point.altitudeFt, point.aglFt, !night));
  const where = whereIs(x);
  const onGround = point.aglFt === 0;

  const movePosition = (v) => {
    setNm(v);
    setAltitude((a) => Math.max(a, lowestAllowed(v)));
  };

  return (
    <div className="@container overflow-hidden rounded-card bg-card shadow-card">
      <div className="border-b border-hair bg-well p-3 sm:p-5">
        <Diagram
          name="airspace-profile"
          props={{ aircraft: { x, altitudeFt: point.altitudeFt }, highlight: `class-${point.cls.toLowerCase()}` }}
          alt={`Side view of the example area. The airplane is ${where} at ${ft(point.altitudeFt)} MSL, ${ft(point.aglFt)} above the ground, in ${info.name} airspace.`}
        />
        <p className="mt-2 text-center text-xs text-muted">Fictional example area, heights not to scale. A learning model, not for flight planning.</p>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 @3xl:grid-cols-[1fr_1.15fr]">
        <div className="grid content-start gap-5">
          <Slider
            id="airspace-position"
            label="Position across the area"
            value={nm}
            min={0}
            max={WIDTH_NM}
            step={1}
            onChange={movePosition}
            display={`${nm} NM`}
            valueText={`${nm} nautical miles from the west edge, ${where}`}
            hint={where.charAt(0).toUpperCase() + where.slice(1)}
            ends={["West", "East"]}
          />
          <Slider
            id="airspace-altitude"
            label="Altitude"
            value={point.altitudeFt}
            min={LOWEST_GROUND}
            max={MAX_ALTITUDE}
            step={STEP}
            onChange={(v) => setAltitude(Math.max(v, lowestAllowed(nm)))}
            display={`${ft(point.altitudeFt)} MSL`}
            valueText={`${ft(point.altitudeFt)} MSL, ${onGround ? "on the ground" : `${ft(point.aglFt)} above the ground`}`}
            hint={onGround ? `On the ground. Ground here is ${ft(point.groundFt)} MSL.` : `${ft(point.aglFt)} AGL. Ground here is ${ft(point.groundFt)} MSL.`}
            ends={[ft(LOWEST_GROUND), ft(MAX_ALTITUDE)]}
          />

          <fieldset>
            <legend className="font-display text-sm font-semibold text-ink">Time of day</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {[
                { id: false, label: "Day", Icon: Sun },
                { id: true, label: "Night", Icon: Moon },
              ].map(({ id, label, Icon }) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={night === id}
                  onClick={() => setNight(id)}
                  className={`flex h-11 items-center justify-center gap-2 rounded-control px-3 text-sm font-semibold ring-1 ring-inset transition-colors ${
                    night === id ? "bg-card text-ink ring-ink" : "bg-card text-ink ring-rim hover:bg-key"
                  }`}
                >
                  <Icon aria-hidden="true" className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">Only Class G has separate day and night minimums, and not at or above 10,000 ft MSL when more than 1,200 ft above the surface.</p>
          </fieldset>

          <button
            type="button"
            onClick={() => {
              setNm(START.nm);
              setAltitude(START.altitude);
              setNight(START.night);
            }}
            className="inline-flex h-11 items-center gap-2 justify-self-start rounded-control px-3 font-display text-sm font-semibold text-link hover:bg-key"
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4" /> Reset
          </button>
        </div>

        <div className="grid content-start gap-4" aria-live="polite">
          <div className="rounded-control bg-key p-4">
            <p className="font-display text-sm font-medium text-muted">You are in</p>
            <p className="mt-1 flex items-center gap-2 font-display text-2xl font-semibold text-ink">
              <span aria-hidden="true" className="h-3.5 w-3.5 shrink-0 rounded-full ring-2 ring-ink/20" style={{ background: SWATCH[point.cls] }} />
              {info.name} airspace
            </p>
            <p className="mt-1 text-sm font-medium text-link">{point.area}</p>
            <p className="mt-2 leading-relaxed text-soft">{info.description}</p>
          </div>

          <section aria-labelledby="airspace-entry">
            <h3 id="airspace-entry" className="font-display text-sm font-semibold text-ink">
              To enter under VFR
            </h3>
            <p className={`mt-1 font-semibold ${entry.vfrAllowed ? "text-ink" : "text-bad"}`}>{entry.summary}</p>
            {entry.items.length > 0 && (
              <ul className="mt-2 grid list-disc gap-1 pl-5 text-sm leading-relaxed text-soft">
                {entry.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {entry.here.length > 0 && (
              <div className="mt-3 grid gap-2 rounded-control bg-warn-bg px-4 py-3 text-sm leading-relaxed text-ink">
                <p className="font-display font-semibold">Also required at this spot</p>
                {entry.here.map((h) => (
                  <p key={h} className="flex items-start gap-2">
                    <TriangleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-warn" />
                    {h}
                  </p>
                ))}
              </div>
            )}
            {entry.notes.map((n) => (
              <p key={n} className="mt-2 text-xs leading-relaxed text-muted">
                {n}
              </p>
            ))}
          </section>

          <section aria-labelledby="airspace-minimums">
            <h3 id="airspace-minimums" className="font-display text-sm font-semibold text-ink">
              VFR weather minimums {nightMatters ? (night ? "(night)" : "(day)") : ""}
            </h3>
            {mins.applicable ? (
              <>
                <dl className="mt-2 grid grid-cols-2 gap-px overflow-hidden rounded-control bg-shape ring-1 ring-hair @md:grid-cols-4">
                  <Cell label="Flight visibility" value={`${mins.visibilitySm} SM`} />
                  {mins.clearOfClouds ? (
                    <div className="col-span-1 bg-card px-4 py-3 @md:col-span-3">
                      <dt className="text-xs text-soft">Distance from clouds</dt>
                      <dd className="mt-0.5 font-mono text-lg font-bold text-ink">Clear of clouds</dd>
                    </div>
                  ) : (
                    <>
                      <Cell label="Below clouds" value={ft(mins.belowFt)} />
                      <Cell label="Above clouds" value={ft(mins.aboveFt)} />
                      <Cell label="Horizontal" value={mins.horizontalSm ? `${mins.horizontalSm} SM` : ft(mins.horizontalFt)} />
                    </>
                  )}
                </dl>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  14 CFR 91.155 row: {mins.row}. SM = statute miles.
                  {nightMatters && ` Switch to ${night ? "day" : "night"} to compare; here they differ.`}
                </p>
              </>
            ) : (
              <p className="mt-1 text-sm text-soft">None: VFR flight is not allowed in Class A, so the table has no VFR minimums for it.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function Slider({ id, label, value, min, max, step, onChange, display, valueText, hint, ends }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-display text-sm font-semibold text-ink">
          {label}
        </label>
        <span className="font-mono text-sm font-bold text-ink tabular">{display}</span>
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
        className="mt-2 h-11 w-full cursor-pointer"
        style={{ "--fill": (value - min) / (max - min) }}
      />
      <div className="flex justify-between text-xs text-muted" aria-hidden="true">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
      <p id={`${id}-hint`} className="mt-1 text-sm text-soft">
        {hint}
      </p>
    </div>
  );
}

function Cell({ label, value }) {
  return (
    <div className="bg-card px-4 py-3">
      <dt className="text-xs text-soft">{label}</dt>
      <dd className="mt-0.5 font-mono text-lg font-bold text-ink tabular">{value}</dd>
    </div>
  );
}
