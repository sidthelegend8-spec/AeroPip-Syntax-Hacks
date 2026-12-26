import { z } from "@/lib/zod";
import { getLesson, getQuestionPool, getSubject } from "@/content";
import { LABS } from "@/components/lab/labs";
import { ERROR_CODE } from "@/lib/problems";
import { NOTE_LIMIT, REPORT_FORMS } from "./forms";

// Turns what the browser sent into one row for the reports table, or null if anything about it is off.
// The names of lessons and the words of questions come from our own content, never from the browser.

const side = z.number().int().min(1).max(10000);

const reportSchema = z.object({
  kind: z.enum(Object.keys(REPORT_FORMS)),
  reason: z.string(),
  note: z.string().max(NOTE_LIMIT),
  page: z.string().max(200).regex(/^\/[a-z0-9/_-]*$/i),
  questionId: z.string().optional(),
  screen: z.object({ width: side, height: side }).optional().catch(undefined),
  code: z.string().regex(ERROR_CODE).optional().catch(undefined), // from the "Something broke" screen
});

const PAGE_NAMES = {
  "/": "Home page",
  "/learn": "Dashboard",
  "/lessons": "Curriculum",
  "/curriculum": "Curriculum",
  "/lab": "Labs list",
  "/tools": "Labs list",
  "/practice": "Practice",
  "/practice/session": "Practice",
  "/preflight": "Daily Preflight",
  "/calls": "Pip calls",
  "/progress": "Progress",
  "/settings": "Settings",
};

const BROWSERS = [
  [/Instagram/, "Instagram app"],
  [/TikTok|musical_ly|BytedanceWebview/, "TikTok app"],
  [/Edg/, "Edge"],
  [/OPR\//, "Opera"],
  [/SamsungBrowser/, "Samsung Internet"],
  [/Firefox|FxiOS/, "Firefox"],
  [/Chrome|CriOS/, "Chrome"],
  [/Safari/, "Safari"],
];

const SYSTEMS = [
  [/iPhone/, "iPhone"],
  [/iPad/, "iPad"],
  [/Android/, "Android"],
  [/CrOS/, "Chromebook"],
  [/Windows/, "Windows"],
  [/Macintosh/, "Mac"],
  [/Linux/, "Linux"],
];

const firstMatch = (list, text) => list.find(([pattern]) => pattern.test(text))?.[1];

/** "Safari on iPhone". Only names from the lists above, never the browser's own text. */
export function describeDevice(userAgent) {
  const browser = firstMatch(BROWSERS, userAgent);
  const system = firstMatch(SYSTEMS, userAgent);
  return browser && system ? `${browser} on ${system}` : (browser ?? system ?? "");
}

function lessonName(subjectId, lessonId) {
  const lesson = getLesson(subjectId, lessonId);
  return lesson && `${getSubject(subjectId).shortTitle}: ${lesson.title}`;
}

/** A name for a page that makes sense in a list of reports, or the address if it has none. */
export function describePage(page) {
  const [area, first, second] = page.split("/").filter(Boolean);
  if (area === "learn" || area === "curriculum") {
    const name = second ? lessonName(first, second) : getSubject(first)?.title;
    if (name) return name;
  }
  if (area === "lab" || area === "tools") {
    const lab = LABS.find((l) => l.slug === first);
    if (lab) return lab.title;
  }
  return PAGE_NAMES[page] ?? page;
}

// Control characters, and the invisible marks that can reverse or hide text. Line breaks stay.
const INVISIBLE = /[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;

export function readReport(body, userAgent) {
  const { success, data } = reportSchema.safeParse(body);
  if (!success) return null;
  const { kind, page, screen, code } = data;

  const reason = REPORT_FORMS[kind].reasons.find((r) => r.id === data.reason);
  const note = data.note.replace(INVISIBLE, "").trim();
  if (!reason || (reason.needsNote && !note)) return null;

  let about = describePage(page);
  let question = null;
  if (kind === "question") {
    const found = getQuestionPool().find((q) => q.question.id === data.questionId);
    if (!found) return null;
    question = found.question;
    about = lessonName(found.subjectId, found.lessonId);
  }

  const device = [describeDevice(userAgent), screen && `${screen.width} x ${screen.height}`, code && `error ${code}`].filter(Boolean).join(", ");
  return {
    p_kind: kind,
    p_reason: reason.label,
    p_note: note,
    p_about: about.slice(0, 160),
    p_question: question && question.prompt.slice(0, 600),
    p_question_id: question && question.id,
    p_page: page,
    p_device: device,
  };
}
