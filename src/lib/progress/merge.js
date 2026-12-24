import { newProfile } from "./events";

// Carrying a guest's progress into a Google account on the same device.

export function hasProgress(snapshot) {
  return snapshot.events.length > 0 || Boolean(snapshot.profile?.onboarded);
}

/** The settings someone has changed from what every new learner starts with, plus the profile's own ID and date. */
function chosen(profile) {
  const defaults = newProfile({ timeZone: profile.timeZone });
  return Object.fromEntries(Object.entries(profile).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(defaults[key])));
}

/**
 * Combine the guest's progress with the account's. An account with no progress yet takes the guest's settings
 * (goal, name, reminders) where it has none of its own; one with progress keeps all of its own. Events are unioned
 * by id and kept in time order; the account's in-progress lesson drafts win over the guest's.
 */
export function mergeGuestIntoAccount(account, guest) {
  const accountIsNew = account.events.length === 0 && !account.profile.onboarded;
  const profile = accountIsNew
    ? { ...guest.profile, ...chosen(account.profile) }
    : account.profile;
  const known = new Set(account.events.map((e) => e.id));
  const events = [...account.events, ...guest.events.filter((e) => !known.has(e.id))].sort((a, b) =>
    a.at < b.at ? -1 : a.at > b.at ? 1 : 0,
  );
  return { profile, events, drafts: { ...guest.drafts, ...account.drafts } };
}
