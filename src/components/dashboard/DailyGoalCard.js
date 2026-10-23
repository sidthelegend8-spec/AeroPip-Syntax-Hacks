import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { ProgressRing } from "@/components/ui/Progress";
import { DAILY_GOALS } from "@/lib/progress/events";
import { weekdayLabel } from "@/lib/progress/dates";

export function DailyGoalCard({ progress }) {
  const goal = DAILY_GOALS.find((g) => g.xp === progress.dailyGoal);
  const remaining = Math.max(0, progress.dailyGoal - progress.todayXp);
  const maxBar = Math.max(progress.dailyGoal, ...progress.xpHistory.map((d) => d.xp));
  return (
    <Card className="p-5">
      <div className="flex items-center gap-5">
        <ProgressRing value={progress.todayXp} max={progress.dailyGoal} size={92} tone={progress.goalMet ? "success" : "sky"} label={`Daily goal: ${progress.todayXp} of ${progress.dailyGoal} XP`}>
          <span className="leading-none">
            <span className="block font-mono text-xl font-bold text-navy tabular">{progress.todayXp}</span>
            <span className="block text-[0.65rem] text-ink-muted">/ {progress.dailyGoal} XP</span>
          </span>
        </ProgressRing>
        <div className="min-w-0">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">Daily goal · {goal?.label}</p>
          <h2 className="mt-1 text-lg font-semibold text-navy">{progress.goalMet ? "Goal reached today" : `${remaining} XP to go`}</h2>
          <p className="text-sm text-ink-soft">
            {progress.goalMet ? "Nice and steady. Come back tomorrow to keep it going." : "A short lesson usually covers it."}
          </p>
          <Link href="/settings#goal" className="mt-1 inline-block text-sm font-semibold text-sky-ink underline-offset-4 hover:underline">
            Change goal
          </Link>
        </div>
      </div>
      <figure className="mt-5">
        <figcaption className="sr-only">XP earned on each of the last seven days</figcaption>
        <ul className="flex h-20 items-end gap-2">
          {progress.xpHistory.map((d) => (
            <li key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="sr-only">
                {weekdayLabel(d.day)}: {d.xp} XP
              </span>
              <span
                aria-hidden="true"
                className={`w-full rounded-t-md ${d.xp >= progress.dailyGoal ? "bg-success" : d.xp > 0 ? "bg-sky" : "bg-mist"}`}
                style={{ height: `${Math.max(6, (d.xp / maxBar) * 56)}px` }}
              />
              <span aria-hidden="true" className="text-[0.65rem] font-semibold text-ink-muted">
                {weekdayLabel(d.day).slice(0, 2)}
              </span>
            </li>
          ))}
        </ul>
      </figure>
    </Card>
  );
}
