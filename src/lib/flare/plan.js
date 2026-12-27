import { count, currentSubjectId, isOpen, lessonLink, LINKS, readiness, weakTopics } from "./numbers";

// A study plan from the learner's own progress. Plain arithmetic, no language model, so the minutes always add up.

const DEFAULT_MINUTES = 20;

/** Lessons worth reading now: the one behind the weakest topic, then the next new ones in the course. */
function readingList(data, subjectId) {
  const { catalog } = data;
  const subject = catalog.subjects.find((s) => s.id === (subjectId ?? currentSubjectId(data)));
  const list = [];
  const [weak] = weakTopics(data, subjectId);
  if (weak) {
    const from = catalog.subjects.find((s) => s.id === weak.subjectId);
    list.push({ subjectId: from.id, lesson: from.lessons.find((l) => l.id === weak.lessonId), why: `${weak.label} is your weakest topic.` });
  }
  const { next } = readiness(data, subject.id);
  const upcoming = next ? subject.lessons.slice(subject.lessons.indexOf(next)) : [];
  upcoming.forEach((lesson, i) => list.push({ subjectId: subject.id, lesson, why: i === 0 ? "It's your next lesson." : "It comes after that." }));
  if (list.length === 0) list.push(...subject.lessons.slice(0, 1).map((lesson) => ({ subjectId: subject.id, lesson, why: "You've finished this course, so this is a refresher." })));
  return list.filter((item, i) => list.findIndex((other) => other.lesson.id === item.lesson.id) === i);
}

export function studyPlan({ questions, minutes, subjectId }, data) {
  let total = minutes ?? (questions ? Math.max(DEFAULT_MINUTES, questions + 10) : DEFAULT_MINUTES);
  const asked = questions ?? Math.min(20, Math.max(3, Math.round(total / 3)));
  const lines = [];
  if (asked > total) {
    lines.push(`I count about a minute for each question, so ${asked} questions take about ${asked} minutes, not ${total}.`);
    total = asked;
  }
  lines.push(`Your plan: ${total} minutes, ${asked} questions.`);

  const reading = total - asked;
  const recap = reading >= 6 ? Math.max(2, Math.round(reading / 5)) : 0;
  const steps = [];
  const links = [];
  let left = reading - recap;
  const list = left >= 2 ? readingList(data, subjectId).slice(0, 4) : [];
  if (left < 2) left = 0;
  list.forEach(({ subjectId: id, lesson, why }, i) => {
    if (left === 0) return;
    let time = Math.min(lesson.estimatedMinutes, left);
    if (left - time < 4 || i === list.length - 1) time = left;
    left -= time;
    steps.push([time, `read ${lesson.title}. ${why}`]);
    if (isOpen(data, id, lesson.id)) links.push({ ...lessonLink(id, lesson), label: `Open ${lesson.title}` });
  });

  const waiting = data.progress.reviewQueue.length;
  const weak = weakTopics(data, subjectId).length > 0;
  const source = waiting ? `Start with your review list, where ${count(waiting, "question")} ${waiting === 1 ? "is" : "are"} waiting.` : weak ? "Take them from your weak areas." : "Take them from mixed practice.";
  links.unshift(waiting ? LINKS.review : weak ? LINKS.weak : LINKS.mixed);
  steps.push([asked + (reading > 0 && reading < 2 ? reading : 0), `answer ${asked} questions. ${source}`]);
  if (recap) steps.push([recap, "close everything and say the main ideas in your own words."]);

  lines.push(...steps.map(([time, what], i) => `${i + 1}. **${time} min**: ${what}`));
  return { text: lines.join("\n"), links: links.slice(0, 3) };
}
