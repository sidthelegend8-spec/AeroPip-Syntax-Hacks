import { Button } from "@/components/ui/Button";

/** Building the call by tapping, for a quiet room, a missing microphone, or a first look at the right words. */
export function PhraseBank({ phrases, sent, onTap, onClear, onSend }) {
  return (
    <div className="grid gap-3">
      <div role="group" aria-label="Phrases to tap" className="flex flex-wrap gap-2">
        {phrases.map(({ id, text }) => {
          const place = sent.indexOf(id) + 1;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={place > 0}
              onClick={() => onTap(id)}
              className={`min-h-11 max-w-full rounded-control px-3.5 py-2 text-left font-semibold leading-snug transition-colors motion-reduce:transition-none ${
                place ? "bg-well text-link shadow-sunk" : "bg-key text-ink shadow-card hover:bg-shape"
              }`}
            >
              {place > 0 && <span className="mr-2 font-mono text-sm">{place}</span>}
              {text}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-3">
        <Button onClick={onSend} disabled={sent.length === 0}>
          Transmit
        </Button>
        {sent.length > 0 && (
          <Button look="ghost" onClick={onClear}>
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
