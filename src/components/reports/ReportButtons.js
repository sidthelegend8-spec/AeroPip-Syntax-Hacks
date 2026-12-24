"use client";

import { useState } from "react";
import { Bug, Check, Flag, Lightbulb } from "@/components/icons";
import { Dialog } from "@/components/ui/Dialog";
import { REPORT_FORMS } from "@/lib/reports/forms";
import { toasts } from "@/lib/toasts";
import { ReportForm } from "./ReportForm";

const THANKS = { idea: "Idea sent. Thank you.", bug: "Report sent. Thank you.", question: "Report sent. Thank you." };

/** A button that opens the report window. `children` may be a function, called with true once a report was sent. */
export function FeedbackTrigger({ kind = "bug", questionId, code, className, label, children }) {
  const blank = { kind, reason: null, note: "" };
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(blank);
  const [sent, setSent] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={label} aria-haspopup="dialog" className={className}>
        {typeof children === "function" ? children(sent) : children}
      </button>
      <Dialog
        sheet
        open={open}
        onClose={() => setOpen(false)}
        title={questionId ? REPORT_FORMS.question.title : "Send feedback"}
      >
        <ReportForm
          draft={draft}
          onChange={setDraft}
          questionId={questionId}
          code={code}
          onSent={() => {
            setDraft({ ...blank, kind: draft.kind });
            setSent(true);
            setOpen(false);
            toasts.show({ tone: "good", text: THANKS[draft.kind] });
          }}
        />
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
      className="flex h-14 w-14 shrink-0 flex-col items-center justify-center gap-1 rounded-control font-display text-xs font-semibold text-soft transition-colors hover:bg-key hover:text-ink focus-visible:outline-3 focus-visible:outline-sign sm:w-auto sm:flex-row sm:gap-2 sm:px-3 sm:text-sm"
    >
      {(sent) => (
        <>
          {sent ? <Check aria-hidden="true" className="h-5 w-5 text-good" /> : <Flag aria-hidden="true" className="h-5 w-5" />}
          <span>
            {sent ? "Sent" : "Report"}
            {!sent && <span className="max-sm:hidden"> a problem</span>}
          </span>
        </>
      )}
    </FeedbackTrigger>
  );
}

/** A small card with both choices, for the end of lessons, labs and practice. */
export function FeedbackCard({ title, text, className = "" }) {
  const button =
    "inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-button bg-key px-4 text-sm font-semibold text-ink shadow-card transition-[transform,background-color] duration-100 hover:bg-shape active:translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sign";
  return (
    <section
      aria-label="Feedback"
      className={`flex flex-col gap-4 rounded-card bg-card p-5 shadow-card sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div>
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
        {text && <p className="mt-0.5 text-sm text-soft">{text}</p>}
      </div>
      <div className="flex shrink-0 gap-3">
        <FeedbackTrigger kind="bug" className={button}>
          <Bug aria-hidden="true" className="h-4 w-4 text-soft" /> Report a bug
        </FeedbackTrigger>
        <FeedbackTrigger kind="idea" className={button}>
          <Lightbulb aria-hidden="true" className="h-4 w-4 text-soft" /> Share an idea
        </FeedbackTrigger>
      </div>
    </section>
  );
}
