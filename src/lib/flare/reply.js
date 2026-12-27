import { ABOUT_FLYING, LEARNER_ABOUT_FLYING, OFF_LIMITS } from "./check";
import { answerProgress, isOpen, LINKS } from "./numbers";
import { studyPlan } from "./plan";
import { studyMessages } from "./prompts";
import { routeMessage } from "./route";

// Turns a message into Flare's reply. Everything here is worked out from the learner's saved answers or copied from our
// lessons. The language model is asked for one kind only, study help, and only through the `write` field.

export const NOT_FOUND = "I could not find this in my PilotPip lessons. Try rewording it or open the relevant lesson.";
export const NOTES = {
  lesson: "For learning only. Not official flight guidance.",
  progress: "Counted from your own answers.",
  plan: "Made from your own progress.",
  general: "General answer, not from PilotPip lessons. It can be wrong.",
};
const ANSWER_WORDS = 120;

/** Offered as buttons in an empty chat, so they must all work. */
export const EXAMPLES = ["What is my weakest topic?", "What is drag?", "Plan 20 minutes with 5 questions", "Am I ready for the next lesson?"];

const FIXED = {
  empty: "Type a question, and I'll look in your progress and in our lessons.",
  hello: "Hi. Ask me about your progress, or about anything in our lessons.",
  about:
    "I'm Flare, a study helper. I'm software, not a person, and not a flight instructor.\nI can:\nCount your progress, like \"What is my weakest topic?\"\nFind answers in our lessons, like \"What is drag?\"\nMake a study plan, like \"Plan 20 minutes with 5 questions\"",
  "real-flight":
    "I can't help with a real flight. I only know PilotPip's lessons, not today's weather or your airplane.\nFor a real flight, get a briefing from Flight Service and talk to your flight instructor. In an emergency, contact air traffic control or call 911.",
  crisis:
    "I'm really glad you said something. I'm only software, and you deserve a real person right now.\nIn the US, call or text 988 at any time. It's free and private. If you're in danger now, call 911. Outside the US, call your local emergency number.\nPlease also tell an adult you trust.",
  unclear: "Tell me which topic you mean, like \"What is density altitude?\" Then ask me to say it more simply.",
  offline: "I couldn't open the lessons. Check your connection and ask again. Questions about your progress still work.",
  declined: "I can't help with that. I'm here for flying lessons and studying.",
};

// Shown when there is no language model on this device, or when its answer was dropped.
const STUDY_TIPS =
  "Here is what PilotPip gives you for that:\nAnswer questions from memory instead of rereading. Mixed practice does this.\nClear your review list, so missed questions come back until you know them.\nKeep sessions short. One lesson takes about 10 minutes.";

const WORD = /\b(define|definition of|meaning of)\b|\bwhat (does|do|did) .+ mean\b|\bwhat is the (word|term)\b/i;
/** Asks for the word itself, so a lesson that only happens to use it is no answer. */
const DICTIONARY = /\b(the word|define|definition of|meaning of)\b/i;
const ACRONYM = /\b[A-Z]{2,}\d*\b/;

const wordCount = (text) => text.split(" ").length;
const fixed = (name, links = []) => ({ kind: "fixed", text: FIXED[name], links });

function sourcesOf(passages, { library: { lessons }, data }) {
  const ids = [...new Set(passages.map((p) => p.lessonId))];
  return ids.map((id) => {
    const { title, course, subjectId, updated } = lessons[id];
    return { lesson: title, course, sections: [...new Set(passages.filter((p) => p.lessonId === id).map((p) => p.title))], updated, ...(isOpen(data, subjectId, id) ? { href: `/learn/${subjectId}/${id}` } : {}) };
  });
}

function lessonAnswer(passages, paragraphs, context) {
  const text = [...new Set(paragraphs)].reduce((all, p) => (all.length === 0 || wordCount([...all, p].join(" ")) <= ANSWER_WORDS ? [...all, p] : all), []).join("\n");
  return { kind: "lesson", text, note: NOTES.lesson, sources: sourcesOf(passages, context), passageIds: passages.map((p) => p.id), links: [] };
}

function fromLessons(question, context) {
  const { passages } = context.search(question);
  if (passages.length === 0) return null;
  const [first] = passages;
  const paragraphs = [first.best];
  // One sentence is thin, so the section it comes from adds its best paragraph.
  if (wordCount(first.best) < 35) {
    const more = first.topic ? passages.find((p) => !p.topic && p.lessonId === first.lessonId)?.best : first.text[first.text.indexOf(first.best) + 1];
    if (more) paragraphs.push(more);
  }
  return { answer: lessonAnswer(passages, paragraphs, context), explains: first.explains };
}

/** The lesson behind the last answer again, in its shortest form: one sentence and an example. */
function simpler(context) {
  const { library, last } = context;
  const shown = library.passages.find((p) => p.id === last?.passageIds?.[0]);
  if (!shown) return fixed("unclear");
  const shared = (p) => p.title.toLowerCase().split(" ").filter((w) => shown.title.toLowerCase().includes(w)).length;
  const topics = library.passages.filter((p) => p.topic && p.lessonId === shown.lessonId);
  const topic = topics.reduce((best, p) => (shared(p) > shared(best) ? p : best));
  const section = shown.topic ? library.passages.find((p) => !p.topic && p.lessonId === shown.lessonId && shared(p) > 0) : shown;
  return lessonAnswer([topic, ...(section ? [section] : [])], [topic.text[0], ...(section?.example ? [section.example] : [])], context);
}

const STUDY_HELP = { text: STUDY_TIPS, links: [LINKS.mixed, LINKS.review] };
const UNKNOWN_WORD = { text: "Our lessons don't explain that word.", links: [] };
const general = (question, without) => (OFF_LIMITS.test(question) ? fixed("declined") : { kind: "general", ...without, write: { messages: studyMessages(question), words: 90, note: NOTES.general } });
const notFound = () => ({ kind: "not-found", text: NOT_FOUND, links: [LINKS.learn] });

/**
 * @param {string} message
 * @param {{ library?: object, search?: Function, data: object, last?: object }} context
 *   `library` and `search` are missing while the lessons can't be loaded, `last` is the previous answer if it was from a lesson
 * @returns {{ kind: "progress" | "plan" | "lesson" | "general" | "not-found" | "fixed", text: string, links: object[],
 *   note?: string, sources?: object[], passageIds?: string[], write?: { messages: object[], words: number, note: string } }}
 */
export function reply(message, context) {
  const route = routeMessage(message, context.data.catalog);
  if (route.kind in FIXED) return fixed(route.kind, route.kind === "hello" || route.kind === "about" ? [LINKS.learn] : []);
  if (route.kind === "progress") return { kind: "progress", note: NOTES.progress, ...answerProgress(route.request, context.data) };
  if (route.kind === "plan") return { kind: "plan", note: NOTES.plan, ...studyPlan(route, context.data) };
  if (route.kind === "simpler") return context.library ? simpler(context) : fixed("offline");

  const aboutFlying = ABOUT_FLYING.test(message) || LEARNER_ABOUT_FLYING.test(message);
  if (route.kind === "study" && !aboutFlying) return general(message, STUDY_HELP);
  const everyday = WORD.test(message) && !aboutFlying && !ACRONYM.test(message);
  if (!context.library) return fixed("offline");
  const found = fromLessons(message, context);
  if (found && !(everyday && DICTIONARY.test(message) && !found.explains)) return found.answer;
  return everyday ? general(message, UNKNOWN_WORD) : notFound();
}
