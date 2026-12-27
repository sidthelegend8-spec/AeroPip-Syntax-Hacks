import Link from "next/link";
import { ArrowLeft } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { megabytes } from "@/lib/flare/model";
import { toasts } from "@/lib/toasts";
import { ConfirmButton } from "./ConfirmButton";
import { flare, writer } from "./flare";
import { WHY_NOT, WriterOffer } from "./WriterStatus";

/** What Flare does, what it keeps, and how to delete it. */
export function AboutFlare({ model, hasChat, onBack, onLeave }) {
  const downloaded = ["stored", "ready", "writing"].includes(model.status);
  return (
    <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 text-sm leading-relaxed text-soft">
      <Button variant="ghost" size="sm" onClick={onBack} className="-ml-3">
        <ArrowLeft className="h-4 w-4" /> Back to the chat
      </Button>
      <div className="flare-rise mt-3 grid gap-6">
        <Part title="Where answers come from">
          <p>Your progress is counted from your own answers. Answers about flying are copied from PilotPip&apos;s lessons, and the lesson is named below each one. No AI writes either of them.</p>
          <p>Flare is software. It isn&apos;t a flight instructor, an examiner or air traffic control. Use it to learn, never for a real flight.</p>
        </Part>

        <Part title="Written study help">
          {model.status === "unavailable" && <p>{WHY_NOT[model.why]}</p>}
          {downloaded ? (
            <>
              <p>
                Downloaded. For study tips and everyday words, a small open AI model writes the answer on this computer. It can be wrong, so it never answers questions about flying.
              </p>
              {model.speed?.perSecond && (
                <p className="tabular">
                  Last answer on this computer: the first word after {(model.speed.firstMs / 1000).toFixed(1)} seconds, then about {Math.round(model.speed.perSecond * 0.75)} words a second.
                </p>
              )}
              {model.slow && <p>That is slow. Answers about your progress and from our lessons don&apos;t use the model, so they stay fast.</p>}
              <ConfirmButton size="sm" sure="Yes, remove it" onConfirm={writer.remove} className="justify-self-start">
                Remove the download ({megabytes(model.bytes)})
              </ConfirmButton>
            </>
          ) : (
            <WriterOffer model={model} onDownload={flare.getWriter} onLeave={onLeave} />
          )}
        </Part>

        <Part title="Your data">
          <p>The chat is saved in this browser only, and is deleted when you sign in or out. What you type is not sent to us or to anyone else.</p>
          <div className="flex flex-wrap gap-2">
            {hasChat && (
              <ConfirmButton size="sm" sure="Yes, clear it" onConfirm={flare.clearChat}>
                Clear the chat
              </ConfirmButton>
            )}
            <ConfirmButton size="sm" sure="Yes, clear everything" onConfirm={() => flare.clearAll().then(() => toasts.show({ tone: "good", text: "Flare's data is cleared." }))}>
              Clear Flare data
            </ConfirmButton>
          </div>
          <p>
            <Link href="/privacy#flare" onNavigate={onLeave} className="text-link underline underline-offset-2">
              How Flare treats your data
            </Link>
          </p>
        </Part>
      </div>
    </div>
  );
}

const Part = ({ title, children }) => (
  <section className="grid gap-2.5">
    <h3 className="text-base font-semibold text-ink">{title}</h3>
    {children}
  </section>
);
