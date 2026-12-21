"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { SiteAccountButton } from "@/components/auth/AccountControls";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";

const LINKS = [
  { href: "/curriculum", label: "Curriculum" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/lab", label: "Labs" },
];

const isCurrent = (pathname, href) => pathname === href || (href === "/lab" && pathname?.startsWith("/lab/"));

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy/90 text-cloud backdrop-blur-md">
      <a href="#main" className="sr-only z-50 rounded-lg bg-sky px-4 py-2 text-navy focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isCurrent(pathname, l.href) ? "page" : undefined}
              className="rounded-lg px-3 py-2 font-display text-[0.95rem] font-semibold tracking-wide text-cloud/80 transition-colors hover:bg-white/8 hover:text-cloud aria-[current=page]:text-sky"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <SiteAccountButton />
          </div>
          <Button href="/learn" size="sm" className="hidden sm:inline-flex">
            Start learning
          </Button>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-lg text-cloud hover:bg-white/10 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X aria-hidden="true" className="h-6 w-6" /> : <Menu aria-hidden="true" className="h-6 w-6" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-white/10 px-4 pb-5 pt-2 md:hidden">
          <ul className="grid gap-1">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className="flex h-12 items-center rounded-lg px-3 font-display text-lg font-semibold text-cloud/90 hover:bg-white/8">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 grid gap-2">
            <Button href="/learn" block onClick={() => setOpen(false)}>
              Start learning
            </Button>
            <SiteAccountButton block onNavigate={() => setOpen(false)} />
          </div>
        </nav>
      )}
    </header>
  );
}
