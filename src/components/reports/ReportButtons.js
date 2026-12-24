"use client";

import { useState } from "react";
import { Bug, Check, Flag, Lightbulb } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { REPORT_FORMS } from "@/lib/reports/forms";
import { ReportForm, ReportSent } from "./ReportForm";

/** A button that opens the report window. `children` may be a function, called with true once a report was sent. */
export function FeedbackTrigger({ kind = "bug", questionId, className, label, children }) {
  const blank = { kind, reason: null, note: "" };
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(blank);
  const [sent, setSent] = useState(false); // this window has just sent one
  const [everSent, setEverSent] = useState(false);

  const start = () => {
    setSent(false);
    setOpen(true);
  };

  return (
    <>
      <button type="button" onClick={start} aria-label={label} aria-haspopup="dialog" className={className}>
        {typeof children === "function" ? children(everSent) : children}
      </button>
      <Dialog
        sheet
        open={open}
        onClose={() => setOpen(false)}
        title={sent ? "Thank you" : questionId ? REPORT_FORMS.question.title : "Send feedback"}
      >
        {sent ? (
          <ReportSent kind={draft.kind} onClose={() => setOpen(false)} />
        ) : (
          <ReportForm
            draft={draft}
            onChange={setDraft}
            questionId={questionId}
            onSent={() => {
              setDraft({ ...blank, kind: draft.kind });
              setSent(true);
              setEverSent(true);
            }}
          />
        )}
      </Dialog>
    </>
  );
}

/** The small flag beside Check and Continue. Give it the question's id as its key, so each question starts fresh. */
export function QuestionReportButton({ questionId }) {
  return (
    <FeedbackTrigger
      kind="question"
      questionId={questionId}
      label="Report a problem with this question"
      className="flex h-14 w-14 shrink-0 flex-col items-center justify-center gap-1 rounded-control font-display text-xs font-semibold text-ink-soft transition-colors hover:bg-navy/5 hover:text-navy focus-visible:outline-3 focus-visible:outline-sky sm:w-auto sm:flex-row sm:gap-2 sm:px-3 sm:text-sm"
    >
      {(sent) => (
        <>
          {sent ? <Check aria-hidden="true" className="h-5 w-5 text-success" /> : <Flag aria-hidden="true" className="h-5 w-5" />}
          <span>
            {sent ? "Sent" : "Report"}
            {!sent && <span className="max-sm:hidden"> a problem</span>}
          </span>
        </>
      )}
    </FeedbackTrigger>
  );
}

/** A small card with both choices, for the end of lessons, labs and practice. `dark` is for navy screens. */
export function FeedbackCard({ title, text, dark = false, className = "" }) {
  const button =
    "inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-control px-4 font-display text-sm font-semibold ring-1 ring-inset transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky " +
    (dark ? "text-cloud ring-white/30 hover:bg-white/10" : "bg-white text-navy ring-line-strong hover:bg-mist");
  return (
    <section
      aria-label="Feedback"
      className={`flex flex-col gap-4 rounded-card p-5 ring-1 ring-inset sm:flex-row sm:items-center sm:justify-between ${dark ? "bg-sky/10 ring-sky/50" : "bg-sky-soft ring-sky/50"} ${className}`}
    >
      <div>
        <h2 className={`font-display text-lg font-semibold ${dark ? "text-cloud" : "text-navy"}`}>{title}</h2>
        {text && <p className={`mt-0.5 text-sm ${dark ? "text-cloud/75" : "text-ink-soft"}`}>{text}</p>}
      </div>
      <div className="flex shrink-0 gap-3">
        <FeedbackTrigger kind="bug" className={button}>
          <Bug aria-hidden="true" className={`h-4 w-4 ${dark ? "text-sky" : "text-sky-ink"}`} /> Report a bug
        </FeedbackTrigger>
        <FeedbackTrigger kind="idea" className={button}>
          <Lightbulb aria-hidden="true" className={`h-4 w-4 ${dark ? "text-sky" : "text-sky-ink"}`} /> Share an idea
        </FeedbackTrigger>
      </div>
    </section>
  );
}
