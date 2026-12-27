import { ArrowLeftRight, Lock } from "@/components/icons";

const ROWS = [
  { seat: "front", name: "Front seats" },
  { seat: "rear", name: "Back seats" },
];

/** The cabin from above, nose at the top. Tapping a person moves them to the other row. */
export function Cabin({ people, seats, baggage, onMove }) {
  return (
    <div className="mx-auto w-full max-w-sm rounded-b-[4rem] rounded-t-[9rem] bg-well px-5 pb-6 pt-16 shadow-sunk ring-1 ring-inset ring-rim sm:px-7">
      <p className="mb-4 text-center text-sm font-semibold text-muted">Nose</p>
      {ROWS.map(({ seat, name }) => {
        const here = people.filter((p) => seats[p.id] === seat);
        return (
          <section key={seat} aria-label={name} className="mb-4">
            <p className="mb-1.5 text-sm font-semibold text-soft">{name}</p>
            <ul className="grid grid-cols-2 gap-2">
              {[0, 1].map((place) => {
                const person = here[place];
                if (!person) return <li key={place} className="grid min-h-16 place-items-center rounded-control border-2 border-dashed border-shape text-sm text-muted">Empty</li>;
                const Icon = person.pilot ? Lock : ArrowLeftRight;
                return (
                  <li key={place}>
                    <button
                      type="button"
                      onClick={() => onMove(person.id)}
                      disabled={person.pilot}
                      aria-label={`${person.name}, ${person.lb} pounds, ${name.toLowerCase()}. ${person.pilot ? "The pilot stays in front." : "Change seats."}`}
                      className="flex min-h-16 w-full items-center justify-between gap-2 rounded-control bg-key px-3 py-2 text-left shadow-card enabled:hover:bg-shape disabled:bg-card"
                    >
                      <span>
                        <span className="block font-semibold leading-tight">{person.name}</span>
                        <span className="font-mono text-sm text-soft tabular">{person.lb} lb</span>
                      </span>
                      <Icon className={`h-4 w-4 ${person.pilot ? "text-muted" : "text-link"}`} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <section aria-label="Bags">
        <p className="mb-1.5 text-sm font-semibold text-soft">Bags</p>
        <p className="mx-6 rounded-control bg-card px-3 py-2.5 text-center font-mono font-bold tabular shadow-card">{baggage} lb</p>
      </section>
    </div>
  );
}
