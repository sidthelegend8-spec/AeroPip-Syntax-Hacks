"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ClipboardCheck, FlareMark, Gauge, MessageSquare, Route, Settings, SlidersHorizontal, Wrench } from "@/components/icons";
import { AccountPanel, AccountButton } from "@/components/auth/AccountControls";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { useFlareDoor } from "@/components/flare/useFlareDoor";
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

export function StatusChips() {
  const { progress } = useProgress();
  if (!progress) return null;
  const { current } = progress.streak;
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className={CHIP}>
        <span className="sr-only">Streak: </span>
        <b className={NUMBER}>{current}</b> {current === 1 ? "day" : "days"}
      </span>
      <span className={CHIP}>
        <span className="sr-only">Total: </span>
        <b className={NUMBER}>{progress.totalXp}</b> XP
      </span>
    </div>
  );
}

const CHIP = "tabular inline-flex h-9 items-center gap-1 rounded-button bg-key px-3 font-medium text-soft shadow-card";
const NUMBER = "font-semibold text-ink";

const RAIL_ITEM = "flex h-11 items-center gap-3 rounded-[0.625rem] px-3 text-[0.95rem] font-medium transition-colors";

function RailLink({ item, pathname }) {
  const Icon = item.icon;
  const active = isActive(pathname, item.href);
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`${RAIL_ITEM} ${
        active ? "bg-key text-ink shadow-card" : "text-soft hover:bg-key/60 hover:text-ink"
      }`}
    >
      <Icon className={`h-5 w-5 ${active ? "text-sign" : ""}`} />
      {item.label}
    </Link>
  );
}

export function AppShell({ children }) {
  const pathname = usePathname();
  const { isOpen, toggleFlare, panel } = useFlareDoor();
  return (
    <div className="flex min-h-dvh flex-1 bg-ground">
      <a href="#app-main" className="sr-only z-50 rounded-lg bg-card px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>

      <aside className="sticky top-(--strip) hidden h-[calc(100dvh-var(--strip))] w-64 shrink-0 flex-col overflow-y-auto border-r border-hair bg-rail px-5 py-6 [scrollbar-color:var(--color-edge)_transparent] [scrollbar-width:thin] lg:flex">
        <Logo href="/learn" />
        <nav aria-label="App" className="mt-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            {LEARNING_NAV.map((item) => (
              <RailLink key={item.href} item={item} pathname={pathname} />
            ))}
            <button type="button" onClick={toggleFlare} aria-haspopup="dialog" aria-expanded={isOpen} className={`${RAIL_ITEM} ${isOpen ? "bg-key/60 text-ink" : "text-soft"} hover:bg-key/60 hover:text-ink`}>
              <FlareMark className={`h-5 w-5 ${isOpen ? "text-sign" : ""}`} />
              Ask Flare
            </button>
          </div>
          <div>
            <p className="px-3 text-sm font-medium text-muted">Tools</p>
            <div className="mt-2 flex flex-col gap-1">
              {TOOLS_NAV.map((item) => (
                <RailLink key={item.href} item={item} pathname={pathname} />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <RailLink item={SETTINGS_NAV} pathname={pathname} />
            <FeedbackTrigger className={`${RAIL_ITEM} text-soft hover:bg-key hover:text-ink`}>
              <MessageSquare aria-hidden="true" className="h-5 w-5" />
              Send feedback
            </FeedbackTrigger>
          </div>
        </nav>
        <div className="mt-auto grid gap-3 pt-6">
          <div className="rounded-control bg-well p-4 shadow-sunk">
            <p className="font-display text-sm font-medium text-muted">Today</p>
            <div className="mt-3">
              <StatusChips />
            </div>
          </div>
          <AccountPanel />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-(--strip) z-30 flex h-16 items-center justify-between gap-3 border-b border-hair bg-ground px-4 lg:hidden">
          <Link href="/learn" aria-label="PilotPip, go to Learn" className="rounded-lg">
            <LogoMark className="h-9 w-9" />
          </Link>
          <div className="flex items-center gap-2">
            <StatusChips />
            <AccountButton />
            <Link
              href="/settings"
              aria-label="Settings"
              aria-current={isActive(pathname, "/settings") ? "page" : undefined}
              className="grid h-10 w-10 place-items-center rounded-button text-soft hover:bg-key aria-[current=page]:bg-sign aria-[current=page]:text-on-sign"
            >
              <Settings aria-hidden="true" className="h-5 w-5" />
            </Link>
          </div>
        </header>

        <main id="app-main" className="flex-1 pb-40 lg:pb-12">
          <ProgressGate>{children}</ProgressGate>
        </main>

        <button
          type="button"
          onClick={toggleFlare}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-label="Ask Flare"
          className={`fixed bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+4.75rem)] right-4 z-30 flex h-12 items-center gap-2 rounded-button bg-key px-3.5 text-sm font-semibold text-ink shadow-lift transition-transform active:translate-y-0.5 lg:hidden ${isOpen ? "invisible" : ""}`}
        >
          <FlareMark className="h-5 w-5 text-sign" /> Flare
        </button>

        <nav aria-label="App" className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-6 lg:hidden">
          <ul className="mx-auto grid max-w-lg grid-cols-5 rounded-card bg-key px-1 shadow-lift">
            {MOBILE_NAV.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`flex h-16 flex-col items-center justify-center gap-1 text-[0.7rem] font-medium ${active ? "text-ink" : "text-soft"}`}
                  >
                    <span className={`grid h-8 w-11 place-items-center rounded-[0.5625rem] transition-colors ${active ? "bg-sign text-on-sign" : ""}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      {panel}
    </div>
  );
}
