"use client";

import { useState } from "react";
import { PipOn } from "@/components/brand/Tally";

const PIP = 46; // px, nose to tail

/** Progress through a lesson or a practice set, drawn as a taxiway. Pip rolls forward along the line after every answer. */
export function TaxiBar({ value, max, label, stage = 2 }) {
  const share = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const [first] = useState(value);
  const rolling = value !== first;
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(value, max)} className="@container relative h-11 min-w-0 flex-1" style={{ "--share": share }}>
      <div className="absolute inset-x-0 bottom-1.5 h-3 overflow-hidden rounded-[0.375rem] bg-well shadow-sunk">
        <div className="absolute inset-x-2 top-[5px] h-0.5 bg-[repeating-linear-gradient(90deg,var(--color-edge)_0_9px,transparent_9px_18px)]" />
        <div
          className="absolute inset-0 origin-left bg-sign transition-transform duration-560 ease-move"
          style={{ transform: share === 0 ? "scaleX(0)" : share === 1 ? "none" : `scaleX(calc(var(--share) + ${0.03 * (1 - share)}))` }}
        />
      </div>
      {/* 100cqw is the width of the bar. Pip travels one Pip less than that, so it stays whole at both ends. */}
      <div className="absolute bottom-[0.9rem] left-0 transition-transform duration-560 ease-move" style={{ width: PIP, transform: `translateX(calc(var(--share) * (100cqw - ${PIP}px)))` }}>
        <svg key={value} viewBox="0 0 230 116" aria-hidden="true" className={`block w-full overflow-visible ${rolling ? "animate-pip-roll" : ""}`}>
          <PipOn stage={stage} x={115} y={114} turning={rolling ? "animate-prop-roll" : ""} />
        </svg>
      </div>
    </div>
  );
}
