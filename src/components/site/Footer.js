import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-hair bg-rail">
      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-8 text-sm leading-relaxed text-soft sm:px-6 md:grid-cols-[1fr_auto] md:gap-12">
        <p className="max-w-2xl">
          For learning only. The airports, call signs and airplane numbers are made up. Never send practice calls on a real radio, and never plan a real flight with AeroPip. It is not
          connected to or approved by the FAA.
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
          <li>
            <Link href="/guide" className="inline-flex min-h-11 items-center hover:text-ink">
              Radio guide
            </Link>
          </li>
          <li>
            <Link href="/how-it-works" className="inline-flex min-h-11 items-center hover:text-ink">
              How it works
            </Link>
          </li>
          <li>
            <a href="https://pilotpip.com" className="inline-flex min-h-11 items-center hover:text-ink">
              PilotPip, the full course
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
