import { addDays } from "@/lib/progress/dates";
import { MASTERY } from "@/lib/progress/mastery";
import { isLessonUnlocked, lessonStates, pickCurrentSubject } from "@/lib/progress/path";
import { sessionHref } from "@/lib/practice-modes";

// Answers about the learner's own progress. Every number is worked out here from saved events. The language model never
// sees them and never writes these sentences, so it can't get a number wrong.

const ENOUGH = { topic: MASTERY.minAttempts, trend: 5 }; // answers needed before we judge
const STEADY = 5; // a change of up to 5 points is no trend

const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : null);
export const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const shortDate = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const list = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);

/** First and last day of a window, both included. "week" is the last 7 days and "month" the last 30, today included. */
export function windowDays(name, today) {
  const back = (n) => addDays(today, -n);
  return {
    today: { from: today, to: today },
    yesterday: { from: back(1), to: back(1) },
    week: { from: back(6), to: today },
    "last-week": { from: back(13), to: back(7) },
    month: { from: back(29), to: today },
    all: { from: null, to: null },
  }[name];
}

function windowWords(name, today) {
  const { from, to } = windowDays(name, today);
  return { today: "today", yesterday: "yesterday", week: "in the last 7 days", "last-week": `between ${shortDate(from ?? today)} and ${shortDate(to ?? today)}`, month: "in the last 30 days", all: "so far" }[name];
}

/** Right and wrong first tries. Second tries never count, like on the Progress page. */
export function tallyAnswers(events, { from = null, to = null, subjectId, lessonId, conceptId } = {}) {
  const answers = events.filter(
    (e) =>
      e.type === "answer.recorded" &&
      !e.retry &&
      (!from || e.day >= from) &&
      (!to || e.day <= to) &&
      (!subjectId || e.subjectId === subjectId) &&
      (!lessonId || e.lessonId === lessonId) &&
      (!conceptId || e.conceptIds.includes(conceptId)),
  );
  const correct = answers.filter((e) => e.correct).length;
  return { answered: answers.length, correct, wrong: answers.length - correct, accuracy: percent(correct, answers.length) };
}

/** The last 7 days against the 7 before. `direction` is null when either has too few answers to judge. */
export function trend(events, today, filter = {}) {
  const now = tallyAnswers(events, { ...filter, ...windowDays("week", today) });
  const before = tallyAnswers(events, { ...filter, ...windowDays("last-week", today) });
  if (Math.min(now.answered, before.answered) < ENOUGH.trend) return { direction: null, change: null, now, before };
  const change = now.accuracy - before.accuracy;
  return { direction: Math.abs(change) <= STEADY ? "steady" : change > 0 ? "up" : "down", change, now, before };
}

/** Topics with answers, each with how the last few went (the same answers mastery is measured from). */
function practiced({ progress, catalog }, subjectId) {
  return Object.entries(catalog.concepts)
    .filter(([id, c]) => progress.concepts[id]?.attempts > 0 && (!subjectId || c.subjectId === subjectId))
    .map(([id, c]) => {
      const { attempts, score, level } = progress.concepts[id];
      const recent = Math.min(attempts, MASTERY.window);
      return { ...c, id, attempts, score, level, recent, right: Math.round(score * recent) };
    });
}

/** The lesson that comes next in a course, and whether the lesson before it still has loose ends. */
export function readiness({ progress, catalog }, subjectId) {
  const subject = catalog.subjects.find((s) => s.id === subjectId);
  const nextId = lessonStates(subject.lessonIds, progress.completedLessonIds).find((l) => l.state === "current")?.id;
  if (!nextId) return { verdict: "finished", subject, next: null, waiting: 0, shaky: [] };
  const i = subject.lessonIds.indexOf(nextId);
  const next = subject.lessons[i];
  if (i === 0) return { verdict: "first", subject, next, waiting: 0, shaky: [] };
  const checked = next.isReview ? subject.lessons.slice(0, i) : [subject.lessons[i - 1]];
  const ids = checked.map((l) => l.id);
  const waiting = progress.reviewQueue.filter((q) => ids.includes(q.lessonId)).length;
  const shaky = checked.flatMap((l) => l.concepts).filter((c) => progress.concepts[c.id]?.level === "learning").map((c) => c.label);
  return { verdict: waiting || shaky.length ? "almost" : "ready", subject, next, checked, waiting, shaky };
}

export const LINKS = {
  weak: { href: sessionHref("weak"), label: "Practice weak areas" },
  review: { href: sessionHref("review"), label: "Review my mistakes" },
  mixed: { href: sessionHref("mixed"), label: "Mixed practice" },
  progress: { href: "/progress", label: "Open my progress" },
  learn: { href: "/learn", label: "Go to Learn" },
};
export const lessonLink = (subjectId, lesson) => ({ href: `/learn/${subjectId}/${lesson.id}`, label: `Start ${lesson.title}` });

const nothingYet = () => ({ text: "You haven't answered any questions yet. Your numbers start with your first lesson.", links: [LINKS.learn] });

/** Lessons open in order. A link to a closed one would only lead to a page that says so. */
export function isOpen({ catalog, progress }, subjectId, lessonId) {
  return isLessonUnlocked(catalog.subjects.find((s) => s.id === subjectId).lessonIds, progress.completedLessonIds, lessonId);
}

export function currentSubjectId({ progress, catalog }) {
  return pickCurrentSubject(catalog.subjects, progress.completedLessonIds, progress.lastActiveSubjectId);
}

/** What the numbers are about, in words: "Aviation Weather", "Fog", or "" for everything. */
function scopeName({ subjectId, lessonId, conceptId }, catalog) {
  if (conceptId) return catalog.concepts[conceptId].label;
  if (lessonId) return catalog.subjects.flatMap((s) => s.lessons).find((l) => l.id === lessonId).title;
  return subjectId ? catalog.subjects.find((s) => s.id === subjectId).title : "";
}

function counted(request, data) {
  const { metric, window = "all" } = request;
  const { events, today, catalog } = data;
  const name = scopeName(request, catalog);
  const questions = (n) => (name ? `${n} ${name} question${n === 1 ? "" : "s"}` : count(n, "question"));
  const tally = tallyAnswers(events, { ...request, ...windowDays(window, today) });
  const when = windowWords(window, today);
  if (tally.answered === 0) {
    const all = tallyAnswers(events, request);
    if (tallyAnswers(events).answered === 0) return nothingYet();
    if (all.answered === 0) return { text: `You haven't answered any ${name} questions yet.`, links: [LINKS.learn] };
    return { text: `You haven't answered any ${name ? `${name} ` : ""}questions ${when}. Over all time it's ${all.correct} of ${all.answered} right (${all.accuracy}%).`, links: [LINKS.progress] };
  }
  const links = [LINKS.progress];
  if (metric === "answered") return { text: `You answered ${questions(tally.answered)} ${when}, and got ${tally.correct} of them right.`, links };
  if (metric === "wrong") {
    if (tally.wrong === 0) return { text: `You didn't miss any ${name ? `${name} ` : ""}questions ${when}: ${tally.correct} of ${tally.answered} right.`, links };
    return { text: `You missed ${tally.wrong} of ${questions(tally.answered)} ${when}. The other ${tally.correct} were right.`, links: [LINKS.review, LINKS.progress] };
  }
  return { text: `You got ${tally.correct} of ${questions(tally.answered)} right ${when}. That's ${tally.accuracy}%.`, links };
}

const topicLine = (t) => `${t.label}: ${t.right} of your last ${t.recent} right`;

/** Topics that need work, weakest first. Only those with enough answers to judge. */
export const weakTopics = (data, subjectId) =>
  practiced(data, subjectId)
    .filter((t) => t.attempts >= ENOUGH.topic && t.level !== "mastered")
    .sort((a, b) => a.score - b.score || b.attempts - a.attempts);

function weakest(request, data) {
  const topics = practiced(data, request.subjectId);
  if (topics.length === 0) return counted({ ...request, metric: "correct", window: "all" }, data);
  const where = request.subjectId ? ` in ${scopeName(request, data.catalog)}` : "";
  const judged = topics.filter((t) => t.attempts >= ENOUGH.topic);
  const early = topics.filter((t) => t.attempts < ENOUGH.topic && t.score < MASTERY.masteredAt).sort((a, b) => a.score - b.score);
  const weak = weakTopics(data, request.subjectId);
  if (judged.length === 0) {
    const most = Math.max(...topics.map((t) => t.attempts));
    return { text: `Too early to say. A topic needs at least ${ENOUGH.topic} answers, and the most you have on one${where} is ${most}.`, links: [LINKS.mixed] };
  }
  const lines = [];
  if (weak.length === 0) lines.push(early.length ? `No weak topics${where} among the ones I can judge.` : `No weak topics${where} right now. Every topic you've practiced is mastered.`);
  else lines.push(`Your weakest topic${where} is ${topicLine(weak[0])}.`);
  if (weak.length > 1) lines.push("Next come:", ...weak.slice(1, 3).map(topicLine));
  if (early.length > 0) lines.push(`Too early to judge: ${early[0].label}, with only ${count(early[0].attempts, "answer")} so far.`);
  return { text: lines.join("\n"), links: weak.length ? [LINKS.weak] : [LINKS.mixed] };
}

function strongest(request, data) {
  const topics = practiced(data, request.subjectId);
  if (topics.length === 0) return counted({ ...request, metric: "correct", window: "all" }, data);
  const where = request.subjectId ? ` in ${scopeName(request, data.catalog)}` : "";
  const strong = topics.filter((t) => t.attempts >= ENOUGH.topic && t.level === "mastered").sort((a, b) => b.score - a.score || b.attempts - a.attempts);
  if (strong.length === 0) {
    if (topics.every((t) => t.attempts < ENOUGH.topic)) return { text: `Not enough answers to say yet. A topic needs at least ${ENOUGH.topic} answers before I call it strong.`, links: [LINKS.mixed] };
    return { text: `No topic${where} is mastered yet. That takes ${ENOUGH.topic} answers, at least 80% of the last ${MASTERY.window} right, and the latest one right.`, links: [LINKS.weak] };
  }
  const lines = [`Your strongest topic${where} is ${topicLine(strong[0])}.`];
  if (strong.length > 1) lines.push("Next come:", ...strong.slice(1, 3).map(topicLine));
  return { text: lines.join("\n"), links: [LINKS.progress] };
}

function streak(_, { progress }) {
  const { current, longest, atRisk } = progress.streak;
  if (current === 0) return { text: `You don't have a streak right now.${longest ? ` Your longest was ${count(longest, "day")}.` : ""} Finish a lesson or a practice set today to start one.`, links: [LINKS.learn] };
  return { text: `Your streak is ${count(current, "day")}. Your longest is ${count(longest, "day")}.${atRisk ? " Study today to keep it going." : ""}`, links: atRisk ? [LINKS.learn] : [LINKS.progress] };
}

const xp = (_, { progress }) => ({ text: `You have ${progress.totalXp} XP in total, and earned ${progress.todayXp} of it today.`, links: [LINKS.progress] });

function goal(_, { progress }) {
  const { todayXp, dailyGoal, goalMet } = progress;
  if (goalMet) return { text: `You've reached today's goal: ${todayXp} of ${dailyGoal} XP.`, links: [LINKS.progress] };
  return { text: `You have ${todayXp} of ${dailyGoal} XP today, so ${dailyGoal - todayXp} to go.`, links: [LINKS.learn] };
}

function lessons({ subjectId }, { progress, catalog }) {
  if (subjectId) {
    const { completed, total } = progress.subjects[subjectId];
    return { text: `You've finished ${completed} of ${count(total, "lesson")} in ${scopeName({ subjectId }, catalog)}.`, links: [LINKS.learn] };
  }
  const total = catalog.subjects.reduce((sum, s) => sum + s.lessonIds.length, 0);
  const lines = [`You've finished ${progress.lessonsCompleted} of ${count(total, "lesson")}.`];
  if (progress.lessonsCompleted > 0) lines.push(...catalog.subjects.map((s) => `${s.title}: ${progress.subjects[s.id].completed} of ${progress.subjects[s.id].total}`));
  return { text: lines.join("\n"), links: [LINKS.learn] };
}

function review(_, { progress }) {
  const n = progress.reviewQueue.length;
  if (n === 0) return { text: "Your review list is empty. Nothing to clear.", links: [LINKS.mixed] };
  return { text: `${count(n, "question")} ${n === 1 ? "is" : "are"} waiting on your review list. They leave it once you get them right in a later session.`, links: [LINKS.review] };
}

function improving({ subjectId }, { events, today, catalog }) {
  if (tallyAnswers(events).answered === 0) return nothingYet();
  const { direction, now, before } = trend(events, today, { subjectId });
  const where = subjectId ? ` in ${scopeName({ subjectId }, catalog)}` : "";
  if (!direction) {
    return { text: `I can't tell yet${where}. I compare the last 7 days with the 7 before, and need at least ${ENOUGH.trend} answers in each. You have ${now.answered} and ${before.answered}.`, links: [LINKS.mixed] };
  }
  const recent = `${now.accuracy}% right${where} in the last 7 days (${now.correct} of ${now.answered})`;
  const earlier = `${before.accuracy}% in the 7 days before (${before.correct} of ${before.answered})`;
  return {
    text: {
      up: `You're improving. You got ${recent}, up from ${earlier}.`,
      down: `Not this week. You got ${recent}, down from ${earlier}.`,
      steady: `You're holding steady. You got ${recent}, and ${earlier}.`,
    }[direction],
    links: direction === "down" ? [LINKS.weak, LINKS.progress] : [LINKS.progress],
  };
}

function ready({ subjectId }, data) {
  const { verdict, subject, next, checked, waiting, shaky } = readiness(data, subjectId ?? currentSubjectId(data));
  if (verdict === "finished") return { text: `You've finished every lesson in ${subject.title}. Mixed practice keeps it fresh.`, links: [LINKS.mixed] };
  const start = lessonLink(subject.id, next);
  if (verdict === "first") return { text: `Yes. ${next.title} is the first lesson in ${subject.title}, and it needs nothing before it.`, links: [start] };
  const before = checked.length === 1 ? checked[0].title : "this course";
  if (verdict === "ready") return { text: `Yes. Your next lesson is ${next.title}. You have no missed questions left from ${before}, and none of its topics look shaky.`, links: [start] };
  const steps = [waiting && `clear ${count(waiting, "missed question")} from ${before}`, shaky.length && `practice ${list(shaky.slice(0, 3))}`].filter(Boolean);
  return { text: `Almost. Your next lesson is ${next.title}. First ${steps.join(", and ")}.`, links: [waiting ? LINKS.review : LINKS.weak, start] };
}

function next({ subjectId }, data) {
  const { subject, next: lesson } = readiness(data, subjectId ?? currentSubjectId(data));
  if (!lesson) return { text: `You've finished every lesson in ${subject.title}.`, links: [LINKS.mixed] };
  return { text: `Your next lesson is ${lesson.title}, in ${subject.title}.`, links: [lessonLink(subject.id, lesson)] };
}

function achievements(_, { progress }) {
  const earned = progress.achievements.filter((a) => a.unlockedAt);
  const lines = [`You've earned ${earned.length} of ${count(progress.achievements.length, "achievement")}.`];
  if (earned.length > 0) lines.push(`Latest: ${[...earned].sort((a, b) => (a.unlockedAt < b.unlockedAt ? 1 : -1))[0].title}`);
  return { text: lines.join("\n"), links: [LINKS.progress] };
}

function overview(request, data) {
  const { events, progress } = data;
  const all = tallyAnswers(events);
  if (all.answered === 0) return nothingYet();
  const total = data.catalog.subjects.reduce((sum, s) => sum + s.lessonIds.length, 0);
  return {
    text: [
      `Lessons finished: ${progress.lessonsCompleted} of ${total}`,
      `Right on the first try: ${all.correct} of ${all.answered} (${all.accuracy}%)`,
      `Streak: ${count(progress.streak.current, "day")}`,
      `Waiting on your review list: ${count(progress.reviewQueue.length, "question")}`,
      weakest({}, data).text.split("\n")[0],
    ].join("\n"),
    links: [LINKS.progress],
  };
}

const exam = () => ({
  text: "I can't tell you that. Your numbers here only show how you did on PilotPip's own practice questions. They don't predict an FAA test, a checkride or a solo. Your flight instructor decides when you're ready for those.",
  links: [LINKS.weak],
});

const time = () => ({ text: "I can't tell you that. PilotPip doesn't time lessons. It only saves how long each practice set took.", links: [LINKS.progress] });

const METRICS = { correct: counted, wrong: counted, answered: counted, accuracy: counted, weakest, strongest, streak, xp, goal, lessons, review, trend: improving, ready, next, achievements, overview, exam, time };

/**
 * @param {{ metric: string, window?: string, subjectId?: string, lessonId?: string, conceptId?: string }} request
 * @param {{ events: object[], progress: object, today: string, catalog: object }} data
 * @returns {{ text: string, links: { href: string, label: string }[] }}
 */
export const answerProgress = (request, data) => METRICS[request.metric](request, data);
