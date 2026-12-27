import { CircleCheck, Info, Lightbulb, TriangleAlert } from "@/components/icons";

const KINDS = {
  info: { Icon: Info, box: "bg-key", icon: "text-link" },
  tip: { Icon: Lightbulb, box: "bg-key", icon: "text-link" },
  good: { Icon: CircleCheck, box: "bg-good-bg", icon: "text-good" },
  bad: { Icon: TriangleAlert, box: "bg-bad-bg", icon: "text-bad" },
  warn: { Icon: TriangleAlert, box: "bg-warn-bg", icon: "text-warn" },
};

/** A short message with its sign. */
export function Notice({ kind = "info", title, children, className = "", ...rest }) {
  const { Icon, box, icon } = KINDS[kind];
  return (
    <div className={`flex items-start gap-3 rounded-control p-4 ${box} ${className}`} {...rest}>
      <Icon className={`mt-0.5 h-5 w-5 ${icon}`} />
      <div className="grid min-w-0 gap-1 leading-relaxed text-soft">
        {title && <p className="font-semibold text-ink">{title}</p>}
        {children}
      </div>
    </div>
  );
}
