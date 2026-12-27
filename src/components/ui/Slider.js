/** `value` in words belongs in `shown`. `children` is a line of help under the track. */
export function Slider({ id, label, value, min = 0, max, step = 1, onChange, shown, children }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-sm font-bold tabular">
          {shown}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={shown}
        aria-describedby={children ? `${id}-help` : undefined}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ "--fill": (value - min) / (max - min) }}
        className="mt-1 h-11 w-full cursor-pointer"
      />
      {children && (
        <p id={`${id}-help`} className="text-sm text-soft">
          {children}
        </p>
      )}
    </div>
  );
}
