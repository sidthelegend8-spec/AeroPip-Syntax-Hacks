import { CALL_HOURS } from "@/lib/calls/hours";

/** 4 PM or 7 PM, side by side. */
export function HourChoice({ name, hour, onChange, disabled }) {
  return (
    <fieldset disabled={disabled}>
      <legend className="sr-only">When Pip calls</legend>
      <div className="grid grid-cols-2 gap-3">
        {CALL_HOURS.map((h) => (
          <label
            key={h.hour}
            className={`cursor-pointer rounded-control bg-key px-4 py-3 ring-inset transition-colors has-focus-visible:outline-3 has-focus-visible:outline-link ${
              hour === h.hour ? "ring-2 ring-sign" : "shadow-card hover:bg-shape"
            }`}
          >
            <span className="block font-semibold text-ink">{h.label}</span>
            <span className="block text-sm text-soft">{h.hint}</span>
            <input type="radio" name={name} className="sr-only" checked={hour === h.hour} onChange={() => onChange(h.hour)} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
