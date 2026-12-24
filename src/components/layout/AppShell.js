"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ClipboardCheck, Flame, Gauge, MessageSquare, Route, Settings, SlidersHorizontal, Wrench, Zap } from "lucide-react";
import { AccountPanel, AccountButton } from "@/components/auth/AccountControls";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { LABS } from "@/components/lab/labs";
import { useProgress } from "@/components/providers/ProgressProvider";
import { FeedbackTrigger } from "@/components/reports/ReportButtons";
import { ProgressGate } from "./ProgressGate";

const LEARNING_NAV = [
  { href: "/learn", label: "Learn", icon: Route },
  { href: "/lessons", label: "Curriculum", icon: BookOpen },
  { href: "/practice", label: "Practice", icon: ClipboardCheck },
  { href: "/progress", label: "Progress", icon: Gauge },
];

const TOOLS_NAV = LABS.map((lab) => ({ href: `/tools/${lab.slug}`, label: lab.title, icon: lab.icon }));

const SETTINGS_NAV = { href: "/settings", label: "Settings", icon: SlidersHorizontal };

// Mobile has room for five tabs; settings and the account live in the top bar.
const MOBILE_NAV = [
  LEARNING_NAV[0],
  LEARNING_NAV[1],
  LEARNING_NAV[2],
  { href: "/tools", label: "Tools", icon: Wrench },
  LEARNING_NAV[3],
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

const RAIL_ITEM = "flex h-11 items-center gap-3 rounded-control px-4 font-display text-[0.95rem] font-semibold tracking-wide transition-colors";

function RailLink({ item, pathname }) {
  const Icon = item.icon;
  const active = isActive(pathname, item.href);
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`${RAIL_ITEM} ${
        active ? "bg-sky text-navy" : "text-cloud/75 hover:bg-white/8 hover:text-cloud"
      }`}
    >
      <Icon aria-hidden="true" className="h-5 w-5" />
      {item.label}
    </Link>
  );
}

export function AppShell({ children }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-dvh flex-1 bg-cloud">
      <a href="#app-main" className="sr-only z-50 rounded-lg bg-navy px-4 py-2 text-cloud focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col overflow-y-auto bg-navy bg-graticule px-5 py-6 [scrollbar-color:rgb(255_255_255/0.2)_transparent] [scrollbar-width:thin] lg:flex">
        <Logo href="/learn" />
        <nav aria-label="App" className="mt-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            {LEARNING_NAV.map((item) => (
              <RailLink key={item.href} item={item} pathname={pathname} />
            ))}
          </div>
          <div>
            <p className="px-4 font-display text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-cloud/45">Tools</p>
            <div className="mt-2 flex flex-col gap-1">
              {TOOLS_NAV.map((item) => (
                <RailLink key={item.href} item={item} pathname={pathname} />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <RailLink item={SETTINGS_NAV} pathname={pathname} />
            <FeedbackTrigger className={`${RAIL_ITEM} text-cloud/75 hover:bg-white/8 hover:text-cloud`}>
              <MessageSquare aria-hidden="true" className="h-5 w-5" />
              Send feedback
            </FeedbackTrigger>
          </div>
        </nav>
        <div className="mt-auto grid gap-3 pt-6">
          <div className="rounded-card bg-white/5 p-4 ring-1 ring-inset ring-white/10">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-cloud/60">Today</p>
            <div className="mt-3">
              <StatusChips dark />
            </div>
          </div>
          <AccountPanel />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-cloud/85 px-4 backdrop-blur lg:hidden">
          <Link href="/learn" aria-label="PilotPip, go to Learn" className="rounded-lg">
            <LogoMark tone="dark" className="h-9 w-9" />
          </Link>
          <div className="flex items-center gap-2">
            <StatusChips />
            <AccountButton />
            <Link
              href="/settings"
              aria-label="Settings"
              aria-current={isActive(pathname, "/settings") ? "page" : undefined}
              className="grid h-10 w-10 place-items-center rounded-full text-ink-soft hover:bg-mist aria-[current=page]:bg-sky aria-[current=page]:text-navy"
            >
              <Settings aria-hidden="true" className="h-5 w-5" />
            </Link>
          </div>
        </header>

        <main id="app-main" className="flex-1 pb-28 lg:pb-12">
          <ProgressGate>{children}</ProgressGate>
        </main>

        <nav aria-label="App" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-safe backdrop-blur lg:hidden">
          <ul className="mx-auto grid max-w-lg grid-cols-5">
            {MOBILE_NAV.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`flex h-16 flex-col items-center justify-center gap-1 font-display text-[0.7rem] font-semibold tracking-wide ${
                      active ? "text-navy" : "text-ink-muted"
                    }`}
                  >
                    <span className={`grid h-8 w-11 place-items-center rounded-full transition-colors ${active ? "bg-sky" : ""}`}>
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
