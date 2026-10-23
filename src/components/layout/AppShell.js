"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardCheck, Flame, Gauge, Route, SlidersHorizontal, Zap } from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { useProgress } from "@/components/providers/ProgressProvider";
import { ProgressGate } from "./ProgressGate";

export const APP_NAV = [
  { href: "/learn", label: "Learn", icon: Route },
  { href: "/practice", label: "Practice", icon: ClipboardCheck },
  { href: "/progress", label: "Progress", icon: Gauge },
  { href: "/settings", label: "Settings", icon: SlidersHorizontal },
];

function isActive(pathname, href) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function StatusChips({ dark = false }) {
  const { progress } = useProgress();
  if (!progress) return null;
  const chip = dark
    ? "bg-white/8 text-cloud ring-1 ring-inset ring-white/10"
    : "bg-white text-navy ring-1 ring-inset ring-line";
  return (
    <div className="flex items-center gap-2">
      <span
        className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-mono text-sm font-bold tabular ${chip}`}
        title={`${progress.streak.current}-day streak`}
      >
        <Flame aria-hidden="true" className={`h-4 w-4 ${progress.streak.activeToday ? "text-amber" : dark ? "text-cloud/50" : "text-ink-muted"}`} />
        <span className="sr-only">Streak:</span>
        {progress.streak.current}
      </span>
      <span className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-mono text-sm font-bold tabular ${chip}`} title="Total XP">
        <Zap aria-hidden="true" className="h-4 w-4 text-sky" />
        <span className="sr-only">Total XP:</span>
        {progress.totalXp}
      </span>
    </div>
  );
}

export function AppShell({ children }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-dvh flex-1 bg-cloud">
      <a href="#app-main" className="sr-only z-50 rounded-lg bg-navy px-4 py-2 text-cloud focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-navy bg-graticule px-5 py-6 lg:flex">
        <Logo href="/learn" />
        <nav aria-label="App" className="mt-10 flex flex-col gap-1">
          {APP_NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-12 items-center gap-3 rounded-control px-4 font-display text-[0.95rem] font-semibold tracking-wide transition-colors ${
                  active ? "bg-sky text-navy" : "text-cloud/75 hover:bg-white/8 hover:text-cloud"
                }`}
              >
                <Icon aria-hidden="true" className="h-5 w-5" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto rounded-card bg-white/5 p-4 ring-1 ring-inset ring-white/10">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-cloud/60">Today</p>
          <div className="mt-3">
            <StatusChips dark />
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-cloud/85 px-4 backdrop-blur lg:hidden">
          <Link href="/learn" aria-label="Contrail, go to Learn" className="rounded-lg">
            <LogoMark tone="dark" className="h-9 w-9" />
          </Link>
          <StatusChips />
        </header>

        <main id="app-main" className="flex-1 pb-28 lg:pb-12">
          <ProgressGate>{children}</ProgressGate>
        </main>

        <nav
          aria-label="App"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-safe backdrop-blur lg:hidden"
        >
          <ul className="mx-auto grid max-w-lg grid-cols-4">
            {APP_NAV.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`flex h-16 flex-col items-center justify-center gap-1 font-display text-xs font-semibold tracking-wide ${
                      active ? "text-navy" : "text-ink-muted"
                    }`}
                  >
                    <span className={`grid h-8 w-12 place-items-center rounded-full transition-colors ${active ? "bg-sky" : ""}`}>
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
