// Carrying a guest's progress into a Google account on the same device.

export function hasProgress(snapshot) {
  return snapshot.events.length > 0 || Boolean(snapshot.profile?.onboarded);
}

/**
 * Combine the guest's progress with the account's. A brand-new account takes the guest's settings
 * (goal, name, reminders); an account that already has progress keeps its own. Events are unioned
 * by id and kept in time order; the account's in-progress lesson drafts win over the guest's.
 */
export function mergeGuestIntoAccount(account, guest) {
  const accountIsNew = account.events.length === 0 && !account.profile.onboarded;
  const profile = accountIsNew
    ? { ...guest.profile, learnerId: account.profile.learnerId, createdAt: account.profile.createdAt }
    : account.profile;
  const known = new Set(account.events.map((e) => e.id));
  const events = [...account.events, ...guest.events.filter((e) => !known.has(e.id))].sort((a, b) =>
    a.at < b.at ? -1 : a.at > b.at ? 1 : 0,
  );
  return { profile, events, drafts: { ...guest.drafts, ...account.drafts } };
}
