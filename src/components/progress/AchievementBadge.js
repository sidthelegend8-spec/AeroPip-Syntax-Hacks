import { Award, CalendarCheck, CloudSun, Compass, Flame, Gauge, Layers, Lock, Map as MapIcon, Plane, PlaneTakeoff, RotateCcw, Scale, Target } from "lucide-react";

const ICONS = {
  "plane-takeoff": PlaneTakeoff,
  plane: Plane,
  compass: Compass,
  flame: Flame,
  "calendar-check": CalendarCheck,
  target: Target,
  gauge: Gauge,
  "rotate-ccw": RotateCcw,
  award: Award,
  map: MapIcon,
  layers: Layers,
  "cloud-sun": CloudSun,
  scale: Scale,
};

/** Hexagonal, instrument-styled badge. Locked badges are outlined with a lock. */
export function AchievementBadge({ achievement, size = "md" }) {
  const unlocked = Boolean(achievement.unlockedAt);
  const Icon = unlocked ? (ICONS[achievement.icon] ?? Award) : Lock;
  const dim = size === "sm" ? "h-12 w-12" : size === "lg" ? "h-20 w-20" : "h-14 w-14";
  const icon = size === "sm" ? "h-5 w-5" : size === "lg" ? "h-8 w-8" : "h-6 w-6";
  return (
    <span className={`relative grid shrink-0 place-items-center ${dim}`} aria-hidden="true">
      <svg viewBox="0 0 56 56" className="absolute inset-0 h-full w-full">
        <path
          d="M28 3 L49.6 15.5 L49.6 40.5 L28 53 L6.4 40.5 L6.4 15.5 Z"
          fill={unlocked ? "var(--color-navy)" : "var(--color-mist)"}
          stroke={unlocked ? "var(--color-amber)" : "var(--color-line-strong)"}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
      <Icon className={`relative ${icon} ${unlocked ? "text-amber" : "text-ink-muted"}`} />
    </span>
  );
}
