export function Card({ as: Tag = "div", className = "", children, ...rest }) {
  return (
    <Tag className={`rounded-card border border-line bg-white shadow-card ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

export function CardHeader({ eyebrow, title, action, as: Heading = "h2", id }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        {eyebrow && <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">{eyebrow}</p>}
        <Heading id={id} className="mt-1 text-lg font-semibold text-navy">
          {title}
        </Heading>
      </div>
      {action}
    </div>
  );
}
