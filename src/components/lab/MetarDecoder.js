"use client";

import { useId, useState } from "react";
import { Info } from "lucide-react";
import { EXAMPLE_REPORTS, FLIGHT_CATEGORIES, decodeMetar, flightCategory } from "@/lib/weather/metar";

export const EXAMPLE_NOTICE = "Example data, not live weather. For real flights, get an official briefing.";

const RANK = { VFR: 0, MVFR: 1, IFR: 2, LIFR: 3 };

// Site status colors: success for VFR, sky for MVFR, alert for IFR, and navy ringed in alert for LIFR
// (amber is kept for rewards). The text label is always shown, so color is never the only cue.
const BADGE = {
  VFR: "bg-success text-white",
  MVFR: "bg-sky text-navy",
  IFR: "bg-alert text-white",
  LIFR: "bg-navy text-cloud ring-2 ring-inset ring-alert",
};
const DOT = {
  VFR: "bg-success",
  MVFR: "bg-sky",
  IFR: "bg-alert",
  LIFR: "bg-navy ring-2 ring-alert",
};

const reportById = (id) => EXAMPLE_REPORTS.find((r) => r.id === id) ?? EXAMPLE_REPORTS[0];

function visibilityText(decoded) {
  const g = decoded.groups.find((x) => x.kind === "visibility");
  if (!g) return "Not reported";
  const value = g.text.replace(/^[MP]/, "").replace(/SM$/, " SM");
  if (decoded.visibilityQualifier === "less-than") return `Less than ${value}`;
  if (decoded.visibilityQualifier === "more-than") return `More than ${value}`;
  return value;
}

function ceilingText(decoded) {
  if (decoded.ceilingFt === null) return "None";
  const vv = decoded.sky.some((l) => l.cover === "VV" && l.heightFt === decoded.ceilingFt);
  return `${decoded.ceilingFt.toLocaleString("en-US")} ft${vv ? " (sky hidden)" : ""}`;
}

export function MetarDecoder() {
  const uid = useId();
  const [reportId, setReportId] = useState(EXAMPLE_REPORTS[0].id);
  const [selected, setSelected] = useState(0);

  const report = reportById(reportId);
  const decoded = decodeMetar(report.raw);
  const index = Math.min(selected, decoded.groups.length - 1);
  const group = decoded.groups[index];

  const category = decoded.category;
  const byCeiling = flightCategory({ ceilingFt: decoded.ceilingFt, visibilitySm: Infinity });
  const byVisibility = flightCategory({ ceilingFt: null, visibilitySm: decoded.visibilitySm });
  const reason =
    byCeiling === byVisibility
      ? `The ceiling and the visibility both put this report in ${category}.`
      : RANK[byVisibility] > RANK[byCeiling]
        ? `The visibility sets the category: ${visibilityText(decoded)} is ${byVisibility}, even though the ceiling alone would be ${byCeiling}. The worse of the two always wins.`
        : `The ceiling sets the category: ${ceilingText(decoded)} is ${byCeiling}, even though the visibility alone would be ${byVisibility}. The worse of the two always wins.`;

  const pickReport = (id) => {
    if (id === reportId) return;
    const next = decodeMetar(reportById(id).raw);
    const sameKind = next.groups.findIndex((g) => g.kind === group.kind);
    setReportId(id);
    setSelected(sameKind === -1 ? 0 : sameKind);
  };

  // Arrow keys move between groups (and select them), like a toolbar; Tab leaves the report.
  const onChipKeyDown = (e) => {
    const last = decoded.groups.length - 1;
    const moves = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: last };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const next = (moves[e.key] + last + 1) % (last + 1);
    setSelected(next);
    e.currentTarget.querySelectorAll("button")[next]?.focus();
  };

  return (
    <div className="@container overflow-hidden rounded-card border border-line bg-white shadow-card">
      <div className="border-b border-line bg-cloud p-3 sm:p-5">
        <fieldset>
          <legend className="font-display text-sm font-semibold text-navy">Pick an example report</legend>
          <div className="mt-2 grid grid-cols-2 gap-2 @xl:grid-cols-3 @4xl:grid-cols-6">
            {EXAMPLE_REPORTS.map((r) => {
              const on = r.id === report.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pickReport(r.id)}
                  className={`flex min-h-11 flex-col items-start justify-center rounded-control px-3 py-2 text-left ring-1 ring-inset transition-colors motion-reduce:transition-none ${
                    on ? "bg-navy text-cloud ring-navy" : "bg-white text-navy ring-line-strong hover:bg-mist"
                  }`}
                >
                  <span className={`font-mono text-xs font-bold ${on ? "text-sky" : "text-sky-ink"}`}>{r.station}</span>
                  <span className="text-sm font-semibold leading-snug">{r.title}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="grid gap-6 p-5 sm:p-6">
        <section aria-labelledby={`${uid}-raw`}>
          <h3 id={`${uid}-raw`} className="font-display text-sm font-semibold text-navy">
            Raw report from {report.stationName} <span className="font-normal text-ink-muted">(fictional)</span>
          </h3>
          <p id={`${uid}-hint`} className="mt-1 text-sm text-ink-soft">
            Tap a group to see what it means. With a keyboard, use the arrow keys.
          </p>
          <div
            role="toolbar"
            aria-label={`Groups in the ${report.stationName} report`}
            aria-describedby={`${uid}-hint`}
            onKeyDown={onChipKeyDown}
            className="mt-3 flex flex-wrap gap-1.5 rounded-control bg-navy p-2.5 sm:p-4"
          >
            {decoded.groups.map((g, i) => {
              const on = i === index;
              return (
                <button
                  key={`${report.id}-${i}`}
                  type="button"
                  tabIndex={on ? 0 : -1}
                  aria-pressed={on}
                  aria-label={`${g.text}, ${g.label}`}
                  onClick={() => setSelected(i)}
                  className={`min-h-11 whitespace-nowrap rounded-lg px-2.5 font-mono text-sm font-bold tracking-wide transition-colors motion-reduce:transition-none sm:text-base ${
                    on ? "bg-sky text-navy" : "text-cloud ring-1 ring-inset ring-white/20 hover:bg-white/10"
                  }`}
                >
                  {g.text}
                </button>
              );
            })}
          </div>
          <p className="mt-3 flex items-start gap-2 text-sm font-semibold text-navy">
            <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-sky-ink" />
            {EXAMPLE_NOTICE}
          </p>
        </section>

        <div className="grid gap-6 @3xl:grid-cols-[1.2fr_1fr]">
          <section aria-labelledby={`${uid}-group`} aria-live="polite" aria-atomic="true" className="self-start rounded-control bg-mist p-4 sm:p-5">
            <h3 id={`${uid}-group`} className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Group {index + 1} of {decoded.groups.length}: {group.label}
            </h3>
            <p className="mt-1 break-words font-mono text-2xl font-bold text-navy">{group.text}</p>
            <p className="mt-2 leading-relaxed text-ink-soft">{group.meaning}</p>
          </section>

          <section aria-labelledby={`${uid}-category`}>
            <h3 id={`${uid}-category`} className="font-display text-sm font-semibold text-navy">
              Flight category
            </h3>
            {category ? (
              <>
                <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1" aria-live="polite">
                  <span className={`rounded-full px-3 py-1 font-display text-lg font-bold ${BADGE[category]}`}>{category}</span>
                  <span className="font-semibold text-navy">{FLIGHT_CATEGORIES[category].name}</span>
                </p>
                <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-control bg-line ring-1 ring-line">
                  <Cell label="Ceiling" value={ceilingText(decoded)} note={`${byCeiling} on its own`} />
                  <Cell label="Visibility" value={visibilityText(decoded)} note={`${byVisibility} on its own`} />
                </dl>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{reason}</p>
              </>
            ) : (
              <p className="mt-1 text-sm text-ink-soft">Not enough information in this report to work out a category.</p>
            )}
            <ul className="mt-3 grid gap-1">
              {Object.values(FLIGHT_CATEGORIES).map((c) => (
                <li key={c.id} className={`flex items-start gap-2.5 rounded-control px-3 py-2 text-sm ${c.id === category ? "bg-mist ring-1 ring-inset ring-line-strong" : ""}`}>
                  <span aria-hidden="true" className={`mt-1 h-3 w-3 shrink-0 rounded-full ${DOT[c.id]}`} />
                  <span>
                    <span className="font-display font-semibold text-navy">{c.id}</span>
                    {c.id === category && <span className="sr-only"> (this report)</span>} <span className="text-ink-soft">{c.rule}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              Ceiling is the lowest broken (BKN), overcast (OVC) or vertical visibility (VV) layer. Categories follow the Aviation Weather Center. They are a quick summary for
              awareness, not the VFR weather minimums in 14 CFR 91.155.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

function Cell({ label, value, note }) {
  return (
    <div className="bg-white px-4 py-3">
      <dt className="text-xs text-ink-soft">{label}</dt>
      <dd className="mt-0.5 font-mono text-lg font-bold text-navy tabular">{value}</dd>
      <dd className="text-xs text-ink-muted">{note}</dd>
    </div>
  );
}
