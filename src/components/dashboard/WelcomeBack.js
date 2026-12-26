import { PipMood } from "@/components/brand/PipMood";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { moodWords } from "@/lib/tally/mood-words";

/** The top of Learn after a week or more away: nothing was lost, and an easy way back in. */
export function WelcomeBack({ mood, name, stage, lessons, longest, next }) {
  const { title, line, picture } = moodWords(mood);
  const kept = [
    ["Pip's stage", stage],
    ["Lessons done", lessons],
    ["Longest streak", `${longest} day${longest === 1 ? "" : "s"}`],
  ];
  return (
    <Card as="section" aria-labelledby="back-title" className="grid overflow-hidden md:grid-cols-2">
      <PipMood mood={mood.mood} title={picture} className="aspect-video md:aspect-auto" />
      <div className="p-5 sm:p-7">
        <h1 id="back-title" className="text-3xl font-semibold text-ink">
          {title}
          {name ? `, ${name}` : ""}
        </h1>
        <p className="mt-2 leading-relaxed text-soft">{line}</p>
        <dl className="mt-4 divide-y divide-hair border-y border-hair">
          {kept.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-4 py-2">
              <dt className="text-soft">{label}</dt>
              <dd className="tabular font-semibold text-ink">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-muted">Three easy questions wake Pip up. About a minute.</p>
        <div className="mt-3 grid gap-3">
          <Button href="/preflight" size="lg" block>
            Wake Pip up
          </Button>
          <Button href={next.href} size="lg" variant="secondary" block>
            {next.label}
          </Button>
        </div>
      </div>
    </Card>
  );
}
