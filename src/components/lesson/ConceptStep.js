import { BookOpen, FlaskConical, Info, ShieldAlert } from "@/components/icons";
import { Diagram } from "@/components/diagrams";
import { RichText } from "@/components/ui/RichText";

const CALLOUTS = {
  example: { label: "Example", icon: FlaskConical, className: "bg-key/70 border-sign", text: "text-link" },
  note: { label: "Note", icon: Info, className: "bg-card border-ink/40", text: "text-ink" },
  simplified: { label: "Simplified explanation", icon: BookOpen, className: "bg-key border-rim", text: "text-soft" },
  safety: { label: "Safety", icon: ShieldAlert, className: "bg-warn-bg border-warn", text: "text-warn" },
};

export function Callout({ kind, title, text }) {
  const c = CALLOUTS[kind];
  const Icon = c.icon;
  return (
    <aside className={`rounded-control border-l-4 px-5 py-4 ${c.className}`}>
      <p className={`flex items-center gap-2 font-display text-sm font-medium ${c.text}`}>
        <Icon aria-hidden="true" className="h-4 w-4" />
        {title ? `${c.label}: ${title}` : c.label}
      </p>
      <RichText text={text} className="mt-1.5 leading-relaxed text-ink" />
    </aside>
  );
}

export function ConceptStep({ step, headingId }) {
  return (
    <article aria-labelledby={headingId} className="grid gap-6">
      <h1 id={headingId} className="text-[1.75rem] font-semibold leading-tight text-ink sm:text-[2.1rem]">
        {step.title}
      </h1>
      {step.visual && (
        <figure className="mx-auto w-full max-w-xl rounded-card bg-card p-3 ring-1 ring-hair sm:p-5">
          <Diagram name={step.visual.name} props={step.visual.props} alt={step.visual.alt} />
        </figure>
      )}
      <div className="grid gap-4 text-[1.08rem] leading-relaxed text-soft">
        {step.body.map((p, i) => (
          <RichText key={i} text={p} />
        ))}
      </div>
      {step.callouts?.length > 0 && (
        <div className="grid gap-3">
          {step.callouts.map((c, i) => (
            <Callout key={i} {...c} />
          ))}
        </div>
      )}
    </article>
  );
}
