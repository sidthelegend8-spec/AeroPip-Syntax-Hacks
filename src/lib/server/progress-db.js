import "server-only";

// Every read and write of a learner's progress. `userId` must come from the checked sign-in cookie (see auth.js), never
// from anything the browser sent, and every statement here names it. `run` is passed in so tests can use a real
// Postgres of their own.

// Everyone shares one small database, so each account gets a fixed share of it. Drafts: PilotPip has under 50 lessons.
export const LIMITS = { eventsPerRequest: 200, eventsPerAccount: 20_000, eventBytesPerAccount: 10_000_000, draftsPerAccount: 200, page: 1000 };

/** What the account holds: settings, half-finished lessons, and up to a page of events that arrived after `since`. */
export async function readProgress(run, userId, since = 0) {
  const [[row]] = await run([
    {
      text: `
        with page as (
          select seq, event from public.progress_events where user_id = $1::uuid and seq > $2::bigint order by seq limit $3::int
        )
        select
          (select profile from public.profiles where user_id = $1::uuid) as profile,
          (select coalesce(jsonb_object_agg(lesson_id, draft), '{}') from public.lesson_drafts where user_id = $1::uuid) as drafts,
          (select coalesce(jsonb_agg(event order by seq), '[]') from page) as events,
          (select coalesce(max(seq), $2::bigint) from page) as last,
          (select count(*)::int from public.progress_events where user_id = $1::uuid) as total`,
      params: [userId, since, LIMITS.page],
    },
  ]);
  return { ...row, last: Number(row.last), more: row.events.length === LIMITS.page };
}

/**
 * Saves changes from one device. Sending the same event twice counts once. Settings and drafts are kept only if they
 * are newer than what is stored; a device clock that runs ahead is treated as "now".
 * @param {{ events?: object[], profile?: object | null, profileAt?: string, drafts?: { lessonId: string, at: string, draft: object | null }[] }} changes
 * @returns {Promise<{ full: boolean }>} full: the account has no room for these events
 */
export async function writeProgress(run, userId, { events = [], profile = null, profileAt = null, drafts = [] }) {
  const statements = [
    // One device at a time per account, so events are numbered in the order they become visible.
    { text: "select pg_advisory_xact_lock(hashtextextended($1::text, 0))", params: [userId] },
  ];
  if (events.length > 0) {
    statements.push({
      text: `
        insert into public.progress_events (user_id, id, event)
        select $1::uuid, e ->> 'id', e from jsonb_array_elements($2::jsonb) as e
        where (
          select count(*) + jsonb_array_length($2::jsonb) <= $3::int
            and coalesce(sum(pg_column_size(event)), 0) + octet_length($2::text) <= $4::int
          from public.progress_events where user_id = $1::uuid
        )
        on conflict (user_id, id) do nothing`,
      params: [userId, JSON.stringify(events), LIMITS.eventsPerAccount, LIMITS.eventBytesPerAccount],
    });
  }
  if (profile) {
    statements.push({
      text: `
        insert into public.profiles (user_id, profile, updated_at) values ($1::uuid, $2::jsonb, least($3::timestamptz, now()))
        on conflict (user_id) do update set profile = excluded.profile, updated_at = excluded.updated_at
        where profiles.updated_at <= excluded.updated_at`,
      params: [userId, JSON.stringify(profile), profileAt],
    });
  }
  for (const { lessonId, at, draft } of drafts) {
    statements.push(
      draft
        ? {
            text: `
              insert into public.lesson_drafts (user_id, lesson_id, draft, updated_at)
              select $1::uuid, $2::text, $3::jsonb, least($4::timestamptz, now())
              where (select count(*) from public.lesson_drafts where user_id = $1::uuid and lesson_id <> $2::text) < $5::int
              on conflict (user_id, lesson_id) do update set draft = excluded.draft, updated_at = excluded.updated_at
              where lesson_drafts.updated_at <= excluded.updated_at`,
            params: [userId, lessonId, JSON.stringify(draft), at, LIMITS.draftsPerAccount],
          }
        : {
            text: "delete from public.lesson_drafts where user_id = $1::uuid and lesson_id = $2::text and updated_at <= $3::timestamptz",
            params: [userId, lessonId, at],
          },
    );
  }
  const ids = [...new Set(events.map((e) => e.id))];
  statements.push({
    text: "select count(*)::int as stored from public.progress_events where user_id = $1::uuid and id in (select jsonb_array_elements_text($2::jsonb))",
    params: [userId, JSON.stringify(ids)],
  });

  try {
    const results = await run(statements);
    return { full: results.at(-1)[0].stored < ids.length };
  } catch (error) {
    // 23503: the account this row belongs to is gone (deleted on another device).
    if (error?.code === "23503") throw Object.assign(new Error("No such account"), { code: "no-account" });
    throw error;
  }
}

/** Deletes all progress and settings. The account itself stays. */
export async function resetProgress(run, userId) {
  await run(
    ["progress_events", "lesson_drafts", "profiles"].map((table) => ({
      text: `delete from public.${table} where user_id = $1::uuid`,
      params: [userId],
    })),
  );
}

/** Deletes sign-ins that ran out and were never used again. */
export async function clearOldSignIns(run) {
  await run([{ text: "delete from public.sign_ins where expires_at < now()", params: [] }]);
}

/** Deletes the account. The database deletes its progress, sign-ins and Google link with it. */
export async function deleteAccount(run, userId) {
  await run([{ text: "delete from public.learners where id = $1::uuid", params: [userId] }]);
}
