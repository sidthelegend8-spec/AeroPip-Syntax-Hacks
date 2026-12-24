"use client";

import { useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { NOTE_LIMIT, REPORT_FORMS } from "@/lib/reports/forms";
import { sendReport } from "@/lib/reports/send";

const KINDS = [
  { id: "bug", label: "Report a bug" },
  { id: "idea", label: "Share an idea" },
];

const PROBLEMS = {
  reason: "Choose one of the options first.",
  note: "Add a few words so we know what you mean.",
  busy: "We're getting a lot of reports. Please try again in a few minutes.",
  failed: "We couldn't send it. Check your connection and try again. What you wrote is still here.",
};

const SEEN_MS = 700; // long enough to see "Sent" before the window closes

/** The body of the report window. The draft lives in the parent, so closing by accident loses nothing. */
export function ReportForm({ draft, onChange, onSent, questionId, code }) {
  const pathname = usePathname();
  const noteRef = useRef(null);
  const [status, setStatus] = useState(undefined); // of the button: "working", then "done"
  const [problem, setProblem] = useState(null);
  const { kind, reason, note } = draft;
  const form = REPORT_FORMS[kind];
  const needsNote = form.reasons.find((r) => r.id === reason)?.needsNote ?? false;

  const change = (next) => {
    setProblem(null);
    onChange({ ...draft, ...next });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status) return;
    if (!reason) return setProblem("reason");
    if (needsNote && !note.trim()) {
      setProblem("note");
      noteRef.current?.focus();
      return;
    }
    setStatus("working");
    const outcome = await sendReport({ kind, reason, note, page: pathname, questionId, code });
    if (outcome === "sent") {
      setStatus("done");
      setTimeout(onSent, SEEN_MS);
    } else {
      setStatus(undefined);
      setProblem(outcome);
    }
  };

  return (
    <form onSubmit={submit} className="mt-4 grid gap-5 text-base" noValidate>
      {kind !== "question" && (
        <fieldset>
          <legend className="sr-only">Type of feedback</legend>
          <div className="grid grid-cols-2 gap-1 rounded-control bg-well p-1 shadow-sunk">
            {KINDS.map((k) => (
              <label
                key={k.id}
                className={`flex h-11 cursor-pointer items-center justify-center rounded-button font-display text-sm font-semibold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-sign ${
                  kind === k.id ? "bg-key text-ink shadow-card" : "text-soft hover:text-ink"
                }`}
              >
                <input type="radio" name="report-kind" className="sr-only" checked={kind === k.id} onChange={() => change({ kind: k.id, reason: null })} />
                {k.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset aria-describedby={problem === "reason" ? "report-problem" : undefined}>
        <legend className={kind === "question" ? "sr-only" : "font-display font-semibold text-ink"}>{form.title}</legend>
        <div className={`flex flex-wrap gap-2 ${kind === "question" ? "" : "mt-3"}`}>
          {form.reasons.map((r) => (
            <label
              key={r.id}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-button px-4 py-2 text-sm font-medium text-ink ring-inset transition-colors has-focus-visible:outline-3 has-focus-visible:outline-sign ${
                reason === r.id ? "bg-key ring-2 ring-sign" : "bg-key shadow-card hover:bg-shape"
              }`}
            >
              <input type="radio" name="report-reason" className="sr-only" checked={reason === r.id} onChange={() => change({ reason: r.id })} />
              {r.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="report-note" className="font-display text-sm font-semibold text-ink">
          Tell us more {!needsNote && <span className="font-normal text-soft">(optional)</span>}
        </label>
        <textarea
          ref={noteRef}
          id="report-note"
          rows={3}
          maxLength={NOTE_LIMIT}
          value={note}
          onChange={(e) => change({ note: e.target.value })}
          aria-invalid={problem === "note"}
          aria-describedby={problem === "note" ? "report-problem report-help" : "report-help"}
          className={`mt-2 block w-full resize-none rounded-control bg-well px-4 py-3 text-ink shadow-sunk focus:outline-3 focus:outline-sign ${problem === "note" ? "animate-nudge ring-2 ring-inset ring-bad" : ""}`}
        />
        {problem === "note" && (
          <p id="report-problem" role="alert" className="mt-2 text-sm font-medium text-bad">
            {PROBLEMS.note}
          </p>
        )}
        <p id="report-help" className="mt-2 text-xs leading-relaxed text-soft">
          Please leave out your name and contact details. We also receive the page you&apos;re on, your browser and your screen size.{" "}
          <a href="/privacy" target="_blank" rel="noreferrer" className="font-semibold text-link underline underline-offset-2">
            Privacy Policy
          </a>
        </p>
      </div>

      <div className="grid gap-3">
        {problem && problem !== "note" && (
          <p id="report-problem" role="alert" className="text-sm font-medium text-bad">
            {PROBLEMS[problem]}
          </p>
        )}
        <Button type="submit" block status={status} labels={["Sending", "Sent"]}>
          {kind === "idea" ? "Send idea" : "Send report"}
        </Button>
      </div>
    </form>
  );
}
