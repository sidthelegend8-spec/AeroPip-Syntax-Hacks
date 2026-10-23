import Link from "next/link";

/** Contrail mark: a swept aircraft trailing two vapour lines that curve like a flight path. */
export function LogoMark({ className = "h-8 w-8", tone = "light" }) {
  const trail = tone === "light" ? "var(--color-cloud)" : "var(--color-navy)";
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill={tone === "light" ? "rgb(244 247 250 / 0.08)" : "var(--color-navy)"} />
      <path d="M6 30 C 14 30, 20 24, 26 15" fill="none" stroke={tone === "light" ? trail : "var(--color-cloud)"} strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M6 34 C 15 34, 22 27, 28.5 18" fill="none" stroke="var(--color-sky)" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M24.5 13.2 L33.5 6.5 L31.2 16.4 L28.6 15.2 L27.2 19.6 L25.6 18.1 L26.4 14.4 Z"
        fill="var(--color-amber)"
      />
    </svg>
  );
}

export function Logo({ href = "/", tone = "light", className = "" }) {
  const text = tone === "light" ? "text-cloud" : "text-navy";
  return (
    <Link href={href} className={`inline-flex items-center gap-2.5 rounded-lg ${className}`} aria-label="Contrail home">
      <LogoMark tone={tone} />
      <span className={`font-display text-[1.35rem] font-bold uppercase tracking-[0.12em] ${text}`}>Contrail</span>
    </Link>
  );
}
