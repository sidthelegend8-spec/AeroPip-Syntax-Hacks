/** One layout for every full-page message: a picture, what happened, and what to do next. */
export function ProblemScreen({ scene, title, children, actions, note, as: Tag = "main", role }) {
  return (
    <Tag role={role} className={`grid place-items-center overflow-hidden bg-ground px-4 py-10 text-ink ${Tag === "main" ? "min-h-dvh flex-1" : "min-h-[70dvh]"}`}>
      <div className="w-full max-w-xl text-center">
        {scene}
        <h1 className="mt-7 text-[1.75rem] font-semibold leading-tight sm:text-4xl">{title}</h1>
        <div className="mx-auto mt-3 max-w-[31em] text-soft">{children}</div>
        {actions && <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">{actions}</div>}
        {note && <div className="mt-6 text-sm text-muted">{note}</div>}
      </div>
    </Tag>
  );
}
