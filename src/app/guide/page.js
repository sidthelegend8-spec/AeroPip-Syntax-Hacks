import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Page } from "@/components/ui/Page";
import { RichText } from "@/components/ui/RichText";
import { MISSIONS } from "@/content/radio";
import { GUIDE } from "@/content/radio/guide";

export const metadata = { title: "Radio guide", description: "What to say on the radio, and why, in plain words." };

const titleOf = (id) => MISSIONS.find((m) => m.id === id).title;

export default function GuidePage() {
  return (
    <Page title="Radio guide" intro="What to say, and why, in plain words. Each part names the FAA page it comes from.">
      <div className="grid gap-10 lg:grid-cols-[16rem_1fr] lg:gap-14">
        <nav aria-label="On this page" className="lg:sticky lg:top-6 lg:self-start">
          <ul className="flex flex-wrap gap-2 lg:grid lg:gap-0">
            {GUIDE.map(({ id, title }) => (
              <li key={id}>
                <Link href={`#${id}`} className="inline-flex min-h-11 items-center rounded-button bg-card px-3 text-sm font-semibold leading-snug text-soft shadow-card hover:text-ink lg:bg-transparent lg:shadow-none">
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-2xl divide-y divide-hair">
          {GUIDE.map(({ id, title, text, mission, source }) => (
            <section key={id} id={id} className="scroll-mt-4 py-7 first:pt-0 target:[&_h2]:text-link">
              <h2 className="text-2xl font-semibold">{title}</h2>
              <div className="mt-3 grid gap-3 text-lg leading-relaxed text-soft">
                {text.map((part) => (
                  <RichText key={part} text={part} />
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                {mission && (
                  <Button look="secondary" size="sm" href={`/radio/${mission}`}>
                    Practice: {titleOf(mission)}
                  </Button>
                )}
                <p className="text-sm text-muted">{source}</p>
              </div>
            </section>
          ))}
        </div>
      </div>
    </Page>
  );
}
