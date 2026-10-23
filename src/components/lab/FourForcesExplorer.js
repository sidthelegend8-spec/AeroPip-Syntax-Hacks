"use client";

import { useState } from "react";
import { MoveDown, MoveRight, MoveUp, RotateCcw, TriangleAlert } from "lucide-react";
import { CRITICAL_AOA, FORCES_REFERENCE, describeForces, forcesFor } from "@/lib/forces-model";

export const FORCE_INFO = {
  lift: {
    label: "Lift",
    color: "var(--color-sky)",
    direction: "Perpendicular to the relative wind (upward in level flight)",
    text: "The wing creates lift by turning air downward and lowering the pressure above it. More angle of attack or more airspeed gives more lift, until the wing reaches its critical angle of attack.",
  },
  weight: {
    label: "Weight",
    color: "var(--color-navy)",
    direction: "Straight down, toward the center of the earth",
    text: "Weight is gravity pulling on the airplane, its fuel and everything aboard. It acts through the center of gravity and slowly decreases as fuel burns.",
  },
  thrust: {
    label: "Thrust",
    color: "var(--color-amber)",
    direction: "Forward, along the flight path (simplified)",
    text: "The engine turns the propeller, a rotating airfoil that pushes air backward. The reaction pulls the airplane forward. More power means more thrust.",
  },
  drag: {
    label: "Drag",
    color: "var(--color-alert)",
    direction: "Rearward, parallel to the relative wind",
    text: "Drag resists motion through the air. Parasite drag grows as the airplane flies faster, and induced drag grows as the wing works harder at a higher angle of attack.",
  },
};

const ORDER = ["lift", "weight", "thrust", "drag"];
const CG = { x: 300, y: 178 };
const len = (v) => 46 + Math.min(2.2, v) * 62;

function ForceArrow({ id, value, dim, active }) {
  const { color, label } = FORCE_INFO[id];
  const l = len(value);
  const end = { lift: [CG.x, CG.y - l], weight: [CG.x, CG.y + l], thrust: [CG.x + l, CG.y], drag: [CG.x - l, CG.y] }[id];
  const angle = { lift: -90, weight: 90, thrust: 0, drag: 180 }[id];
  const labelPos = {
    lift: [end[0] + 14, end[1] + 6, "start"],
    weight: [end[0] + 14, end[1], "start"],
    thrust: [end[0] - 4, end[1] - 14, "end"],
    drag: [end[0] + 4, end[1] - 14, "start"],
  }[id];
  return (
    <g opacity={dim ? 0.28 : 1} style={{ transition: "opacity 200ms" }}>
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
        points="0,-9 16,0 0,9"
        fill={color}
        transform={`translate(${end[0]} ${end[1]}) rotate(${angle})`}
        style={{ transition: "transform 350ms cubic-bezier(0.22, 1, 0.36, 1)" }}
      />
      <text
        x={labelPos[0]}
        y={labelPos[1]}
        textAnchor={labelPos[2]}
        className="font-display"
        fontSize="17"
        fontWeight="700"
        fill="var(--color-navy)"
        stroke="white"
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
      {/* fuselage */}
      <path
        d="M196 172 C 205 160, 232 154, 262 152 L 360 150 C 384 150, 402 158, 410 170 C 404 182, 388 188, 362 190 L 262 192 C 236 192, 210 186, 196 180 Z"
        fill="white"
        stroke="var(--color-navy)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* tail */}
      <path d="M200 174 L 176 122 L 194 120 L 230 160" fill="white" stroke="var(--color-navy)" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M186 176 L 238 172" stroke="var(--color-navy)" strokeWidth="5" strokeLinecap="round" />
      {/* wing (high wing, edge-on) and strut */}
      <path d="M262 146 L 352 144 C 358 144, 360 150, 352 151 L 262 152 Z" fill="var(--color-navy)" />
      <path d="M318 151 L 300 182" stroke="var(--color-navy)" strokeWidth="2" />
      {/* windows */}
      <path d="M318 156 L 352 156 C 364 158, 372 163, 376 168 L 318 168 Z" fill="var(--color-sky-soft)" stroke="var(--color-navy)" strokeWidth="1.5" />
      {/* cowling and propeller */}
      <path d="M404 162 L 414 164 L 414 176 L 404 178" fill="var(--color-mist)" stroke="var(--color-navy)" strokeWidth="2" />
      <ellipse cx="418" cy="170" rx="3.5" ry="24" fill="var(--color-ink-muted)" opacity="0.55" />
      {/* landing gear */}
      <path d="M300 190 L 292 214 M300 190 L 310 214" stroke="var(--color-navy)" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="292" cy="217" r="7" fill="var(--color-navy)" />
      <circle cx="388" cy="214" r="6" fill="var(--color-navy)" />
      <path d="M388 189 L 388 208" stroke="var(--color-navy)" strokeWidth="2.5" />
      {/* center of gravity */}
      <circle cx={CG.x} cy={CG.y} r="7" fill="white" stroke="var(--color-navy)" strokeWidth="2" />
      <path d={`M${CG.x - 7} ${CG.y} A7 7 0 0 1 ${CG.x} ${CG.y - 7} L${CG.x} ${CG.y} Z M${CG.x + 7} ${CG.y} A7 7 0 0 1 ${CG.x} ${CG.y + 7} L${CG.x} ${CG.y} Z`} fill="var(--color-navy)" />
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
    <div className="@container overflow-hidden rounded-card border border-line bg-white shadow-card">
      <div className="relative bg-cloud bg-graticule-light">
        <p className="absolute left-4 top-3 font-display text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ink-muted">
          Simplified conceptual model. Not a flight simulator.
        </p>
        <svg viewBox="0 0 600 360" className="h-auto w-full" role="img" aria-label={`Airplane with force arrows. ${describeForces(state)}`}>
          <g transform={`rotate(${pathAngle} 300 178)`} style={{ transition: "transform 400ms cubic-bezier(0.22, 1, 0.36, 1)" }}>
            <line x1="420" y1="178" x2="590" y2="178" stroke="var(--color-ink-muted)" strokeWidth="2" strokeDasharray="6 7" />
            <text x="584" y="168" textAnchor="end" fontSize="13" fill="var(--color-ink-soft)" className="font-display">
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
            <legend className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">Select a force</legend>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ORDER.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected === id}
                  onClick={() => setSelected(id)}
                  className={`flex h-12 items-center justify-center gap-2 rounded-control font-display font-semibold ring-1 ring-inset transition-colors ${
                    selected === id ? "bg-navy text-cloud ring-navy" : "bg-white text-navy ring-line-strong hover:bg-mist"
                  }`}
                >
                  <span aria-hidden="true" className="h-3 w-3 rounded-full ring-2 ring-white/70" style={{ background: FORCE_INFO[id].color }} />
                  {FORCE_INFO[id].label}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="rounded-control bg-mist p-4" aria-live="polite">
            <p className="font-display text-lg font-semibold text-navy">{info.label}</p>
            <p className="mt-0.5 text-sm font-medium text-sky-ink">Direction: {info.direction}</p>
            <p className="mt-2 leading-relaxed text-ink-soft">{info.text}</p>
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
            <p role="alert" className="flex items-start gap-2 rounded-control bg-alert-soft px-4 py-3 text-sm text-navy">
              <TriangleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-alert" />
              {state.stalled
                ? `Stall: past the critical angle of attack (about ${CRITICAL_AOA}° in this model), lift drops and drag rises.`
                : "You are close to the critical angle of attack. A little more and the wing stalls."}
            </p>
          )}
          <p className="text-sm leading-relaxed text-ink-soft">{describeForces(state)}</p>
          <button
            type="button"
            onClick={() => {
              setPower(FORCES_REFERENCE.power);
              setAoa(FORCES_REFERENCE.angleOfAttack);
            }}
            className="inline-flex h-11 items-center gap-2 justify-self-start rounded-control px-3 font-display text-sm font-semibold text-sky-ink hover:bg-sky-soft"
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
        <label htmlFor={id} className="font-display text-sm font-semibold text-navy">
          {label}
        </label>
        <span className="font-mono text-sm font-bold text-navy tabular">{display}</span>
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
        className="mt-2 h-11 w-full cursor-pointer accent-[var(--color-sky)]"
      />
      <div className="flex justify-between text-xs text-ink-muted" aria-hidden="true">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
    </div>
  );
}

function Readout({ label, value, tone, icon: Icon }) {
  return (
    <div className={`rounded-control px-4 py-3 ring-1 ring-inset ${tone === "ok" ? "bg-success-soft ring-success/30" : "bg-sky-soft ring-sky/40"}`}>
      <p className="text-xs text-ink-soft">{label}</p>
      <p className="mt-0.5 flex items-center gap-1.5 font-display text-lg font-semibold text-navy">
        {Icon && <Icon aria-hidden="true" className="h-4 w-4" />}
        {value}
      </p>
    </div>
  );
}
