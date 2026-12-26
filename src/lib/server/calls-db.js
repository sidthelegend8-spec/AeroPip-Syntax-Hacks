import "server-only";
import { CALL_DAYS } from "@/lib/calls/messages";

// Which browsers Pip may call, and when. `run` is passed in so tests can use a real Postgres of their own.

const QUIET_FROM = 21; // no calls from 9 PM

/** Adds or updates one browser. Resolves to "saved", "refused" (unknown time zone) or "busy" (too many new ones). */
export async function saveCalls(run, { endpoint, p256dh, auth, hour, timeZone, lastDay }, now = new Date()) {
  const [[row]] = await run([
    {
      text: "select public.save_calls($1::text, $2::text, $3::text, $4::smallint, $5::text, $6::date, $7::timestamptz) as result",
      params: [endpoint, p256dh, auth, hour, timeZone, lastDay, now.toISOString()],
    },
  ]);
  return row.result;
}

export async function deleteCalls(run, endpoints) {
  await run([{ text: "delete from public.pip_calls where endpoint in (select jsonb_array_elements_text($1::jsonb))", params: [JSON.stringify(endpoints)] }]);
}

/**
 * Takes up to `limit` browsers that are due now and marks them as called today, so a second run can't call them again.
 * `seconds` is the time left until quiet hours begin where that learner is.
 * @returns {Promise<{ endpoint: string, p256dh: string, auth: string, daysAway: number, seconds: number }[]>}
 */
export async function takeDueCalls(run, { now, limit }) {
  const [rows] = await run([
    {
      text: `
        with here as (
          select endpoint, called_on, hour, last_day, $1::timestamptz at time zone time_zone as clock from public.pip_calls
        ), due as (
          select endpoint, clock::date as today, clock::date - last_day - 1 as days_away,
            floor(extract(epoch from clock::date + make_interval(hours => $2::int) - clock))::int as seconds
          from here
          where extract(hour from clock) >= hour and extract(hour from clock) < $2::int
            and (called_on is null or called_on < clock::date)
            and clock::date - last_day - 1 in (select jsonb_array_elements_text($3::jsonb)::int)
          order by endpoint limit $4::int
        )
        update public.pip_calls c set called_on = due.today from due
        where c.endpoint = due.endpoint and (c.called_on is null or c.called_on < due.today)
        returning c.endpoint, c.p256dh, c.auth, due.days_away as "daysAway", due.seconds`,
      params: [now.toISOString(), QUIET_FROM, JSON.stringify(CALL_DAYS), limit],
    },
  ]);
  return rows;
}

/** Deletes browsers not used for two weeks. Their row normally goes with the last call, after a week. */
export async function clearOldCalls(run) {
  await run([{ text: "delete from public.pip_calls where last_day < current_date - 14", params: [] }]);
}
