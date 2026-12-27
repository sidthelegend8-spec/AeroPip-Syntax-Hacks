"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mark } from "./Mark";

const PLACES = [
  { href: "/load", name: "Load" },
  { href: "/radio", name: "Talk" },
  { href: "/debrief", name: "Debrief" },
  { href: "/lessons", name: "Lessons" },
];

export function Header() {
  const path = usePathname();
  return (
    <header className="border-b border-hair bg-rail">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:m-2 focus:rounded-button focus:bg-sign focus:p-3 focus:font-semibold focus:text-on-sign">
        Skip to the page
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-4 sm:px-6">
        <Link href="/" className="flex min-h-14 items-center gap-2.5 text-lg font-semibold tracking-tight">
          <Mark /> AeroPip
        </Link>
        <Link href="/how-it-works" className="ml-auto flex min-h-11 items-center text-sm font-semibold text-soft hover:text-ink sm:order-last">
          How it works
        </Link>
        <nav aria-label="Main" className="-mx-4 w-[calc(100%+2rem)] border-t border-hair px-2 sm:mx-0 sm:w-auto sm:border-0 sm:px-0">
          <ul className="grid grid-cols-4 sm:flex sm:gap-1">
            {PLACES.map(({ href, name }) => {
              const here = path.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={here ? "page" : undefined}
                    className={`relative flex min-h-12 items-center justify-center px-3 text-[0.95rem] font-semibold sm:min-h-14 ${
                      here ? "text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-1 after:bg-sign" : "text-soft hover:text-ink"
                    }`}
                  >
                    {name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
