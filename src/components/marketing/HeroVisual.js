"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Flame, Zap } from "lucide-react";
import { Diagram } from "@/components/diagrams";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

const ROUTE = "M60 330 C 140 330, 170 250, 230 228 S 330 200, 360 150 S 430 80, 500 70";
const WAYPOINTS = [
  [60, 330, "Four forces"],
  [230, 228, "Instruments"],
  [360, 150, "Charts"],
  [496, 74, "Wind and fuel"],
];

/** Hero illustration: a route across a chart grid with lessons as waypoints. */
export function HeroVisual() {
  const reduce = useReducedMotion();
  const staticPlane = usePrefersReducedMotion();
  return (
    <div className="relative mx-auto w-full max-w-[34rem]">
      <div className="glass-dark relative overflow-hidden rounded-[1.75rem] ring-1 ring-inset ring-white/12">
        <svg viewBox="0 0 560 400" className="block h-auto w-full" role="img" aria-label="A flight route across a chart grid, with lessons shown as waypoints along the way.">
          <defs>
            <pattern id="hero-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M40 0 H0 V40" fill="none" stroke="rgb(244 247 250 / 0.07)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="560" height="400" fill="url(#hero-grid)" />
          {[120, 200, 280].map((r) => (
            <circle key={r} cx="470" cy="330" r={r} fill="none" stroke="rgb(70 184 255 / 0.08)" strokeWidth="1.5" />
          ))}
          <path d={ROUTE} fill="none" stroke="rgb(244 247 250 / 0.18)" strokeWidth="2.5" strokeDasharray="3 9" strokeLinecap="round" />
          <motion.path
            d={ROUTE}
            fill="none"
            stroke="var(--color-sky)"
            strokeWidth="3.5"
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          />
          {WAYPOINTS.map(([x, y, label], i) => (
            <g key={label}>
              <motion.circle
                cx={x}
                cy={y}
                r="9"
                fill="var(--color-navy)"
                stroke={i === WAYPOINTS.length - 1 ? "var(--color-amber)" : "var(--color-sky)"}
                strokeWidth="3"
                initial={reduce ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: reduce ? 0 : 0.4 + i * 0.45, type: "spring", stiffness: 300, damping: 18 }}
                style={{ transformOrigin: `${x}px ${y}px` }}
              />
              <text
                x={i === WAYPOINTS.length - 1 ? x - 14 : x + 16}
                y={i === WAYPOINTS.length - 1 ? y - 16 : y + 5}
                textAnchor={i === WAYPOINTS.length - 1 ? "end" : "start"}
                fontSize="14"
                fontWeight="600"
                fill="rgb(244 247 250 / 0.85)"
                className="font-display"
              >
                {label}
              </text>
            </g>
          ))}
          <g transform={staticPlane ? "translate(300 182) rotate(-35)" : undefined}>
            {!staticPlane && <animateMotion dur="14s" repeatCount="indefinite" rotate="auto" path={ROUTE} />}
            <path
              d="M0 -12 L2.6 -3 L13 2 L13 5 L2.4 2.2 L2.2 9 L6 11.5 L6 13.5 L0 12.5 L-6 13.5 L-6 11.5 L-2.2 9 L-2.4 2.2 L-13 5 L-13 2 L-2.6 -3 Z"
              fill="var(--color-amber)"
              transform="rotate(90)"
            />
          </g>
          <text x="24" y="34" fontSize="12" fontWeight="700" letterSpacing="2" fill="rgb(244 247 250 / 0.5)" className="font-display">
            YOUR ROUTE
          </text>
        </svg>
      </div>

      <div className="absolute -bottom-8 -right-2 w-36 rounded-card bg-navy p-2.5 shadow-lift ring-1 ring-white/10 sm:-right-6 sm:w-44">
        <Diagram name="attitude-indicator" props={{ pitch: 4, bank: 15 }} alt="Attitude indicator showing a gentle climbing turn to the right." />
        <p className="mt-1.5 text-center font-display text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-cloud/70">Read the instruments</p>
      </div>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduce ? 0 : 2.1 }}
        className="absolute -top-4 right-3 flex items-center gap-2 rounded-full bg-amber px-4 py-2 font-mono text-sm font-bold text-navy shadow-lift sm:-right-4"
      >
        <Zap aria-hidden="true" className="h-4 w-4" /> +25 XP
      </motion.div>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduce ? 0 : 2.4 }}
        className="absolute -bottom-4 left-4 flex items-center gap-2 rounded-full bg-white px-4 py-2 font-display text-sm font-semibold text-navy shadow-lift"
      >
        <Flame aria-hidden="true" className="h-4 w-4 text-amber-ink" /> Daily goal reached
      </motion.div>
    </div>
  );
}
