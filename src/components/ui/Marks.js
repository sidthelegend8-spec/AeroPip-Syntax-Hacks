/** A tick or a cross that draws itself once when it appears. */
export function DrawnMark({ right, className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="3.4">
      <path pathLength="1" d={right ? "M4.5 12.5l5 5L19.5 7" : "M6 6l12 12M18 6L6 18"} className="animate-tick" />
    </svg>
  );
}

/** Taxiway dashes rolling past, inside a button that is busy. */
export function RollingDashes({ className = "" }) {
  return (
    <svg viewBox="0 0 26 24" aria-hidden="true" className={`h-5 w-[1.625rem] ${className}`} fill="none" stroke="currentColor" strokeWidth="3.5">
      <path d="M1 12H25" strokeDasharray="5 3" className="animate-dashes" />
    </svg>
  );
}
