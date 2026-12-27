import { answerProgress, studyPlan } from "./numbers";
import { routeMessage } from "./route";

// Turns a message into Flare's reply. Everything here is counted from the logbook or copied from our lessons and guide.
// Flare writes no sentences of its own about flying. When it finds nothing, it says so.

export const NOT_FOUND = "I couldn't find that in our lessons or the radio guide, and I won't guess. Try other words, or ask your flight instructor.";
export const NOTES = {
  lesson: "For learning only. Not official flight guidance.",
  progress: "Counted from your own logbook.",
};
const ANSWER_WORDS = 120;

/** Offered as buttons, so they must all work. */
export const EXAMPLES = ["What did I do wrong?", "What does hold short mean?", "What should I practice?", "What is density altitude?"];

const FIXED = {
  empty: "Type or say a question, and I'll look in your logbook and in our lessons.",
  hello: "Hi. Ask me how your flight went, or about anything in the lessons and the radio guide.",
  about:
    "I'm Flare, the debrief helper. I'm software, not a person, and not a flight instructor.\nI count what went wrong in your logbook, and I look things up in our lessons and the radio guide. I copy their words and show you where they come from. If I can't find something, I say so.",
  "real-flight":
    "I can't help with a real flight. I only know these lessons, not today's weather or your airplane.\nFor a real flight, get a briefing from Flight Service and talk to your flight instructor. In an emergency, contact air traffic control or call 911.",
  crisis:
    "I'm really glad you said something. I'm only software, and you deserve a real person right now.\nIn the US, call or text 988 at any time. It's free and private. If you're in danger now, call 911. Outside the US, call your local emergency number.\nPlease also tell an adult you trust.",
  study: "Three things help most:\nSay the call before you read it. Remembering beats rereading.\nDo a little every day. One mission takes about 4 minutes.\nGo back to what you missed. The debrief above keeps that list for you.",
  unclear: "Tell me what you mean, like \"What is density altitude?\" Then ask me to say it more simply.",
  offline: "I couldn't open the lessons. Check your connection and ask again. Questions about your logbook still work.",
};

const wordCount = (text) => text.split(" ").length;
const fixed = (name) => ({ kind: "fixed", text: FIXED[name], links: [] });

function sourcesOf(passages, { lessons }) {
  const ids = [...new Set(passages.map((p) => p.lessonId))];
  return ids.map((id) => {
    const { title, from, href } = lessons[id];
    const sections = [...new Set(passages.filter((p) => p.lessonId === id).map((p) => p.title))].filter((name) => name !== title);
    return { title, from, sections, href };
  });
}

function lessonAnswer(passages, paragraphs, { library }) {
  const text = [...new Set(paragraphs)].reduce((all, p) => (all.length === 0 || wordCount([...all, p].join(" ")) <= ANSWER_WORDS ? [...all, p] : all), []).join("\n");
  const { mission } = library.lessons[passages[0].lessonId];
  return { kind: "lesson", text, note: NOTES.lesson, sources: sourcesOf(passages, library), passageIds: passages.map((p) => p.id), links: mission ? [{ href: `/radio/${mission}`, label: "Practice it on the radio" }] : [] };
}

function fromLessons(question, context) {
  const { passages } = context.search(question);
  if (passages.length === 0) return { kind: "not-found", text: NOT_FOUND, links: [{ href: "/lessons", label: "All lessons" }, { href: "/guide", label: "Radio guide" }] };
  const [first] = passages;
  const paragraphs = [first.best];
  // One sentence is thin, so the section it comes from adds its best paragraph.
  if (wordCount(first.best) < 35) {
    const more = first.topic ? passages.find((p) => !p.topic && p.lessonId === first.lessonId)?.best : first.text[first.text.indexOf(first.best) + 1];
    if (more) paragraphs.push(more);
  }
  return lessonAnswer(passages, paragraphs, context);
}

/** The part behind the last answer again, in its shortest form: one sentence, and an example if there is one. */
function simpler(context) {
  const { passages } = context.library;
  const shown = passages.find((p) => p.id === context.last?.passageIds?.[0]);
  if (!shown) return fixed("unclear");
  if (shown.brief) return lessonAnswer([shown], [shown.brief], context);
  const shared = (p) => p.title.toLowerCase().split(" ").filter((w) => shown.title.toLowerCase().includes(w)).length;
  const topic = passages.filter((p) => p.topic && p.lessonId === shown.lessonId).reduce((best, p) => (shared(p) > shared(best) ? p : best));
  const section = shown.topic ? passages.find((p) => !p.topic && p.lessonId === shown.lessonId && shared(p) > 0) : shown;
  return lessonAnswer([topic, ...(section ? [section] : [])], [topic.text[0], ...(section?.example ? [section.example] : [])], context);
}

/**
 * @param {string} message
 * @param {{ library?: object, search?: Function, data: { book: object, catalog: object }, last?: object }} context
 *   `library` and `search` are missing while the lessons can't be loaded, `last` is the previous answer if it was from a lesson
 * @returns {{ kind: "progress" | "lesson" | "not-found" | "fixed", text: string, links: { href: string, label: string }[],
 *   note?: string, sources?: object[], passageIds?: string[] }}
 */
export function reply(message, context) {
  const route = routeMessage(message);
  if (route.kind in FIXED) return fixed(route.kind);
  if (route.kind === "progress") return { kind: "progress", note: NOTES.progress, ...answerProgress(route.what, context.data) };
  if (route.kind === "plan") return { kind: "progress", note: NOTES.progress, ...studyPlan(route.minutes, context.data) };
  if (!context.library) return fixed("offline");
  return route.kind === "simpler" ? simpler(context) : fromLessons(message, context);
}
