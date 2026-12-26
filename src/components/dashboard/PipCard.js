import { PipMood } from "@/components/brand/PipMood";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { moodWords } from "@/lib/tally/mood-words";

/** Pip's mood at the top of Learn, with the one thing that changes it. `streak` is the streak today would keep, or 0. */
export function PipCard({ mood, streak }) {
  const { title, line, picture } = moodWords(mood, streak);
  const asks = mood.mood !== "flying" && mood.mood !== "awake";
  return (
    <Card as="section" aria-labelledby="pip-title" className={`grid overflow-hidden ${asks ? "sm:grid-cols-2" : "grid-cols-[2fr_3fr] sm:grid-cols-[1fr_2fr]"}`}>
      <PipMood mood={mood.mood} title={picture} className={asks ? "aspect-video sm:aspect-auto sm:min-h-52" : "min-h-28"} />
      <div className={`flex flex-col justify-center ${asks ? "p-5 sm:p-6" : "px-4 py-3 sm:px-6"}`}>
        <h2 id="pip-title" className="text-lg font-semibold text-ink">
          {title}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-soft">{line}</p>
        {asks && (
          <Button href="/preflight" variant="dark" block className="mt-4">
            Answer today&apos;s question
          </Button>
        )}
      </div>
    </Card>
  );
}
