import { conceptStats } from "../progress/mastery";

// Tally grows through eight stages as the learner progresses. Stages unlock in order, each needing
// everything before it. The stage is the highest one ever reached, replayed from the event log, so
// Tally never downgrades when mastery later slips.
//
// The top three goals are fixed counts, so shipping a new course never moves them further away.
// While the catalog is small, the concept goals are capped at a share of all concepts instead.

export const TALLY_RULES = {
  sportLessons: 3,
  turbopropLessons: 12,
  regionalCourses: 2,
  airlinerConcepts: 60,
  airlinerShareCap: 0.6,
  superConcepts: 120,
  superShareCap: 0.9,
  superTimedScore: 0.8,
};

export const TALLY_STAGES = [
  { id: "paper", name: "Paper plane", goal: "Where every pilot starts." },
  { id: "trainer", name: "Trainer", goal: "Complete your first lesson." },
  { id: "sport", name: "Sport plane", goal: `Complete ${TALLY_RULES.sportLessons} lessons.` },
  { id: "twin", name: "Twin", goal: "Complete every Flight Fundamentals lesson." },
  { id: "turboprop", name: "Turboprop", goal: `Complete ${TALLY_RULES.turbopropLessons} lessons.` },
  { id: "regional", name: "Regional jet", goal: `Complete every lesson in any ${TALLY_RULES.regionalCourses} courses.` },
  { id: "airliner", name: "Airliner", goal: `Master ${TALLY_RULES.airlinerConcepts} concepts.` },
  { id: "super", name: "Super jet", goal: `Master ${TALLY_RULES.superConcepts} concepts and score 80% or better on a timed practice.` },
];

/** Concepts needed for the airliner and super jet stages in a catalog of `total` concepts. */
export function conceptTargets(total) {
  return {
    airliner: Math.min(TALLY_RULES.airlinerConcepts, Math.ceil(TALLY_RULES.airlinerShareCap * total)),
    super: Math.min(TALLY_RULES.superConcepts, Math.ceil(TALLY_RULES.superShareCap * total)),
  };
}

/** Each stage's goal text for this catalog; the concept counts follow conceptTargets. */
function goalsFor(totals) {
  const need = conceptTargets(totals.concepts);
  const courses = Math.min(TALLY_RULES.regionalCourses, totals.courses.length);
  return TALLY_STAGES.map((s) => {
    if (s.id === "regional") return courses === 1 ? "Complete every lesson in the course." : `Complete every lesson in any ${courses} courses.`;
    if (s.id === "airliner") return `Master ${need.airliner} concepts.`;
    if (s.id === "super") return `Master ${need.super} concepts and score 80% or better on a timed practice.`;
    return s.goal;
  });
}

const byTime = (a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0);

/** Progress toward each stage's condition: [current, target] for stages 1–7. */
function measures(state, totals) {
  const fundamentalsDone = totals.fundamentals.filter((id) => state.completed.has(id)).length;
  const lessons = state.completed.size;
  const mastered = state.mastered.size;
  const need = conceptTargets(totals.concepts);
  const coursesDone = totals.courses.filter((ids) => ids.length > 0 && ids.every((id) => state.completed.has(id))).length;
  const courseTarget = Math.min(TALLY_RULES.regionalCourses, totals.courses.length);
  return [
    null,
    [lessons, 1],
    [lessons, Math.min(TALLY_RULES.sportLessons, totals.lessons)],
    [fundamentalsDone, totals.fundamentals.length],
    [lessons, Math.min(TALLY_RULES.turbopropLessons, totals.lessons)],
    [Math.min(coursesDone, courseTarget), courseTarget],
    [mastered, need.airliner],
    [mastered, need.super],
  ];
}

function stageFor(state, totals) {
  const m = measures(state, totals);
  let stage = 0;
  while (stage < 7) {
    const [current, target] = m[stage + 1];
    const met = current >= target && (stage + 1 < 7 || state.bestTimed >= TALLY_RULES.superTimedScore);
    if (!met) break;
    stage += 1;
  }
  return stage;
}

/**
 * Tally's stage for a learner. `catalog.subjects` = [{ id, lessonIds, conceptIds }].
 * Returns the stage, when each stage was first reached, and the next stage's goal with progress.
 */
export function tallyProgress(events, catalog) {
  const fundamentals = catalog.subjects.find((s) => s.id === "flight-fundamentals");
  const conceptIds = new Set(catalog.subjects.flatMap((s) => s.conceptIds));
  const totals = {
    lessons: catalog.subjects.reduce((n, s) => n + s.lessonIds.length, 0),
    fundamentals: fundamentals?.lessonIds ?? [],
    courses: catalog.subjects.map((s) => s.lessonIds),
    concepts: conceptIds.size,
  };
  const goals = goalsFor(totals);

  const state = { completed: new Set(), mastered: new Set(), bestTimed: 0 };
  const answersByConcept = {};
  const reached = [{ stage: 0, at: null, sessionId: null }];
  let stage = 0;

  for (const e of [...events].sort(byTime)) {
    if (e.type === "lesson.completed") {
      state.completed.add(e.lessonId);
    } else if (e.type === "practice.completed" && e.timed && e.total > 0) {
      state.bestTimed = Math.max(state.bestTimed, e.correct / e.total);
    } else if (e.type === "answer.recorded" && !e.retry) {
      for (const c of e.conceptIds) {
        if (!conceptIds.has(c)) continue;
        const answers = (answersByConcept[c] ??= []);
        answers.push(e);
        if (conceptStats(answers, null).level === "mastered") state.mastered.add(c);
        else state.mastered.delete(c);
      }
    } else {
      continue;
    }
    const now = stageFor(state, totals);
    for (let s = stage + 1; s <= now; s += 1) reached.push({ stage: s, at: e.at, sessionId: e.sessionId ?? null });
    stage = Math.max(stage, now);
  }

  let next = null;
  if (stage < 7) {
    const [current, target] = measures(state, totals)[stage + 1];
    next = { stage: stage + 1, id: TALLY_STAGES[stage + 1].id, name: TALLY_STAGES[stage + 1].name, goal: goals[stage + 1], current, target };
  }
  return { stage, id: TALLY_STAGES[stage].id, name: TALLY_STAGES[stage].name, reached, next, goals };
}

/** The evolution a lesson or practice session caused, as { from, to } stage numbers, or null. */
export function evolutionInSession(tally, sessionId) {
  const hits = tally.reached.filter((r) => r.sessionId != null && r.sessionId === sessionId).map((r) => r.stage);
  if (hits.length === 0) return null;
  return { from: Math.min(...hits) - 1, to: Math.max(...hits) };
}
