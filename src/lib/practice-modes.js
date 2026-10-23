// Practice modes as shown in the practice center and session screens.

export const PRACTICE_MODE_INFO = {
  mixed: { title: "Mixed practice", short: "Mixed", description: "10 questions drawn from both subjects." },
  timed: { title: "Timed practice", short: "Timed", description: "15 questions in 15 minutes, with answers revealed at the end like a test." },
  subject: { title: "Subject practice", short: "Subject", description: "10 questions spread across one subject's lessons." },
  lesson: { title: "Lesson practice", short: "Lesson", description: "Questions from a single lesson." },
  review: { title: "Review mistakes", short: "Review", description: "The questions you missed, until you get them right in a later session." },
  weak: { title: "Weak areas", short: "Weak areas", description: "Questions on the concepts where your recent answers are weakest." },
};

export function sessionHref(mode, params = {}) {
  const q = new URLSearchParams({ mode, ...params });
  return `/practice/session?${q.toString()}`;
}

export const PRACTICE_DISCLAIMER =
  "These are original practice questions written for Contrail. They are not FAA test questions, and a practice score does not predict or guarantee a result on an FAA knowledge test.";
