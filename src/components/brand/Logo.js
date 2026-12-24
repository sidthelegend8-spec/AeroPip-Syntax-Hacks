import Link from "next/link";
import { MARK } from "@/components/brand/mark";

/** PilotPip mark: an airplane trailing two vapour lines that curve like a flight path. */
export function LogoMark({ className = "h-8 w-8" }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="8" fill="var(--color-key)" />
      <path d={MARK.upperTrail} fill="none" stroke="var(--color-muted)" strokeWidth="2.4" strokeLinecap="round" />
      <path d={MARK.lowerTrail} fill="none" stroke="var(--color-ink)" strokeWidth="2.4" strokeLinecap="round" />
      <path d={MARK.airplane} fill="var(--color-sign)" />
    </svg>
  );
}

export function Logo({ href = "/", className = "" }) {
  return (
    <Link href={href} className={`inline-flex items-center gap-2.5 rounded-button ${className}`} aria-label="PilotPip home">
      <LogoMark />
      <span className="text-[1.35rem] font-semibold tracking-[-0.02em] text-ink">PilotPip</span>
    </Link>
  );
}
