import { debrief, missedOf } from "@/lib/debrief";

// Answers about your own practice. Every number is counted from the logbook, so none of them can be made up.

const SHOWN = 3;
const DEFAULT_MINUTES = 20;

const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const upper = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const linkTo = ({ href, title }) => ({ href, label: title });
const START = { text: "Your logbook is empty. Load the airplane or fly a radio mission, and I can tell you how it went.", links: [{ href: "/load", label: "Load the airplane" }, { href: "/radio/first-call", label: "Make a radio call" }] };

const ANSWERS = {
  exam: (d) => ({ text: "I can't tell. I only see how you did here, and that says little about a real test or a real flight. Your flight instructor decides when you are ready.", links: d.steps.slice(0, 1).map(linkTo) }),

  work(d) {
    if (d.work.length === 0) return { text: "Nothing to fix right now: everything you missed, you got right twice in a row since.", links: d.steps.slice(0, 1).map(linkTo) };
    const lines = d.work.slice(0, SHOWN).map((item) => `**${upper(item.label)}**: ${missedOf(item)}.`);
    return { text: ["This needs the most practice:", ...lines].join("\n"), links: d.steps.slice(0, 2).map(linkTo) };
  },

  strong(d) {
    if (d.strong.length === 0) return { text: "Too early to say. I call something strong after three tries without a miss.", links: d.steps.slice(0, 1).map(linkTo) };
    return { text: ["This goes well:", ...d.strong.slice(0, SHOWN).map((item) => `**${upper(item.label)}**: right ${item.of} times in a row.`)].join("\n"), links: [] };
  },

  radio(d) {
    if (d.calls.tried === 0) return { text: "You haven't made a radio call yet.", links: [{ href: "/radio/first-call", label: "Make your first call" }] };
    const spoken = d.calls.spoken ? ` You said ${d.calls.spoken} of them out loud.` : "";
    return { text: `You made ${count(d.calls.tried, "radio call")} and got ${d.calls.right} right on the first try.${spoken}`, links: [] };
  },

  next(d) {
    const [step] = d.steps;
    if (!step) return { text: "You finished everything here, and nothing is waiting. Fly any mission again to stay sharp.", links: [{ href: "/radio", label: "All missions" }] };
    return { text: `Next: **${step.title}**. ${step.why}`, links: [linkTo(step)] };
  },

  overview(d) {
    const lines = [];
    if (d.calls.tried) lines.push(`Radio: ${d.calls.right} of ${count(d.calls.tried, "call")} right on the first try.`);
    if (d.answers.tried) lines.push(`Lessons: ${d.answers.right} of ${count(d.answers.tried, "question")} right on the first try.`);
    lines.push(`Finished: ${count(d.done.trips, "loading trip")}, ${count(d.done.missions, "mission")}, ${count(d.done.lessons, "lesson")}.`);
    if (d.work[0]) lines.push(`Needs the most practice: ${d.work[0].label}.`);
    return { text: lines.join("\n"), links: d.steps.slice(0, 1).map(linkTo) };
  },
};

export function answerProgress(what, { book, catalog }) {
  const d = debrief(book, catalog);
  return !d.flown && what !== "exam" ? START : ANSWERS[what](d);
}

/** What fits in the time, in the order of the debrief. */
export function studyPlan(minutes, { book, catalog }) {
  const time = minutes ?? DEFAULT_MINUTES;
  const steps = [];
  for (const step of debrief(book, catalog).steps) {
    const used = steps.reduce((sum, s) => sum + s.minutes, 0);
    if (steps.length === 0 || used + step.minutes <= time) steps.push(step);
  }
  if (steps.length === 0) return ANSWERS.next({ steps });
  const total = steps.reduce((sum, s) => sum + s.minutes, 0);
  return { text: [`A plan for about ${total} minutes:`, ...steps.map((s, i) => `${i + 1}. **${s.title}** (${s.minutes} min). ${s.why}`)].join("\n"), links: steps.slice(0, SHOWN).map(linkTo) };
}
