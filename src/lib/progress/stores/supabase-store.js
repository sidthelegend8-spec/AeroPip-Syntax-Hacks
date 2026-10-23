import { draftSchema, eventSchema, profileSchema } from "../events";
import { StoreError } from "./store-error";
import { eventToRow, profileToRow, rowToEvent, rowToProfile } from "./supabase-mappers";

// Cloud persistence through Supabase. Enabled only when NEXT_PUBLIC_SUPABASE_URL and
// NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are set. Guests use Supabase anonymous sign-in, which must be
// enabled in the Supabase dashboard (Authentication > Sign In / Providers > Allow anonymous sign-ins).

const PAGE = 1000;

export async function createSupabaseStore({ url, publishableKey, timeZone }) {
  const { createClient } = await import("@supabase/supabase-js");
  const client = createClient(url, publishableKey, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: "contrail.auth" },
  });

  const fail = (code, error) => {
    throw new StoreError(code, error?.message || "Could not reach the progress service.");
  };

  async function userId() {
    const { data } = await client.auth.getSession();
    if (data.session?.user) return data.session.user.id;
    const { data: signedIn, error } = await client.auth.signInAnonymously();
    if (error) fail("auth", error);
    return signedIn.user.id;
  }

  async function fetchEvents(uid) {
    const rows = [];
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await client
        .from("progress_events")
        .select("id, type, occurred_at, day, xp, payload")
        .eq("user_id", uid)
        .order("occurred_at", { ascending: true })
        .range(from, from + PAGE - 1);
      if (error) fail("read-failed", error);
      rows.push(...data);
      if (data.length < PAGE) break;
    }
    return rows.map(rowToEvent).filter(Boolean);
  }

  async function ensureProfile(uid) {
    const { data, error } = await client.from("profiles").select("*").eq("user_id", uid).maybeSingle();
    if (error) fail("read-failed", error);
    if (data) return rowToProfile(data);
    const { data: created, error: insertError } = await client
      .from("profiles")
      .insert({ user_id: uid, time_zone: timeZone })
      .select("*")
      .single();
    if (insertError) fail("write-failed", insertError);
    return rowToProfile(created);
  }

  async function load() {
    const uid = await userId();
    const [profile, events, draftsRes] = await Promise.all([
      ensureProfile(uid),
      fetchEvents(uid),
      client.from("lesson_drafts").select("lesson_id, draft").eq("user_id", uid),
    ]);
    if (draftsRes.error) fail("read-failed", draftsRes.error);
    const drafts = {};
    for (const row of draftsRes.data) {
      const parsed = draftSchema.safeParse(row.draft);
      if (parsed.success) drafts[row.lesson_id] = parsed.data;
    }
    return { profile, events, drafts };
  }

  return {
    mode: "cloud",
    load,
    async appendEvents(events) {
      const rows = events.map((e) => eventToRow(eventSchema.parse(e)));
      const { error } = await client.from("progress_events").insert(rows);
      if (error) fail("write-failed", error);
    },
    async saveProfile(profile) {
      const uid = await userId();
      const { error } = await client.from("profiles").upsert(profileToRow(profileSchema.parse(profile), uid));
      if (error) fail("write-failed", error);
    },
    async saveDraft(lessonId, draft) {
      const uid = await userId();
      const query = draft
        ? client.from("lesson_drafts").upsert({ user_id: uid, lesson_id: lessonId, draft: draftSchema.parse(draft), updated_at: new Date().toISOString() })
        : client.from("lesson_drafts").delete().eq("user_id", uid).eq("lesson_id", lessonId);
      const { error } = await query;
      if (error) fail("write-failed", error);
    },
    async reset() {
      const uid = await userId();
      for (const table of ["progress_events", "lesson_drafts"]) {
        const { error } = await client.from(table).delete().eq("user_id", uid);
        if (error) fail("write-failed", error);
      }
      const { error } = await client
        .from("profiles")
        .update({ display_name: "", daily_goal: 20, onboarded: false, updated_at: new Date().toISOString() })
        .eq("user_id", uid);
      if (error) fail("write-failed", error);
      return load();
    },
    exportData() {
      return null; // The provider exports from its in-memory state for cloud mode.
    },
    subscribe() {
      return () => {};
    },
  };
}
