import Image from "next/image";
import { FlightPlan } from "@/components/site/FlightPlan";
import { HeroCall } from "@/components/site/HeroCall";
import { ArrowRight } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { VOICE_BYTES } from "@/lib/voice/model.mjs";
import pip from "../../public/pip/moods/v1/flying.webp";

export default function HomePage() {
  return (
    <>
      <section className="border-b border-hair bg-rail">
        <div className="mx-auto grid max-w-6xl items-center gap-x-12 gap-y-10 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <h1 className="text-[2.6rem] font-semibold leading-[1.05] sm:text-6xl">Practice the radio call before anyone is listening.</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-soft sm:text-xl">
              Say the call out loud. An AI on your own device listens, marks every part, and the controller answers. No account, no cost, and your voice stays with you.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button size="lg" href="/radio/first-call">
                Make your first radio call <ArrowRight />
              </Button>
              <Button size="lg" look="ghost" href="/how-it-works" className="max-sm:-ml-6">
                How it works
              </Button>
            </div>
          </div>
          <HeroCall />
        </div>
      </section>

      <section aria-labelledby="flight" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <h2 id="flight" className="max-w-2xl text-3xl font-semibold sm:text-4xl">
          One practice flight, from the first bag to the last mistake
        </h2>
        <div className="mt-8">
          <FlightPlan />
        </div>
      </section>

      <section aria-labelledby="who" className="border-t border-hair bg-rail">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-2 md:gap-14">
          <Image src={pip} alt="Pip, a small white airplane with a yellow nose, over a runway at night" sizes="(min-width: 768px) 34rem, 100vw" className="w-full rounded-card" />
          <div>
            <h2 id="who" className="text-3xl font-semibold sm:text-4xl">
              For anyone who wants to fly one day
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-soft">
              Time in a real airplane costs money, and it is a bad place to search for words. Here you can get it wrong as often as you like, in your room or in a school club, before anyone is waiting for
              your answer.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-soft">
              No microphone, or a quiet classroom? Everything also works by tapping. The speech model is an optional download of about {Math.round(VOICE_BYTES / 1e6)} MB that happens once.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
