"use client";

export function Switch({ checked, onChange, label, description, id }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start justify-between gap-6 py-3">
      <span>
        <span className="block font-medium text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-sm text-soft">{description}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          id={id}
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="h-9 w-16 rounded-full bg-well shadow-sunk transition-colors duration-200 peer-checked:bg-sign peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-link" />
        <span className="bg-knob absolute left-1 top-1 h-7 w-7 rounded-full transition-transform duration-250 ease-pop peer-checked:translate-x-7 peer-checked:rotate-180 peer-checked:[--knob:#24272a]" />
      </span>
    </label>
  );
}
