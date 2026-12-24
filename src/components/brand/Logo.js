import Link from "next/link";
import { MARK } from "@/components/brand/mark";

/** PilotPip mark: a swept aircraft trailing two vapour lines that curve like a flight path. */
export function LogoMark({ className = "h-8 w-8", tone = "light" }) {
  const trail = tone === "light" ? "var(--color-cloud)" : "var(--color-navy)";
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill={tone === "light" ? "rgb(244 247 250 / 0.08)" : "var(--color-navy)"} />
      <path d={MARK.upperTrail} fill="none" stroke={tone === "light" ? trail : "var(--color-cloud)"} strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" />
      <path d={MARK.lowerTrail} fill="none" stroke="var(--color-sky)" strokeWidth="2.2" strokeLinecap="round" />
      <path d={MARK.airplane} fill="var(--color-amber)" />
    </svg>
  );
}

export function Logo({ href = "/", tone = "light", className = "" }) {
  const text = tone === "light" ? "text-cloud" : "text-navy";
  return (
    <Link href={href} className={`inline-flex items-center gap-2.5 rounded-lg ${className}`} aria-label="PilotPip home">
      <LogoMark tone={tone} />
      <span className={`font-display text-[1.35rem] font-bold tracking-[0.01em] ${text}`}>PilotPip</span>
    </Link>
  );
}
