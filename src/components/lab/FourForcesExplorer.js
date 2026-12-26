"use client";

import { useState } from "react";
import { Trainer } from "@/components/diagrams/airplane";
import { MoveDown, MoveRight, MoveUp, RotateCcw, TriangleAlert } from "@/components/icons";
import { CRITICAL_AOA, FORCES_REFERENCE, describeForces, forcesFor } from "@/lib/forces-model";

export const FORCE_INFO = {
  lift: {
    label: "Lift",
    color: "var(--dg-main)",
    direction: "Perpendicular to the relative wind (upward in level flight)",
    text: "The wing creates lift by turning air downward and lowering the pressure above it. More angle of attack or more airspeed gives more lift, until the wing reaches its critical angle of attack.",
  },
  weight: {
    label: "Weight",
    color: "var(--dg-ink)",
    direction: "Straight down, toward the center of the earth",
    text: "Weight is gravity pulling on the airplane, its fuel and everything aboard. It acts through the center of gravity and slowly decreases as fuel burns.",
  },
  thrust: {
    label: "Thrust",
    color: "var(--dg-second)",
    direction: "Forward, along the flight path (simplified)",
    text: "The engine turns the propeller, a rotating airfoil that pushes air backward. The reaction pulls the airplane forward. More power means more thrust.",
  },
  drag: {
    label: "Drag",
    color: "var(--dg-bad)",
    direction: "Rearward, parallel to the relative wind",
    text: "Drag resists motion through the air. Parasite drag grows as the airplane flies faster, and induced drag grows as the wing works harder at a higher angle of attack.",
  },
};

const ORDER = ["lift", "weight", "thrust", "drag"];
export const PICTURE = { width: 600, height: 360 };
const CG = { x: 300, y: 210 }; // below the middle: lift can grow to twice the length of weight
const TIP = 16;
const len = (v) => 46 + Math.min(2.2, v) * 62;

/** Where a force's arrow ends, the point of its tip, and where its label goes: [x, y, text-anchor]. */
export function arrowFor(id, value) {
  const [dx, dy] = { lift: [0, -1], weight: [0, 1], thrust: [1, 0], drag: [-1, 0] }[id];
  const l = len(value);
  const end = [CG.x + dx * l, CG.y + dy * l];
  const label = {
    lift: [end[0] + 14, end[1] + 6, "start"],
    weight: [end[0] + 14, end[1], "start"],
    thrust: [end[0] - 4, end[1] - 14, "end"],
    drag: [end[0] + 4, end[1] - 14, "start"],
  }[id];
  return { end, tip: [end[0] + dx * TIP, end[1] + dy * TIP], label };
}

function ForceArrow({ id, value, dim, active }) {
  const { color, label } = FORCE_INFO[id];
  const { end, label: labelPos } = arrowFor(id, value);
  const angle = { lift: -90, weight: 90, thrust: 0, drag: 180 }[id];
  return (
    <g>
      <g opacity={dim ? 0.55 : 1} style={{ transition: "opacity 200ms" }}>
        <line
          x1={CG.x}
          y1={CG.y}
          x2={end[0]}
          y2={end[1]}
          stroke={color}
          strokeWidth={active ? 7 : 5}
          strokeLinecap="round"
          style={{ transition: "all 350ms cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
        <polygon
          points={`0,-9 ${TIP},0 0,9`}
          fill={color}
          transform={`translate(${end[0]} ${end[1]}) rotate(${angle})`}
          style={{ transition: "transform 350ms cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </g>
      <text
        x={labelPos[0]}
        y={labelPos[1]}
        textAnchor={labelPos[2]}
        className="font-display"
        fontSize="17"
        fontWeight="700"
        fill="var(--dg-ink)"
        stroke="var(--dg-halo)"
        strokeWidth="5"
        paintOrder="stroke"
      >
        {label}
      </text>
    </g>
  );
}

function Airplane() {
  return (
    <g>
      <g transform={`translate(${CG.x} ${CG.y}) scale(0.54)`}>
        <Trainer line={3} />
      </g>
      {/* center of gravity */}
      <circle cx={CG.x} cy={CG.y} r="7" fill="var(--dg-halo)" stroke="var(--dg-ink)" strokeWidth="2" />
      <path d={`M${CG.x - 7} ${CG.y} A7 7 0 0 1 ${CG.x} ${CG.y - 7} L${CG.x} ${CG.y} Z M${CG.x + 7} ${CG.y} A7 7 0 0 1 ${CG.x} ${CG.y + 7} L${CG.x} ${CG.y} Z`} fill="var(--dg-ink)" />
    </g>
  );
}

const SPEED_TEXT = { accelerating: "Accelerating", steady: "Steady speed", decelerating: "Decelerating" };
const PATH_TEXT = { climbing: "Climbing", level: "Level", descending: "Descending" };

export function FourForcesExplorer() {
  const [selected, setSelected] = useState("lift");
  const [power, setPower] = useState(FORCES_REFERENCE.power);
  const [aoa, setAoa] = useState(FORCES_REFERENCE.angleOfAttack);
  const state = forcesFor({ power, angleOfAttack: aoa });
  const pathAngle = state.pathTrend === "climbing" ? -9 : state.pathTrend === "descending" ? 9 : 0;
  const info = FORCE_INFO[selected];
  const PathIcon = state.pathTrend === "climbing" ? MoveUp : state.pathTrend === "descending" ? MoveDown : MoveRight;

  return (
    <div className="@container overflow-hidden rounded-card bg-card shadow-card">
      <div className="bg-well">
        <p className="px-4 pt-3 font-display text-sm font-medium text-muted">
          Simplified conceptual model. Not a flight simulator.
        </p>
        <svg viewBox={`0 0 ${PICTURE.width} ${PICTURE.height}`} className="h-auto w-full" role="img" aria-label={`Airplane with force arrows. ${describeForces(state)}`}>
          <g transform={`rotate(${pathAngle} ${CG.x} ${CG.y})`} style={{ transition: "transform 400ms cubic-bezier(0.22, 1, 0.36, 1)" }}>
            <line x1="420" y1={CG.y} x2="590" y2={CG.y} stroke="var(--dg-muted)" strokeWidth="2" strokeDasharray="6 7" />
            <text x="584" y={CG.y - 10} textAnchor="end" fontSize="13" fill="var(--dg-soft)" className="font-display">
              flight path
            </text>
          </g>
          <Airplane />
          {ORDER.map((id) => (
            <ForceArrow key={id} id={id} value={state[id]} active={selected === id} dim={selected !== id} />
          ))}
        </svg>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 @3xl:grid-cols-[1.1fr_1fr]">
        <div className="grid content-start gap-5">
          <fieldset>
            <legend className="font-display text-sm font-medium text-muted">Select a force</legend>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ORDER.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected === id}
                  onClick={() => setSelected(id)}
                  className={`flex h-12 items-center justify-center gap-2 rounded-control font-display font-semibold ring-1 ring-inset transition-colors ${
                    selected === id ? "bg-card text-ink ring-ink" : "bg-card text-ink ring-rim hover:bg-key"
                  }`}
                >
                  <span aria-hidden="true" className="h-3 w-3 rounded-full ring-2 ring-hair" style={{ background: FORCE_INFO[id].color }} />
                  {FORCE_INFO[id].label}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="rounded-control bg-key p-4" aria-live="polite">
            <p className="font-display text-lg font-semibold text-ink">{info.label}</p>
            <p className="mt-0.5 text-sm font-medium text-link">Direction: {info.direction}</p>
            <p className="mt-2 leading-relaxed text-soft">{info.text}</p>
          </div>
        </div>

        <div className="grid content-start gap-5">
          <Slider
            id="power"
            label="Power"
            value={power}
            min={0}
            max={100}
            step={5}
            onChange={setPower}
            display={power === 0 ? "Idle" : power === 100 ? "Full" : `${power}%`}
            ends={["Idle", "Full"]}
          />
          <Slider
            id="aoa"
            label="Angle of attack"
            value={aoa}
            min={0}
            max={18}
            step={1}
            onChange={setAoa}
            display={`${aoa}°`}
            ends={["Low", "High"]}
          />
          <div className="grid grid-cols-2 gap-2" aria-live="polite">
            <Readout label="Speed" value={SPEED_TEXT[state.speedTrend]} tone={state.speedTrend === "steady" ? "ok" : "change"} />
            <Readout label="Flight path" value={PATH_TEXT[state.pathTrend]} tone={state.pathTrend === "level" ? "ok" : "change"} icon={PathIcon} />
          </div>
          {(state.stalled || state.nearCritical) && (
            <p role="alert" className="flex items-start gap-2 rounded-control bg-bad-bg px-4 py-3 text-sm text-ink">
              <TriangleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-bad" />
              {state.stalled
                ? `Stall: past the critical angle of attack (about ${CRITICAL_AOA}° in this model), lift drops and drag rises.`
                : "You are close to the critical angle of attack. A little more and the wing stalls."}
            </p>
          )}
          <p className="text-sm leading-relaxed text-soft">{describeForces(state)}</p>
          <button
            type="button"
            onClick={() => {
              setPower(FORCES_REFERENCE.power);
              setAoa(FORCES_REFERENCE.angleOfAttack);
            }}
            className="inline-flex h-11 items-center gap-2 justify-self-start rounded-control px-3 font-display text-sm font-semibold text-link hover:bg-key"
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4" /> Reset to steady, level cruise
          </button>
        </div>
      </div>
    </div>
  );
}

function Slider({ id, label, value, min, max, step, onChange, display, ends }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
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
        aria-valuetext={display}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 h-11 w-full cursor-pointer"
        style={{ "--fill": (value - min) / (max - min) }}
      />
      <div className="flex justify-between text-xs text-muted" aria-hidden="true">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
    </div>
  );
}

function Readout({ label, value, tone, icon: Icon }) {
  return (
    <div className={`rounded-control px-4 py-3 ring-1 ring-inset ${tone === "ok" ? "bg-good-bg ring-good/30" : "bg-key ring-sign/40"}`}>
      <p className="text-xs text-soft">{label}</p>
      <p className="mt-0.5 flex items-center gap-1.5 font-display text-lg font-semibold text-ink">
        {Icon && <Icon aria-hidden="true" className="h-4 w-4" />}
        {value}
      </p>
    </div>
  );
}
