import Link from "next/link";
import { BookOpen, Lock } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { RollingDashes } from "@/components/ui/Marks";
import { RichText } from "@/components/ui/RichText";
import { Words, pace } from "./Words";

const date = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

/** `onLeave` runs when a link in it is followed, `onLanded` when a new answer has come in completely. */
export function Message({ message, onLeave, onLanded }) {
  if (message.from === "you") {
    return (
      <p data-from="you" className={`${message.fresh ? "flare-sent " : ""}ml-8 justify-self-end whitespace-pre-wrap rounded-control bg-key px-4 py-2.5 wrap-anywhere text-ink shadow-card`}>
        <span className="sr-only">You: </span>
        {message.text}
      </p>
    );
  }
  const { text, fresh, writing, written, note, sources = [], links = [] } = message;
  const streamed = writing || written;
  const read = streamed ? 0 : pace(text).total; // ms until the last word
  const after = (ms) => (fresh ? { className: "flare-rise", style: { "--at": read + ms } } : {});
  return (
    <article aria-label="Flare" aria-busy={writing} className="grid gap-3">
      {text && (
        <div className="grid gap-2 leading-relaxed text-soft wrap-anywhere">
          {fresh ? <Words text={text} streamed={streamed} caret={writing} /> : text.split("\n").map((line, i) => <RichText key={i} text={line} />)}
        </div>
      )}
      {writing && !text && (
        <p className="flex items-center gap-2 text-sm text-muted">
          <RollingDashes /> Writing
        </p>
      )}
      {sources.length > 0 && (
        <ul aria-label="Where this comes from" className="grid gap-2">
          {sources.map((source, i) => (
            <li key={source.lesson} {...after(80 + i * 80)}>
              <Source {...source} onLeave={onLeave} />
            </li>
          ))}
        </ul>
      )}
      {links.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {links.map(({ href, label }, i) => (
            <span key={href} {...after(80 + i * 80)}>
              <Button href={href} onNavigate={onLeave} variant="secondary" size="sm">
                {label}
              </Button>
            </span>
          ))}
        </div>
      )}
      {note && (
        <div {...after(200)}>
          <p className="text-xs text-muted">{note}</p>
        </div>
      )}
      {fresh && !writing && <span aria-hidden="true" className="flare-landed" style={{ "--at": read + 200 }} onAnimationStart={onLanded} />}
    </article>
  );
}

const ROW = "flex gap-3 rounded-control bg-card px-3.5 py-3 text-sm shadow-card";

function Source({ lesson, course, sections, updated, href, onLeave }) {
  const Icon = href ? BookOpen : Lock;
  const words = (
    <>
      <Icon className={`mt-0.5 h-4 w-4 ${href ? "text-sign" : "text-muted"}`} />
      <span className="min-w-0">
        <span className="block font-semibold text-ink">{lesson}</span>
        <span className="block text-soft">
          {course}: {sections.join(", ")}
        </span>
        <span className="mt-0.5 block text-xs text-muted">
          Updated {date(updated)}
          {!href && ". This lesson opens later in the course."}
        </span>
      </span>
    </>
  );
  return href ? (
    <Link href={href} onNavigate={onLeave} className={`${ROW} transition-colors hover:bg-key`}>
      {words}
    </Link>
  ) : (
    <div className={ROW}>{words}</div>
  );
}
