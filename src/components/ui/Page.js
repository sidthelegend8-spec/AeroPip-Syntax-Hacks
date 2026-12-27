/** The frame of an ordinary page: its title, a line about it, and the rest. */
export function Page({ title, intro, children, narrow = false }) {
  return (
    <div className={`mx-auto w-full px-4 py-8 sm:px-6 sm:py-12 ${narrow ? "max-w-3xl" : "max-w-6xl"}`}>
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
        {intro && <p className="mt-3 text-lg leading-relaxed text-soft">{intro}</p>}
      </header>
      <div className="mt-8">{children}</div>
    </div>
  );
}
