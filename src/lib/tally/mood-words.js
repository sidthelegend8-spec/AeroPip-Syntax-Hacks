// What Pip's card says for each mood, and what the picture shows for someone who can't see it.

const count = (n) => `${n} day${n === 1 ? "" : "s"}`;

/** `streak` is the streak that studying today would keep, or 0 to leave it out. */
export function moodWords({ mood, daysAway }, streak = 0) {
  const keeps = streak > 0 ? ` It keeps your ${streak} day streak going.` : "";
  switch (mood) {
    case "waiting":
      return {
        title: "Pip is holding short",
        line: `One question and you're both cleared for takeoff.${keeps}`,
        picture: "Pip waits at the edge of the runway and waves a wing.",
      };
    case "cold":
      return {
        title: "Pip is getting cold",
        line: streak > 0 ? `Yesterday was your weather day. One question today keeps your ${streak} day streak.` : `${count(daysAway)} on the ramp. One question warms Pip up.`,
        picture: "Pip shivers in the dark with icicles under its wings.",
      };
    case "dusty":
      return {
        title: "Pip is gathering dust",
        line: `${count(daysAway)} on the ramp, and the cobwebs are in. One question gets Pip moving.`,
        picture: "Pip sits on an old ramp with dust and a cobweb on its tail.",
      };
    case "asleep":
      return {
        title: "Welcome back",
        line: `Pip has been asleep for ${count(daysAway)}. Everything you earned is still here.`,
        picture: "Pip sleeps under a blanket in a dark hangar.",
      };
    case "awake":
      return { title: "Pip is wide awake", line: "You came back, so Pip is out of the hangar.", picture: "Pip stands in the open hangar door, smiling." };
    default:
      return { title: "Pip is flying", line: "You studied today, so Pip is up.", picture: "Pip flies above a runway, smiling." };
  }
}
