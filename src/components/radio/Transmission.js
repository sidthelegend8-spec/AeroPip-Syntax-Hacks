import { Square, Volume2 } from "@/components/icons";

/** Something said on the radio: who, the words, and a button to hear it. */
export function Transmission({ who, text, clip, speaker, you = false }) {
  const on = speaker.playing === clip;
  const Icon = on ? Square : Volume2;
  return (
    <div className={`flex items-start gap-3 rounded-control p-3 sm:p-4 ${you ? "bg-key" : "bg-well shadow-sunk"}`}>
      {clip && (
        <button
          type="button"
          onClick={() => (on ? speaker.stop() : speaker.play(clip))}
          aria-label={`${on ? "Stop" : "Play"} ${who}`}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-button bg-card text-link shadow-card hover:bg-shape"
        >
          <Icon />
        </button>
      )}
      <div className="min-w-0">
        <p className="text-sm font-semibold text-link">{who}</p>
        <p className="mt-0.5 leading-snug wrap-anywhere">{text}</p>
      </div>
    </div>
  );
}
