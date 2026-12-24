import { describe, expect, it } from "vitest";
import { readProgress } from "../progress-db";
import { createTestDb } from "./test-db";

// The move from Neon's own account tables to ours (neon/migrations/0002_own_accounts.sql).

const AVA = "11111111-1111-4111-8111-111111111111";
const UNUSED = "22222222-2222-4222-8222-222222222222";
const event = { id: "a1", type: "answer.recorded", at: "2026-12-23T12:00:00.000Z", day: "2026-12-23", correct: true };

const db = await createTestDb(async (pg) => {
  await pg.query(
    `insert into neon_auth."user" (id, name, email, "emailVerified", image) values
      ($1, 'Ava Lin', 'Ava@Example.com', true, 'https://example.com/a.png'), ($2, 'Nobody', 'nobody@example.com', false, null)`,
    [AVA, UNUSED],
  );
  await pg.query(
    `insert into neon_auth.account ("accountId", "providerId", "userId", "accessToken", "idToken") values
      ('google-ava', 'google', $1, 'secret-access', 'secret-id'), ('x', 'credential', $1, null, null), ('google-nobody', 'google', $2, 's', 's')`,
    [AVA, UNUSED],
  );
  await pg.query("insert into progress_events (user_id, id, event) values ($1, 'a1', $2)", [AVA, JSON.stringify(event)]);
});
const refuses = (text, params) => expect(db.pg.query(text, params)).rejects.toThrow();

describe("moving accounts out of Neon's own tables", () => {
  it("keeps the same ID, so progress stays attached", async () => {
    const { rows } = await db.pg.query("select id, name, email, image from learners");
    expect(rows).toEqual([{ id: AVA, name: "Ava Lin", email: "ava@example.com", image: "https://example.com/a.png" }]);
    expect((await readProgress(db.run, AVA)).events).toEqual([event]);
  });

  it("keeps the link to the Google account, and leaves Google's tokens behind", async () => {
    const { rows } = await db.pg.query("select * from google_accounts");
    expect(rows).toMatchObject([{ user_id: AVA, provider_id: "google", account_id: "google-ava" }]);
    expect(JSON.stringify(rows)).not.toMatch(/secret/);
  });

  it("no longer depends on Neon's tables", async () => {
    const { rows } = await db.pg.query(
      "select conrelid::regclass::text as from_table, confrelid::regclass::text as to_table from pg_constraint where contype = 'f' and connamespace = 'public'::regnamespace order by 1",
    );
    expect(rows.map((r) => r.from_table)).toEqual(["google_accounts", "lesson_drafts", "profiles", "progress_events", "sign_ins"]);
    expect(new Set(rows.map((r) => r.to_table))).toEqual(new Set(["learners"]));
  });
});

describe("the account tables", () => {
  it("have no place for Google's tokens, a password, an IP address or the type of browser", async () => {
    const { rows } = await db.pg.query(
      "select table_name as t, string_agg(column_name, ' ' order by ordinal_position) as columns from information_schema.columns where table_name in ('learners', 'google_accounts', 'sign_ins') and table_schema = 'public' group by 1 order by 1",
    );
    expect(rows).toEqual([
      { t: "google_accounts", columns: "id user_id provider_id account_id created_at updated_at" },
      { t: "learners", columns: "id name email email_verified image created_at updated_at" },
      { t: "sign_ins", columns: "id user_id token expires_at created_at updated_at" },
    ]);
  });

  it("refuse an email Google hasn't verified, a second account for one email, and any other way to sign in", async () => {
    await refuses("insert into learners (name, email, email_verified) values ('B', 'b@example.com', false)");
    await refuses("insert into learners (name, email, email_verified) values ('B', 'ava@example.com', true)");
    await refuses("insert into learners (name, email, email_verified) values ('B', 'B@example.com', true)");
    await refuses("insert into google_accounts (user_id, provider_id, account_id) values ($1, 'credential', 'x')", [AVA]);
    await refuses("insert into google_accounts (user_id, provider_id, account_id) values ($1, 'google', 'google-ava')", [AVA]);
  });

  it("can't be read through Neon's Data API if that is ever switched on", async () => {
    const { rows } = await db.pg.query("select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity");
    expect(rows).toEqual([]);
    expect((await db.pg.query("select 1 from pg_policies where schemaname = 'public'")).rows).toEqual([]);
  });
});
