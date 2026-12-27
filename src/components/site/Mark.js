/** AeroPip's mark: a small airplane that is talking. The same drawing as src/app/icon.svg. */
export function Mark({ className = "h-9 w-9" }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect width="32" height="32" rx="7" fill="var(--color-sign)" />
      <g fill="none" stroke="var(--color-on-sign)" strokeWidth="2.6" strokeLinecap="round">
        <path d="M18.6 8.2a5.4 5.4 0 0 1 5.2 5.2" />
        <path d="M19.2 3.9a9.2 9.2 0 0 1 8.9 8.9" />
      </g>
      <path
        transform="translate(12.7 19.3) rotate(45) scale(.92)"
        fill="var(--color-on-sign)"
        d="M0-10.5c1.15 0 1.9 1.35 1.9 3.1v2.8L10.3.3v2.9L1.9 1.2l-.45 4.3 2.85 2v2L0 8.5l-4.3 1v-2l2.85-2-.45-4.3-8.4 2V.3l8.4-4.9v-2.8c0-1.75.75-3.1 1.9-3.1z"
      />
    </svg>
  );
}
