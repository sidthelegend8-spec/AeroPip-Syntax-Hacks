import { eventSchema, profileSchema } from "../events";

// Row <-> domain mapping for the Supabase adapter (see supabase/migrations/0001_contrail_progress.sql).

const EVENT_COLUMNS = new Set(["id", "type", "at", "day", "xp"]);

export function eventToRow(event) {
  const payload = Object.fromEntries(Object.entries(event).filter(([k]) => !EVENT_COLUMNS.has(k)));
  return { id: event.id, type: event.type, occurred_at: event.at, day: event.day, xp: event.xp ?? 0, payload };
}

export function rowToEvent(row) {
  const event = { ...row.payload, id: row.id, type: row.type, at: new Date(row.occurred_at).toISOString(), day: row.day };
  if (row.type !== "answer.recorded") event.xp = row.xp;
  const parsed = eventSchema.safeParse(event);
  return parsed.success ? parsed.data : null;
}

export function profileToRow(profile, userId) {
  return {
    user_id: userId,
    display_name: profile.displayName,
    daily_goal: profile.dailyGoal,
    time_zone: profile.timeZone,
    reminders: profile.reminders,
    onboarded: profile.onboarded,
    updated_at: new Date().toISOString(),
  };
}

export function rowToProfile(row) {
  return profileSchema.parse({
    version: 1,
    learnerId: row.user_id,
    displayName: row.display_name,
    dailyGoal: row.daily_goal,
    timeZone: row.time_zone,
    reminders: row.reminders,
    onboarded: row.onboarded,
    createdAt: new Date(row.created_at).toISOString(),
  });
}
