import Link from "next/link";
import { Compass } from "lucide-react";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="grid min-h-dvh flex-1 place-items-center bg-navy bg-graticule px-4 text-cloud">
      <div className="max-w-md text-center">
        <Compass aria-hidden="true" className="mx-auto h-12 w-12 text-sky" />
        <p className="mt-6 font-mono text-sm font-bold text-amber">404</p>
        <h1 className="mt-2 text-3xl font-semibold">Off course</h1>
        <p className="mt-3 text-cloud/75">We couldn&apos;t find that page. It may have moved, or the link may be mistyped.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="inline-flex h-12 items-center justify-center rounded-control bg-sky px-5 font-display font-semibold text-navy">
            Back to home
          </Link>
          <Link href="/curriculum" className="inline-flex h-12 items-center justify-center rounded-control px-5 font-display font-semibold text-cloud ring-1 ring-inset ring-white/25">
            Browse the curriculum
          </Link>
        </div>
      </div>
    </main>
  );
}
