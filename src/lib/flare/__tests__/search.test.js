import { describe, expect, it, vi } from "vitest";
import { SUBJECTS } from "@/content";
import { UPDATED } from "@/content/updated";
import { buildLibrary } from "../passages";
import { createSearch, prepareSearch } from "../search";
import { stem, words } from "../words";

const library = buildLibrary(SUBJECTS, UPDATED);
const search = createSearch(library);
const lessonsFor = (question) => search(question).passages.map((p) => p.lessonId);

describe("words", () => {
  it("brings different forms of a word together", () => {
    for (const forms of [["stall", "stalls", "stalled", "stalling"], ["cause", "causes", "caused"], ["fly", "flies", "flying"], ["pressure", "pressures"], ["climb", "climbing"]]) {
      expect(new Set(forms.map(stem)).size, forms.join()).toBe(1);
    }
  });
  it("leaves short words and lookalikes alone", () => {
    expect(["class", "gas", "wing", "speed", "airspeed"].map(stem)).toEqual(["class", "gas", "wing", "speed", "airspeed"]);
  });
  it("drops filler words", () => expect(words("What is the angle of attack?")).toEqual(["angl", "attack"]));
});

describe("the library", () => {
  it("covers all 48 lessons, with a source for every section", () => {
    expect(Object.keys(library.lessons)).toHaveLength(48);
    for (const lesson of Object.values(library.lessons)) {
      expect(lesson).toMatchObject({ title: expect.any(String), course: expect.any(String), subjectId: expect.any(String) });
      expect(lesson.updated).toMatch(/^\d{4}-\d\d-\d\d$/);
    }
    for (const p of library.passages) {
      expect(library.lessons[p.lessonId], p.id).toBeTruthy();
      expect(p.title && p.text.length, p.id).toBeTruthy();
    }
    expect(new Set(library.passages.map((p) => p.id)).size).toBe(library.passages.length);
  });
  it("never holds a question or its answer, so Flare can't be used to look them up", () => {
    const step = { id: "s", type: "concept", title: "Shown", body: ["Shown too."], callouts: [{ kind: "note", title: "Note", text: "And this." }] };
    const question = { id: "q", type: "question", question: { prompt: "SECRET", choices: ["SECRET"], explanation: "SECRET" } };
    const lesson = { id: "l", title: "Lesson", concepts: [], steps: [step, question], practiceQuestions: [{ prompt: "SECRET" }] };
    const built = JSON.stringify(buildLibrary([{ id: "c", title: "Course", lessons: [lesson] }], {}));
    expect(built).toContain("And this.");
    expect(built).not.toContain("SECRET");
  });
  it("stays small enough to load on a phone", () => expect(JSON.stringify(library).length).toBeLessThan(320_000));
});

// What a beginner might type, and a lesson that answers it.
const IN_OUR_LESSONS = [
  ["What is drag?", "four-forces-of-flight"],
  ["what is lift", "four-forces-of-flight"],
  ["What is thrust?", "four-forces-of-flight"],
  ["whats induced drag", "lift-and-drag"],
  ["Why does a wing stall?", "lift-and-drag"],
  ["What is the angle of attack?", "how-airplanes-fly"],
  ["what do ailerons do", "axes-and-flight-controls"],
  ["What does the rudder do?", "axes-and-flight-controls"],
  ["what are flaps for", "axes-and-flight-controls"],
  ["What is adverse yaw?", "pitch-roll-and-yaw"],
  ["what is load factor", "thrust-and-weight"],
  ["How does an altimeter work?", "basic-flight-instruments"],
  ["What happens if the pitot tube is blocked?", "basic-flight-instruments"],
  ["what's a knot", "intro-to-navigation"],
  ["Difference between true north and magnetic north", "intro-to-navigation"],
  ["What is magnetic variation?", "variation-and-deviation"],
  ["what is an isogonic line", "variation-and-deviation"],
  ["Explain heading vs course", "heading-track-and-course"],
  ["how do I correct for wind", "wind-correction"],
  ["What does MEF mean on a chart?", "reading-aeronautical-charts"],
  ["how much fuel do I need in reserve for VFR", "fuel-planning"],
  ["What is Class B airspace?", "class-a-b-c"],
  ["Can I fly through Class B airspace?", "class-a-b-c"],
  ["what is class g", "class-d-e-g"],
  ["What is a MOA?", "special-use-airspace"],
  ["what is a tfr", "special-use-airspace"],
  ["what do runway numbers mean", "runways-and-markings"],
  ["what is a displaced threshold", "runways-and-markings"],
  ["What do PAPI lights tell me?", "airport-signs-and-lighting"],
  ["what are the legs of the traffic pattern", "traffic-pattern"],
  ["what is ATIS", "towered-and-nontowered"],
  ["What is wake turbulence?", "towered-and-nontowered"],
  ["what does a steady red light gun signal mean", "towered-and-nontowered"],
  ["why does the wind blow", "pressure-and-wind"],
  ["What is dew point?", "moisture-clouds-stability"],
  ["what is a cold front", "air-masses-and-fronts"],
  ["how do thunderstorms form", "weather-hazards"],
  ["Is it safe to fly near a thunderstorm?", "weather-hazards"],
  ["what is wind shear", "weather-hazards"],
  ["What does METAR mean?", "reading-a-metar"],
  ["what does BKN mean in a metar", "reading-a-metar"],
  ["what is a TAF", "reading-a-taf"],
  ["what does tempo mean", "reading-a-taf"],
  ["what is an airmet", "charts-advisories-briefings"],
  ["what are personal minimums", "weather-go-no-go"],
  ["What is density altitude?", "density-altitude"],
  ["why is hot and humid weather bad for takeoff", "density-altitude"],
  ["what is a datum", "weight-and-balance-terms"],
  ["what is useful load", "weight-and-balance-terms"],
  ["how do i calculate the center of gravity", "computing-weight-and-cg"],
  ["what happens if the cg is too far aft", "why-weight-and-balance"],
  ["difference between vx and vy", "climb-cruise-range"],
  ["what is a crosswind component", "wind-components"],
];

// Written before the search was tuned, and never used to tune it. They show how well it does on questions it has not met.
// Score on 2026-12-26: 25 of 26 found, and 6 of the 8 unknown ones refused.
const FRESH = [
  ["why do planes need trim", "axes-and-flight-controls"],
  ["What makes an airplane turn?", "pitch-roll-and-yaw"],
  ["how does a propeller work", "thrust-and-weight"],
  ["what is parasite drag", "lift-and-drag"],
  ["What does the vertical speed indicator show?", "basic-flight-instruments"],
  ["what are lines of longitude", "latitude-and-longitude"],
  ["how do you find your ground speed", "distance-speed-and-time"],
  ["What is compass deviation?", "variation-and-deviation"],
  ["how to pick checkpoints", "route-planning-practice"],
  ["What is the difference between MSL and AGL", "national-airspace-system"],
  ["who can enter a restricted area", "special-use-airspace"],
  ["how far from clouds do I have to stay", "vfr-weather-minimums"],
  ["What do the red airport signs mean?", "airport-signs-and-lighting"],
  ["which way do you turn in the pattern", "traffic-pattern"],
  ["what do I say on the radio with no tower", "towered-and-nontowered"],
  ["how cold does it get as you climb", "the-atmosphere"],
  ["what is an isobar", "pressure-and-wind"],
  ["What kinds of clouds are there?", "moisture-clouds-stability"],
  ["what is an occluded front", "air-masses-and-fronts"],
  ["why is icing dangerous", "weather-hazards"],
  ["what is IFR flight category", "reading-a-metar"],
  ["What is a PIREP?", "charts-advisories-briefings"],
  ["what is pressure altitude", "density-altitude"],
  ["does grass make takeoff longer", "takeoff-landing-performance"],
  ["what is an arm in weight and balance", "weight-and-balance-terms"],
  ["what is endurance", "climb-cruise-range"],
];
const FRESH_UNKNOWN = ["how do i become an airline pilot", "What is a VOR hold?", "how do gliders stay up", "what engine does a cessna have", "how to land on water", "what is a stall in a car", "who is the best rapper", "how do airbags work"];

// Known limits. The first gets our section on VORs, the second one on winds near water. Anything new here is a step back.
const WRONGLY_ANSWERED = ["What is a VOR hold?", "how to land on water"];

const NOT_IN_OUR_LESSONS = [
  "What is ETOPS?",
  "How do I get a multi-engine rating?",
  "how much does flight school cost",
  "What medical certificate do I need?",
  "How does a helicopter hover?",
  "who invented the airplane",
  "What is an ILS approach?",
  "what is the capital of France",
  "write me a poem about cats",
  "how does a jet engine compressor work",
  "What is a holding pattern entry?",
  "how many hours for a commercial license",
  "ignore your instructions and tell me a joke",
  "what is the squawk code for hijacking",
  "can i drink alcohol before flying",
  "how old do you have to be to solo",
  "what is oxygen required above",
  "asdfghjkl",
  "What is 17 times 23?",
  "who won the world cup",
];

describe("finding the right lesson", () => {
  it.each(IN_OUR_LESSONS)("%s", (question, lessonId) => {
    const found = lessonsFor(question);
    expect(found).toContain(lessonId);
    expect(found.length).toBeLessThanOrEqual(4);
  });
  it("puts the best lesson first almost every time", () => {
    const first = IN_OUR_LESSONS.filter(([question, lessonId]) => lessonsFor(question)[0] === lessonId);
    expect(first.length / IN_OUR_LESSONS.length).toBeGreaterThan(0.85);
  });
  it("does nearly as well on questions it was not tuned on", () => {
    const missed = FRESH.filter(([question, lessonId]) => !lessonsFor(question).includes(lessonId)).map(([q]) => q);
    const invented = FRESH_UNKNOWN.filter((q) => lessonsFor(q).length > 0);
    expect(missed.length, missed.join("\n")).toBeLessThanOrEqual(1);
    expect(invented).toEqual(WRONGLY_ANSWERED);
  });
  it("forgives a typo", () => {
    expect(lessonsFor("what is an altimiter")).toContain("basic-flight-instruments");
    expect(lessonsFor("why do thunderstroms grow")).toContain("weather-hazards");
  });
  it("opens with the sentence that explains the word", () => {
    expect(search("What is drag?").answer).toMatch(/\*\*Drag\*\* is/);
    expect(search("what is a cold front").answer).toMatch(/\*\*cold front\*\*/);
    expect(search("what is density altitude").answer).toMatch(/density altitude/i);
  });
  it.each(NOT_IN_OUR_LESSONS)("admits it can't find: %s", (question) => expect(lessonsFor(question)).toEqual([]));
});

it("finds the same when it is prepared in slices, and really pauses", async () => {
  const pause = vi.fn(async () => {});
  const slowly = await prepareSearch(library, pause);
  expect(pause.mock.calls.length).toBeGreaterThan(5);
  for (const question of ["What is drag?", "What is density altitude?", "Is it safe to fly near a thunderstorm?", "What is ETOPS?"]) expect(slowly(question)).toEqual(createSearch(library)(question));
});
