"use client";

import { Diagram } from "@/components/diagrams";
import { targetsFor } from "@/content/visuals";

export function IdentifyQuestion({ question, response, onChange, result }) {
  const locked = Boolean(result);
  const targets = targetsFor(question.visual.name);
  const letter = (id) => String.fromCharCode(65 + targets.indexOf(id));
  return (
    <div className="grid gap-3">
      <div className="mx-auto w-full max-w-xl rounded-card bg-white p-3 ring-1 ring-line sm:p-5">
        <Diagram
          name={question.visual.name}
          props={question.visual.props}
          alt={question.visual.alt}
          hotspot={{
            selected: response ?? null,
            onSelect: onChange,
            reveal: locked ? { correct: question.answer, chosen: response } : null,
            disabled: locked,
          }}
        />
      </div>
      <p className="text-center text-sm text-ink-soft" aria-live="polite">
        {response ? (
          <>
            You selected <span className="font-semibold text-navy">marker {letter(response)}</span>.
          </>
        ) : (
          "Tap a lettered marker, or use Tab and the arrow keys, then press Enter."
        )}
      </p>
    </div>
  );
}
