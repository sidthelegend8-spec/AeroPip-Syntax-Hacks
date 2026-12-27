// Decides who answers a message: the logbook, our lessons, or a fixed sentence. Plain rules, so the same message always
// goes the same way.

export const MESSAGE_LIMIT = 500; // characters

const MINUTES = { min: 5, max: 120 };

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
const MAYDAY = /\b(mayday|pan pan)\b/;
const EMERGENCY = /\b(my|our|the) engine (just |has |is )?(quit|quitting|failed|failing|stopped|died|on fire)\b/;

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
const PROGRESS = [
  ["exam", /\b(ready|prepared|will i|would i|could i|can i|chances?|odds|probability|predict\w*)\b.*\b(faa|exam|checkride|check ride|knowledge test|written|real test|solo|licen[sc]e|certificate)\b/],
  ["next", /\bnext (lesson|mission|step)\b|\b(study|learn|start|do|practice|fly) next$|\bshould i (practice|work on|focus on|study|do|learn)\b|\bwhat now$/, true],
  ["work", /\b(weak|weaker|weakest|worst) (topics?|subjects?|areas?|skills?|lessons?|points?|spots?|at|in)\b|\bmy (weakest|worst)\b|\bstruggl\w*\b|\bbad at\b|\btrouble with\b|\b(what|where|which) did i (do|get|say|go) wrong\b|\b(my|i made) (mistakes?|errors?)\b|\bmistakes? (did|have) i\b|\b(what|which)\b.*\bdid i (miss|forget)\b|\bdid i (miss|forget)\b/],
  ["strong", /\b(strong|strongest|best) (topics?|subjects?|areas?|skills?|lessons?|points?|at)\b|\bmy (strongest|best)$|\bi good at\b|\bdid i (do|get) (well|right)\b/],
  ["radio", /\bmy (radio( calls?)?|calls|missions?)\b|\bhow many (calls|missions)\b|\b(radio|calls?)\b.*\b(did|have|am) i\b/],
  ["overview", /\b(accuracy|percent|percentage|my score|did i score|my results?)\b|\bhow (did|am|have) i (do|doing|done|been doing)\b|\bmy (progress|stats|statistics|numbers|data|summary|logbook)\b|\bhow many (questions|lessons)\b/],
];

function minutesIn(text) {
  const [, amount, unit] = text.match(/\b(\d{1,4}) ?(hours?|hrs?|minutes?|mins?)\b/) ?? [];
  if (!amount) return null;
  return Math.min(MINUTES.max, Math.max(MINUTES.min, Number(amount) * (unit.startsWith("h") ? 60 : 1)));
}

/** @returns {{ kind: "empty" | "crisis" | "real-flight" | "hello" | "about" | "plan" | "progress" | "simpler" | "study" | "lessons", what?: string, minutes?: number | null }} */
export function routeMessage(message) {
  const text = tidy(message).replace(/[.]+(?= |$)/g, "");
  if (!/[a-z0-9]/.test(text)) return { kind: "empty" };
  if (CRISIS.test(text)) return { kind: "crisis" };
  if (EMERGENCY.test(text) || (MAYDAY.test(text) && !/^(what|when|why|how|who)\b/.test(text))) return { kind: "real-flight" };
  if (HELLO.test(text)) return { kind: "hello" };
  if (ABOUT_FLARE.test(text)) return { kind: "about" };
  if (PLAN.test(text) && !NOT_A_STUDY_PLAN.test(text)) return { kind: "plan", minutes: minutesIn(text) };
  const asked = PROGRESS.find(([, words, alone]) => (alone || ABOUT_ME.test(text)) && words.test(text));
  if (asked) return { kind: "progress", what: asked[0] };
  if (NOW.test(text) && FLYING.test(text)) return { kind: "real-flight" };
  if (SIMPLER.test(text)) return { kind: "simpler" };
  if (STUDY.test(text) && !/\bpilots?\b/.test(text)) return { kind: "study" };
  return { kind: "lessons" };
}
