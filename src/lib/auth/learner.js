// Identity seam. Lesson, practice and progress code only ever sees a Learner, never an auth provider.
// A learner is either the device's guest or a signed-in account (today: Google through Supabase Auth).

/**
 * @typedef {{ id: string, kind: "guest" | "account", displayName: string, persistence: "local" | "memory" | "cloud" }} Learner
 */

/** @returns {Learner} */
export function learnerFromProfile(profile, persistence, isAccount = false) {
  return {
    id: profile.learnerId,
    kind: isAccount ? "account" : "guest",
    displayName: profile.displayName,
    persistence,
  };
}

export function greetingName(learner) {
  return learner?.displayName?.trim() || null;
}
