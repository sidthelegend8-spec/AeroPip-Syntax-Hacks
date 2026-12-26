import { CALL_HOURS } from "@/lib/calls/hours";

/** What to say when a try didn't turn calls on. */
export const PROBLEMS = {
  closed: "Your browser asked, but got no answer. Try again and choose Allow.",
  failed: "That didn't work. Check your connection and try again.",
};

export const howToAllow = (homeScreen) =>
  homeScreen
    ? "Open your phone's settings, find PilotPip under Notifications and allow them. Then come back here."
    : "Open this site's settings from the icon beside the web address and allow notifications. Then come back here.";

export const hourLabel = (hour) => CALL_HOURS.find((h) => h.hour === hour)?.label;
