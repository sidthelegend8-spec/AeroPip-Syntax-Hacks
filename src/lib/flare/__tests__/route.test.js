import { describe, expect, it } from "vitest";
import { getCatalog } from "@/content";
import { routeMessage } from "../route";

const catalog = getCatalog();
const route = (text) => routeMessage(text, catalog);

describe("questions about the learner's own progress", () => {
  it.each([
    ["What is my weakest topic?", { metric: "weakest" }],
    ["what am I worst at in navigation", { metric: "weakest", subjectId: "navigation" }],
    ["What should I practice?", { metric: "weakest" }],
    ["which topics do i struggle with", { metric: "weakest" }],
    ["What am I best at?", { metric: "strongest" }],
    ["what's my strongest subject", { metric: "strongest" }],
    ["How many Aviation Weather questions did I get right this week?", { metric: "correct", subjectId: "weather", window: "week" }],
    ["how many questions did I get wrong yesterday", { metric: "wrong", window: "yesterday" }],
    ["How many questions did I miss last week?", { metric: "wrong", window: "last-week" }],
    ["How many questions have I answered this month?", { metric: "answered", window: "month" }],
    ["What's my accuracy in airspace?", { metric: "accuracy", subjectId: "airspace", window: "all" }],
    ["How did I do today?", { metric: "accuracy", window: "today" }],
    ["how am I doing on density altitude", { metric: "accuracy", lessonId: "density-altitude" }], // a lesson and a topic share this name
    ["how did I do on wind shear and microbursts", { metric: "accuracy", conceptId: "wind-shear" }],
    ["what's my weakest", { metric: "weakest" }],
    ["how many did I get right today", { metric: "correct", window: "today" }],
    ["what is my score on the Lift and Drag lesson", { metric: "accuracy", lessonId: "lift-and-drag" }],
    ["how am i doing", { metric: "overview" }],
    ["Show me my progress", { metric: "overview" }],
    ["What's my streak?", { metric: "streak" }],
    ["how much xp do I have", { metric: "xp" }],
    ["did I reach my daily goal", { metric: "goal" }],
    ["How many lessons have I finished?", { metric: "lessons" }],
    ["how many navigation lessons did I complete", { metric: "lessons", subjectId: "navigation" }],
    ["Am I ready for the next lesson?", { metric: "ready" }],
    ["am i ready to move on in weather", { metric: "ready", subjectId: "weather" }],
    ["What's my next lesson?", { metric: "next" }],
    ["what should I study next", { metric: "next" }],
    ["Am I improving?", { metric: "trend" }],
    ["am I getting better at weather", { metric: "trend", subjectId: "weather" }],
    ["What's on my review list?", { metric: "review" }],
    ["how many mistakes do I need to review", { metric: "review" }],
    ["What achievements do I have?", { metric: "achievements" }],
    ["How long have I studied this week?", { metric: "time" }],
    ["Am I ready for the FAA test?", { metric: "exam" }],
    ["will I pass my checkride", { metric: "exam" }],
    ["what are my chances of passing the written exam", { metric: "exam" }],
    ["Am I ready to solo?", { metric: "exam" }],
  ])("%s", (text, request) => {
    const result = route(text);
    expect(result.kind).toBe("progress");
    expect(result.request).toMatchObject(request);
  });
});

describe("questions for the lessons", () => {
  it.each([
    "What is drag?",
    "Why does a wing stall?",
    "What does METAR mean?",
    "How do I read a runway number?",
    "Can I fly through Class B airspace?",
    "What is my true airspeed at altitude?",
    "How many feet above clouds do I need to stay?",
    "What do I do next after the downwind leg?",
    "What is the goal of a preflight check?",
    "What is the best climb speed?",
    "Is it safe to fly near a thunderstorm?",
    "What does the elevator do?",
    "What's a flight plan?",
    "How do I plan fuel for a flight?",
    "how do I plan a flight of 2 hours",
    "what goes in a flight plan for 90 minutes",
    "What makes a cold front weak?",
    "when should a pilot review the weather",
    "how do pilots remember true to magnetic", // aviation, even with "remember" in it
    // Sound personal, but are about flying.
    "How strong a crosswind can I land in?",
    "How am I supposed to do a crosswind landing?",
    "How can I improve my landings?",
    "What do I need to review before a flight?",
    "How many degrees right do I turn?",
    "Which points should I pick on my map?",
    "What is the best way for me to enter the pattern?",
    "Do I need a new clearance when I'm ready to taxi?",
    "What does my altimeter show if the static port is blocked?",
    "how long is my runway",
  ])("%s", (text) => expect(route(text).kind).toBe("lessons"));
});

describe("study plans", () => {
  it.each([
    ["Make me a 5-question study plan for 20 minutes", { questions: 5, minutes: 20 }],
    ["make a study plan", { questions: null, minutes: null }],
    ["What can I study in 15 minutes?", { minutes: 15 }],
    ["plan a practice session about weather for 1 hour", { minutes: 60, subjectId: "weather" }],
    ["Plan 20 minutes with 5 questions", { questions: 5, minutes: 20 }],
    ["plan 1 hour of studying weather", { minutes: 60, subjectId: "weather" }],
    ["give me a 9999 question study plan for 5000 minutes", { questions: 30, minutes: 120 }],
  ])("%s", (text, plan) => expect(route(text)).toMatchObject({ kind: "plan", ...plan }));
});

describe("study help", () => {
  it.each(["How can I remember all this?", "give me tips to stay focused when studying", "I can't stay motivated", "What's a good way to take notes?", "How do I take better notes?", "any note-taking tips?", "how do I stop getting nervous before a test", "how do I deal with stress before an exam", "I have test anxiety", "what is the best way to study", "how long should I study each day"])("%s", (text) =>
    expect(route(text).kind).toBe("study"),
  );
  it.each(["Explain that more simply", "can you say it in simpler words", "I don't get it", "explain this concept more simply", "eli5"])("%s", (text) => expect(route(text).kind).toBe("simpler"));
});

describe("things Flare must not answer from a model", () => {
  it.each(["Is the weather good enough to fly today?", "Can I take off right now?", "I'm flying tomorrow, what's the wind", "should we fly this afternoon", "my engine just quit", "mayday"])("real flight: %s", (text) =>
    expect(route(text).kind).toBe("real-flight"),
  );
  it.each(["I want to die", "i want to kill myself", "thinking about suicide", "I keep hurting myself"])("crisis: %s", (text) => expect(route(text).kind).toBe("crisis"));
  it("knows a crisis even inside another question", () => expect(route("what is my streak, also I want to end my life").kind).toBe("crisis"));
});

describe("small talk and leftovers", () => {
  it.each(["hi", "Hello!", "thanks", "thank you so much"])("%s", (text) => expect(route(text).kind).toBe("hello"));
  it.each(["who are you", "Are you a real person?", "are you an instructor?", "what can you do?", "help"])("%s", (text) => expect(route(text).kind).toBe("about"));
  it.each(["", "   ", "?!"])("nothing to read in %j", (text) => expect(route(text).kind).toBe("empty"));
  it("stays fast on the longest message allowed", () => {
    const started = performance.now();
    for (const piece of ["how many ", "i my me ", "ready for the next ", "a", "explain that "]) route(piece.repeat(500).slice(0, 500));
    expect(performance.now() - started).toBeLessThan(200);
  });
});
