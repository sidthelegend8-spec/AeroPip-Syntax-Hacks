/** Placeholder shown while a curriculum page's content resolves during client navigation. */
export function CurriculumSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="border-b border-hair bg-rail">
        <div className="mx-auto max-w-6xl animate-breathe px-4 py-16 sm:px-6 lg:py-20">
          <div className="h-4 w-40 rounded bg-key" />
          <div className="mt-5 h-12 w-2/3 rounded-lg bg-key" />
          <div className="mt-4 h-5 w-1/2 rounded bg-key" />
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl animate-breathe gap-4 px-4 py-14 sm:px-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 rounded-card bg-card" />
        ))}
      </div>
    </div>
  );
}
