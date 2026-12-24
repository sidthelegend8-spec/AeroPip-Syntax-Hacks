"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CircleCheck } from "lucide-react";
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
  busy: "We're getting a lot of reports right now. Please try again in a few minutes.",
  failed: "We couldn't send it. Check your connection and try again. What you wrote is still here.",
};

/** The body of the report window. The draft lives in the parent, so closing by accident loses nothing. */
export function ReportForm({ draft, onChange, onSent, questionId }) {
  const pathname = usePathname();
  const [sending, setSending] = useState(false);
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
    if (sending) return;
    if (!reason) return setProblem("reason");
    if (needsNote && !note.trim()) return setProblem("note");
    setSending(true);
    const outcome = await sendReport({ kind, reason, note, page: pathname, questionId });
    setSending(false);
    if (outcome === "sent") onSent();
    else setProblem(outcome);
  };

  return (
    <form onSubmit={submit} className="mt-4 grid gap-5 text-base" noValidate>
      {kind !== "question" && (
        <fieldset>
          <legend className="sr-only">Type of feedback</legend>
          <div className="grid grid-cols-2 gap-1 rounded-control bg-mist p-1">
            {KINDS.map((k) => (
              <label
                key={k.id}
                className={`flex h-11 cursor-pointer items-center justify-center rounded-[0.7rem] font-display text-sm font-semibold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-sky ${
                  kind === k.id ? "bg-white text-navy shadow-card" : "text-ink-soft hover:text-navy"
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
        <legend className={kind === "question" ? "sr-only" : "font-display font-semibold text-navy"}>{form.title}</legend>
        <div className={`flex flex-wrap gap-2 ${kind === "question" ? "" : "mt-3"}`}>
          {form.reasons.map((r) => (
            <label
              key={r.id}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 py-2 text-sm font-medium text-navy ring-inset transition-colors has-focus-visible:outline-3 has-focus-visible:outline-sky ${
                reason === r.id ? "bg-sky-soft ring-2 ring-sky" : "bg-white ring-1 ring-line-strong hover:bg-mist"
              }`}
            >
              <input type="radio" name="report-reason" className="sr-only" checked={reason === r.id} onChange={() => change({ reason: r.id })} />
              {r.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="report-note" className="font-display text-sm font-semibold text-navy">
          Tell us more {!needsNote && <span className="font-normal text-ink-soft">(optional)</span>}
        </label>
        <textarea
          id="report-note"
          rows={3}
          maxLength={NOTE_LIMIT}
          value={note}
          onChange={(e) => change({ note: e.target.value })}
          aria-invalid={problem === "note"}
          aria-describedby={problem === "note" ? "report-problem report-help" : "report-help"}
          className="mt-2 block w-full resize-none rounded-control bg-white px-4 py-3 text-navy ring-1 ring-inset ring-line-strong focus:outline-3 focus:outline-sky"
        />
        <p id="report-help" className="mt-2 text-xs leading-relaxed text-ink-soft">
          Please leave out your name and contact details. We also receive the page you&apos;re on, your browser and your screen size.{" "}
          <a href="/privacy" target="_blank" rel="noreferrer" className="font-semibold text-sky-ink underline underline-offset-2">
            Privacy Policy
          </a>
        </p>
      </div>

      <div className="grid gap-3">
        <p id="report-problem" role="alert" className="text-sm font-medium text-alert empty:hidden">
          {PROBLEMS[problem]}
        </p>
        <Button type="submit" block disabled={sending}>
          {sending ? "Sending..." : kind === "idea" ? "Send idea" : "Send report"}
        </Button>
      </div>
    </form>
  );
}

export function ReportSent({ kind, onClose }) {
  const ref = useRef(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div className="mt-4 text-base">
      <p role="status" className="flex items-start gap-3 text-ink-soft">
        <CircleCheck aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0 text-success" />
        {kind === "idea" ? "Your idea is in our inbox. It helps us decide what to build next." : "Your report is in our inbox. It helps us fix PilotPip for everyone."}
      </p>
      <Button ref={ref} variant="dark" block className="mt-6" onClick={onClose}>
        Done
      </Button>
    </div>
  );
}
