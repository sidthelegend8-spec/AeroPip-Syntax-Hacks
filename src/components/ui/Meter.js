/** How far along something is. `label` is for screen readers. */
export function Meter({ value, max, label, className = "" }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className={`h-2.5 overflow-hidden rounded-chip bg-well shadow-sunk ${className}`}>
      <div className="h-full origin-left rounded-chip bg-sign transition-transform duration-300 ease-out-soft motion-reduce:transition-none" style={{ transform: `scaleX(${max ? value / max : 0})` }} />
    </div>
  );
}
