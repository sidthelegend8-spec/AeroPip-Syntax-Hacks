export function Card({ as: Tag = "div", className = "", children, ...rest }) {
  return (
    <Tag className={`rounded-card bg-card shadow-card ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

export function CardHeader({ eyebrow, title, action, as: Heading = "h2", id }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        {eyebrow && <p className="font-display text-sm font-medium text-muted">{eyebrow}</p>}
        <Heading id={id} className="mt-1 text-lg font-semibold text-ink">
          {title}
        </Heading>
      </div>
      {action}
    </div>
  );
}
