// Identity seam. Lesson, practice and progress code only ever sees a Learner, never an auth provider.
// Today every learner is a guest. A future provider (for example Supabase email sign-in) maps its
// user to the same shape and links the guest's existing progress.

/**
 * @typedef {{ id: string, kind: "guest" | "account", displayName: string, persistence: "local" | "memory" | "cloud" }} Learner
 */

/** @returns {Learner} */
export function learnerFromProfile(profile, persistence) {
  return {
    id: profile.learnerId,
    kind: "guest",
    displayName: profile.displayName,
    persistence,
  };
}

export function greetingName(learner) {
  return learner?.displayName?.trim() || null;
}
