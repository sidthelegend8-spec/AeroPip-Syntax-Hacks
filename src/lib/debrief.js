// Works out what went wrong and what to practice, from the logbook. Plain counting: no model has a say in it.

const RECENT = 5; // tries looked at for each skill and topic
const SETTLED = 2; // right answers in a row that take it off the list
const STRONG = 3; // tries without a miss before we call it strong
const MISSION_MINUTES = 4;

/** { [name]: [true, false, ...] } in the order it happened. */
function history(pairs) {
  const all = {};
  for (const [name, right] of pairs) (all[name] ??= []).push(right);
  return all;
}

const itemsOf = (kind, tries, nameOf) =>
  Object.entries(tries).flatMap(([id, all]) => {
    const about = nameOf(id);
    if (!about) return [];
    const recent = all.slice(-RECENT);
    const settled = recent.length >= SETTLED && recent.slice(-SETTLED).every(Boolean);
    return [{ kind, id, ...about, missed: recent.filter((right) => !right).length, of: recent.length, settled }];
  });

const upper = (text) => text.charAt(0).toUpperCase() + text.slice(1);
export const missedOf = ({ missed, of }) => (of === 1 ? "missed the one time you tried" : `missed ${missed} of your last ${of}`);

/** The mission to fly for a skill: the one where it comes up most. */
const missionFor = (skill, { missions }) => missions.reduce((best, m) => ((m.skills[skill] ?? 0) > (best.skills[skill] ?? 0) ? m : best));

function stepFor(item, catalog) {
  const why = `${upper(item.label)}: ${missedOf(item)}.`;
  if (item.kind === "radio") {
    const { id, title } = missionFor(item.id, catalog);
    return { href: `/radio/${id}`, title, why, minutes: MISSION_MINUTES };
  }
  const { id, title, minutes } = catalog.lessons.find((l) => l.id === item.lessonId);
  return { href: `/lessons/${id}`, title, why, minutes };
}

function unfinished(book, { trips, missions, lessons }) {
  const trip = trips.find((t) => !book.trips[t.id]);
  return [
    ...(trip ? [{ href: "/load", title: trip.title, why: "Load the airplane so it is safe to fly.", minutes: 3 }] : []),
    ...missions.filter((m) => !book.missions[m.id]).map((m) => ({ href: `/radio/${m.id}`, title: m.title, why: `A radio mission with ${m.calls} calls.`, minutes: MISSION_MINUTES })),
    ...lessons.filter((l) => !book.lessons[l.id]).map((l) => ({ href: `/lessons/${l.id}`, title: l.title, why: "The next lesson you haven't finished.", minutes: l.minutes })),
  ];
}

/**
 * @param {typeof import("./logbook").EMPTY} book
 * @param {typeof import("@/content/catalog").CATALOG} catalog
 * `work` is what to practice, most missed first. `strong` is what goes well. `steps` is where to go next, in order.
 */
export function debrief(book, catalog) {
  const skills = history(book.calls.flatMap((c) => [...c.good.map((key) => [key, true]), ...c.missed.map((key) => [key, false])]));
  const topics = history(book.answers.flatMap((a) => a.topics.map((id) => [id, a.right])));
  const items = [...itemsOf("radio", skills, (id) => catalog.skills[id]), ...itemsOf("lesson", topics, (id) => catalog.topics[id])];

  const work = items.filter((i) => i.missed > 0 && !i.settled).sort((a, b) => b.missed / b.of - a.missed / a.of || b.missed - a.missed);
  const strong = items.filter((i) => i.missed === 0 && i.of >= STRONG).sort((a, b) => b.of - a.of);
  const steps = [...work.map((item) => stepFor(item, catalog)), ...unfinished(book, catalog)];

  return {
    flown: book.calls.length + book.answers.length + Object.keys(book.trips).length > 0,
    calls: { tried: book.calls.length, right: book.calls.filter((c) => c.right).length, spoken: book.calls.filter((c) => c.how === "voice").length },
    answers: { tried: book.answers.length, right: book.answers.filter((a) => a.right).length },
    done: { trips: Object.keys(book.trips).length, missions: Object.keys(book.missions).length, lessons: Object.keys(book.lessons).length },
    work,
    strong,
    steps: steps.filter((step, i) => steps.findIndex((other) => other.href === step.href) === i),
  };
}
