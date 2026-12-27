"use client";

import Link from "next/link";
import { ArrowRight, Check } from "@/components/icons";
import { useLogbook } from "@/components/use-logbook";

const LEGS = [
  {
    href: "/load",
    title: "Load",
    text: "Three flights that start out unsafe. Move the people, the bags and the fuel until the balance is right for takeoff and for landing.",
    progress: (book) => [Object.keys(book.trips).length, 3, "flights loaded"],
  },
  {
    href: "/radio",
    title: "Talk",
    text: "Hold the button and make the call. The AI writes down what you said, every part gets marked, and the controller answers you.",
    progress: (book) => [Object.keys(book.missions).length, 6, "missions flown"],
  },
  {
    href: "/debrief",
    title: "Debrief",
    text: "See what you keep getting wrong and where to practice it. Then ask Flare, a helper that only quotes the lessons and your own logbook.",
    progress: (book) => [book.calls.length + book.answers.length, null, "answers looked at"],
  },
];

/** The three parts of a practice flight along a taxi line, with how far you are. */
export function FlightPlan() {
  const book = useLogbook();
  return (
    <ol className="grid gap-3">
      {LEGS.map(({ href, title, text, progress }, i) => {
        const [done, all, what] = progress(book);
        return (
          <li key={href} className="relative before:absolute before:-bottom-7 before:left-[1.6875rem] before:top-10 before:border-l-[3px] before:border-dashed before:border-sign last:before:hidden sm:before:left-[2.1875rem]">
            <Link href={href} className="group flex items-start gap-4 rounded-card p-3 transition-colors hover:bg-card sm:gap-7 sm:p-5">
              <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-chip bg-sign font-mono text-lg font-bold text-on-sign">{done === all ? <Check className="h-4 w-4" /> : i + 1}</span>
              <span className="grid flex-1 gap-1 md:grid-cols-[11rem_1fr_9rem] md:items-baseline md:gap-6">
                <span className="text-3xl font-semibold tracking-tight">{title}</span>
                <span className="text-lg leading-relaxed text-soft">{text}</span>
                <span className="text-sm text-muted tabular md:text-right">
                  {done}
                  {all && ` of ${all}`} {what}
                </span>
              </span>
              <ArrowRight className="mt-1.5 hidden h-6 w-6 text-link transition-transform group-hover:translate-x-1 motion-reduce:transition-none sm:block" />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
