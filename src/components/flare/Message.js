import Link from "next/link";
import { BookOpen } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { Words, pace } from "./Words";

function Source({ title, from, sections, href }) {
  return (
    <Link href={href} className="flex min-h-11 items-start gap-3 rounded-control bg-key px-4 py-3 shadow-card hover:bg-shape">
      <BookOpen className="mt-0.5 h-5 w-5 text-link" />
      <span className="leading-snug">
        <span className="block font-semibold">{title}</span>
        <span className="text-sm text-soft">
          {from}
          {sections.length > 0 && `: ${sections.join(", ")}`}
        </span>
      </span>
    </Link>
  );
}

/** One message of the chat. An answer comes in word by word, then where it is from. */
export function Message({ message }) {
  if (message.from === "you") {
    return (
      <p className="flare-sent ml-8 justify-self-end whitespace-pre-wrap rounded-control bg-key px-4 py-2.5 wrap-anywhere shadow-card">
        <span className="sr-only">You: </span>
        {message.text}
      </p>
    );
  }
  const { text, note, sources = [], links } = message;
  const read = pace(text).total; // ms until the last word
  const rise = (ms) => ({ className: "flare-rise", style: { "--at": read + ms } });
  return (
    <article aria-label="Flare" className="grid gap-3">
      <div className="grid gap-2 leading-relaxed text-soft wrap-anywhere">
        <Words text={text} />
      </div>
      {sources.length > 0 && (
        <ul aria-label="Where this comes from" className="grid gap-2">
          {sources.map((source, i) => (
            <li key={source.href} {...rise(80 + i * 80)}>
              <Source {...source} />
            </li>
          ))}
        </ul>
      )}
      {links.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {links.map(({ href, label }, i) => (
            <span key={href} {...rise(80 + i * 80)}>
              <Button href={href} look="secondary" size="sm">
                {label}
              </Button>
            </span>
          ))}
        </div>
      )}
      {note && (
        <p {...rise(200)}>
          <span className="text-sm text-muted">{note}</span>
        </p>
      )}
    </article>
  );
}
