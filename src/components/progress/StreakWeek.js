import { Check, CloudSun } from "@/components/icons";
import { weekdayName } from "@/lib/progress/dates";

const STATES = {
  done: { words: "studied", look: "bg-sign text-on-sign", Icon: Check },
  weather: { words: "weather day", look: "bg-key text-ink shadow-card", Icon: CloudSun },
  missed: { words: "no study", look: "bg-well shadow-sunk" },
  today: { words: "today, not yet", look: "bg-well shadow-sunk ring-2 ring-inset ring-edge" },
};

/** The last seven days of a streak, ending today. `week` comes from streakWeek(). */
export function StreakWeek({ week, className = "" }) {
  return (
    <ol className={`flex max-w-sm justify-between gap-1.5 ${className}`} aria-label="The last seven days">
      {week.map(({ day, state }, i) => {
        const { words, look, Icon } = STATES[state];
        const name = weekdayName(day);
        return (
          <li key={day} className="grid justify-items-center gap-1.5">
            <span aria-hidden="true" className={`text-xs font-semibold ${i === week.length - 1 ? "text-ink" : "text-muted"}`}>
              {name[0]}
            </span>
            <span className={`grid h-9 w-9 place-items-center rounded-chip ${look}`}>{Icon && <Icon className="h-5 w-5" />}</span>
            <span className="sr-only">
              {name}: {words}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** One sentence under the week: what a missed day did, or the rule for next time. */
export function streakNote(week) {
  const lastGap = week.findLast((d) => d.state === "weather" || d.state === "missed");
  if (lastGap?.state === "weather") return `You missed ${weekdayName(lastGap.day)}, so it counts as your weather day. Your streak is safe.`;
  return "Miss a day and it counts as a weather day. You get one a week, and your streak stays safe.";
}
