// Progress bar and instrument-style progress ring.

const tones = {
  sky: "bg-sign",
  success: "bg-good",
  amber: "bg-warn",
};

export function ProgressBar({ value, max = 100, label, tone = "sky", className = "", trackClassName = "bg-well", size = "md" }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const height = size === "sm" ? "h-1.5" : size === "lg" ? "h-3" : "h-2.5";
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      className={`${height} w-full overflow-hidden rounded-[0.375rem] ${trackClassName} ${className}`}
    >
      <div
        className={`h-full ${tones[tone]} transition-[width] duration-700 ease-out-soft`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

const ringColors = {
  sky: "var(--color-sign)",
  success: "var(--color-good)",
  amber: "var(--color-warn)",
};

/** A ring styled like an instrument bezel: tick marks around a progress arc. */
export function ProgressRing({ value, max = 100, size = 96, stroke = 8, tone = "sky", label, children }) {
  const pct = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const r = (size - stroke) / 2 - 6;
  const c = 2 * Math.PI * r;
  const center = size / 2;
  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={label ?? `${Math.round(pct * 100)} percent`}
      >
        {ticks.map((deg) => {
          const major = deg % 90 === 0;
          const a = ((deg - 90) * Math.PI) / 180;
          const r1 = size / 2 - 1;
          const r2 = r1 - (major ? 5 : 3);
          return (
            <line
              key={deg}
              x1={center + r1 * Math.cos(a)}
              y1={center + r1 * Math.sin(a)}
              x2={center + r2 * Math.cos(a)}
              y2={center + r2 * Math.sin(a)}
              stroke="var(--color-edge)"
              strokeWidth={major ? 1.5 : 1}
              strokeLinecap="round"
            />
          );
        })}
        <circle cx={center} cy={center} r={r} fill="none" stroke="var(--color-well)" strokeWidth={stroke} />
        <circle
          cx={center}
          cy={center}
          r={r}
          fill="none"
          stroke={ringColors[tone]}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          transform={`rotate(-90 ${center} ${center})`}
          style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      {children && <div className="absolute inset-0 grid place-items-center text-center">{children}</div>}
    </div>
  );
}
