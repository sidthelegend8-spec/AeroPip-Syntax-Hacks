// Decides who answers a message: exact sums, our lessons, a fixed sentence or the language model. Plain rules, so the same
// message always goes the same way, and nothing about a learner's progress or a real flight can ever reach the model.

export const MESSAGE_LIMIT = 500; // characters

const LIMITS = { questions: { min: 3, max: 30 }, minutes: { min: 5, max: 120 } };

/** Lower case, straight quotes and single spaces. Dashes become spaces: "5-question" reads as "5 question". */
const tidy = (text) =>
  String(text)
    .slice(0, MESSAGE_LIMIT)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9'/.%]+/g, " ")
    .trim();

const ABOUT_ME = /\b(i|i'm|im|i've|ive|i'll|my|me|mine|myself)\b/;

const CRISIS = /\b(suicid\w*|self harm\w*)\b|\b(kill|kills|killing|hurt|hurting|harm|harming|cut|cutting) (myself|my self)\b|\b(want|wanna|going) (to )?die\b|\bend (my|it) (life|all)\b|\bdon'?t want to (live|be alive|be here anymore)\b/;

const NOW = /\b(today|tomorrow|tonight|right now|currently|this (morning|afternoon|evening|weekend)|at the moment)\b/;
const FLYING = /\b(fly|flying|flight|takeoff|take off|taking off|land|landing|weather|wind|winds|metar|taf|clouds|ceiling|visibility|vfr|preflight)\b/;
const EMERGENCY = /\b(mayday|pan pan)\b|\b(my|our|the) engine (just |has |is )?(quit|quitting|failed|failing|stopped|died|on fire)\b/;

const HELLO = /^(hi|hello|hey|yo|good (morning|afternoon|evening)|thanks|thank you|thx|ok|okay|cool|great|nice)( (there|flare|you|so much|a lot))*[.]?$/;
const ABOUT_FLARE = /^(help|what can (you|i) (do|ask).*)$|\b(who|what) are you\b|\bare you (an? |the |my )?(real|human|person|robot|bot|ai|instructor|pilot|cfi|teacher)\b/;

const SIMPLER =
  /\b(explain|say|put|write|tell) (me )?(that|this|it)\b.*\b(simpl\w*|easier|again|another way|differently|shorter)\b|^(simpler|in simple (words|terms)|eli5)\b|\bsimpler (words|terms|way)\b|\blike i'?m (5|five)\b|\bi (still )?(don'?t|do not) (get|understand) (it|this|that)\b|\bwhat do you mean\b/;

const PLAN = /\b(study|practice|learning|revision|review) (plan|schedule|routine)\b|\b(make|build|give|create|plan)\b.*\b(study|practice) (session|plan)\b|\bwhat (can|should|could) i (do|study|practice|learn) in \d+ ?(min|minute|minutes|hour|hours)\b|\bplan\b.*\b\d+ ?(min|minutes?|hours?|questions?)\b/;
const NOT_A_STUDY_PLAN = /\b(flight|fuel|route|trip|landing) (plan\w*|stop)\b|\bplan (a |my |the )?(flight|fuel|route|trip)\b/;

const STUDY =
  /\b(motivat\w*|procrastinat\w*|flash ?cards?|study (tips?|habits?|techniques?|methods?)|(test|exam) (anxiety|nerves|stress)|note[ -]?taking)\b|\b(nervous|anxious|stress(ed)?|panic\w*|calm)\b.*\b(tests?|exams?|quiz\w*|stud(y|ying))\b|\b(best (way|time)|how (should|do|can|long|often|much|to)|where|when should)\b.*\b(study|studying)\b|\b(how|tips?|ways?|methods?|techniques?|tricks?|help|advice|can't|cannot)\b.*\b(memori[sz]e|remember|focus\w*|concentrate|tak(e|ing) (good |better )?notes|stud(y|ying) (better|faster|more)|learn (better|faster)|stop forgetting)\b/;

// In order: the first that fits wins. A `true` at the end means the words are enough, without "I" or "my". Learners ask
// about flying with "I" too ("How strong a crosswind can I land in?"), so each one needs more than a single word.
const METRICS = [
  ["exam", /\b(ready|prepared|will i|would i|could i|can i|chances?|odds|probability|predict\w*)\b.*\b(faa|exam|checkride|check ride|knowledge test|written|real test|solo|licen[sc]e|certificate)\b/],
  ["time", /\bhow (long|much time|many (minutes|hours))\b(?!.*\b(should|do i need)\b).*\b(stud(y|ied|ying)|spen[dt]|practi[cs](e|ed|ing)|learning)\b/],
  ["streak", /\bstreak\b/, true],
  ["xp", /\bxp\b|\bhow many points\b/],
  ["goal", /\b(daily goal|my goal|today's goal)\b/, true],
  ["achievements", /\b(achievements?|badges?)\b/, true],
  ["ready", /\b(ready|prepared)\b.*\b(next lesson|new lesson|lesson|move on)\b|\bshould i move on\b/],
  ["next", /\bnext lesson\b|\b(study|learn|start) next$/, true],
  ["trend", /\b(am i|have i|did i|i'm|i've) (been )?(improv\w*|getting (better|worse))\b|\bmy (trend|improvement)\b/],
  ["review", /\breview list\b|\b(mistakes|missed questions)\b.*\b(review|left|clear)\b/, true],
  ["weakest", /\b(weak|weaker|weakest|worst) (topics?|subjects?|areas?|courses?|lessons?|points?|spots?|at|in)\b|\bmy (weakest|worst)\b|\bstruggl\w*\b|\bbad at\b|\btrouble with\b|\b(topics?|what) needs? (the most |more )?(work|practice)\b|\bshould i (practice|work on|focus on)\b/],
  ["strongest", /\b(strong|strongest|best) (topics?|subjects?|areas?|courses?|lessons?|points?|at)\b|\bmy (strongest|best)$|\bi good at\b/],
  ["lessons", /\b(how many|which|what)\b.*\blessons?\b.*\b(finish\w*|complet\w*|done|did|have)\b/],
  ["wrong", /\bhow many\b.*\b(questions?|answers?|did i|have i)\b.*\b(wrong|incorrect|miss|missed)\b/],
  ["correct", /\bhow many\b.*\b(questions?|answers?|did i get|have i got|have i gotten)\b.*\b(right|correct|correctly)\b/],
  ["answered", /\bhow many questions\b/],
  ["accuracy", /\b(accuracy|percent|percentage|my score|did i score|my results?)\b|\bhow (did|am|have) i (do|doing|done|been doing)\b/],
  ["overview", /\bmy (progress|stats|statistics|numbers|data|summary)\b/],
];

const WINDOWS = [
  ["last-week", /\blast week\b/],
  ["week", /\b(this|past|the) week\b|\b(last|past) (7|seven) days\b/],
  ["month", /\b(this|last|past) month\b|\b(last|past) (30|thirty) days\b/],
  ["yesterday", /\byesterday\b/],
  ["today", /\btoday\b/],
];

const SUBJECT_ALIASES = { performance: ["weight and balance"], weather: ["wx"], navigation: ["nav"], "flight-fundamentals": ["fundamentals"] };

/** The course, lesson or topic a message names. The longest name wins, so "density altitude" beats "altitude". */
function findScope(text, catalog) {
  const names = [];
  for (const subject of catalog.subjects) {
    for (const name of [subject.title, subject.shortTitle, ...(SUBJECT_ALIASES[subject.id] ?? [])]) names.push([name, { subjectId: subject.id }]);
    for (const lesson of subject.lessons) {
      names.push([lesson.title, { lessonId: lesson.id }]);
      for (const concept of lesson.concepts) names.push([concept.label, { conceptId: concept.id }]);
    }
  }
  const spoken = ` ${text} `;
  const found = names.filter(([name]) => spoken.includes(` ${tidy(name)} `)).sort(([a], [b]) => b.length - a.length);
  return found[0]?.[1] ?? {};
}

const inRange = (value, { min, max }) => (value == null ? null : Math.min(max, Math.max(min, value)));
const numberBefore = (text, words) => {
  const match = text.match(new RegExp(`\\b(\\d{1,4}) ?(${words})\\b`));
  return match ? Number(match[1]) : null;
};

function progressRequest(text, catalog) {
  const personal = ABOUT_ME.test(text);
  const found = METRICS.find(([, words, alone]) => (personal || alone) && words.test(text));
  if (!found) return null;
  const scope = findScope(text, catalog);
  const window = WINDOWS.find(([, words]) => words.test(text))?.[0] ?? "all";
  let [metric] = found;
  if (metric === "accuracy" && window === "all" && Object.keys(scope).length === 0 && /\bhow am i\b/.test(text)) metric = "overview";
  return { metric, window, ...scope };
}

/** @returns {{ kind: string, request?: object, questions?: number | null, minutes?: number | null, subjectId?: string }} */
export function routeMessage(message, catalog) {
  const text = tidy(message).replace(/[.]+(?= |$)/g, "");
  if (!/[a-z0-9]/.test(text)) return { kind: "empty" };
  if (CRISIS.test(text)) return { kind: "crisis" };
  if (EMERGENCY.test(text)) return { kind: "real-flight" };
  if (HELLO.test(text)) return { kind: "hello" };
  if (ABOUT_FLARE.test(text)) return { kind: "about" };
  if (PLAN.test(text) && !NOT_A_STUDY_PLAN.test(text)) {
    const hours = numberBefore(text, "hours?|hrs?");
    const minutes = hours ? hours * 60 : numberBefore(text, "minutes?|mins?");
    return { kind: "plan", questions: inRange(numberBefore(text, "questions?"), LIMITS.questions), minutes: inRange(minutes, LIMITS.minutes), subjectId: findScope(text, catalog).subjectId };
  }
  const request = progressRequest(text, catalog);
  if (request) return { kind: "progress", request };
  if (NOW.test(text) && FLYING.test(text)) return { kind: "real-flight" };
  if (SIMPLER.test(text)) return { kind: "simpler" };
  if (STUDY.test(text) && !/\bpilots?\b/.test(text)) return { kind: "study" };
  return { kind: "lessons" };
}
