import { LESSONS, TOPICS } from "./course";
import { MISSIONS } from "./radio";
import { SKILLS } from "./radio/guide";
import { TRIPS } from "./trips";

const countOf = (keys) => keys.reduce((counts, key) => ({ ...counts, [key]: (counts[key] ?? 0) + 1 }), {});

/** Names only, for screens that show progress. It is small, so those screens don't have to load every lesson. */
export const CATALOG = {
  trips: TRIPS.map(({ id, title }) => ({ id, title })),
  missions: MISSIONS.map(({ id, title, exchanges }) => ({ id, title, calls: exchanges.length, skills: countOf(exchanges.flatMap((e) => e.needs.map((n) => n.key))) })),
  lessons: LESSONS.map(({ id, title, estimatedMinutes }) => ({ id, title, minutes: estimatedMinutes })),
  topics: TOPICS,
  skills: SKILLS,
};
