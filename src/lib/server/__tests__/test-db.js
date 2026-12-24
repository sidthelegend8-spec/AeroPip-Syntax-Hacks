import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

// A real Postgres inside the test, with the same tables as Neon. The accounts table is a cut-down copy of Neon's own.
const ACCOUNTS = `
  create schema neon_auth;
  create table neon_auth."user" (id uuid primary key default gen_random_uuid(), name text not null, email text not null);
  create table neon_auth.session (id uuid primary key default gen_random_uuid(), "userId" uuid not null references neon_auth."user" (id) on delete cascade);
`;

/** Starting one takes about half a second, so share it across a test file and call `clear()` before each test. */
export async function createTestDb() {
  const pg = new PGlite();
  await pg.exec(ACCOUNTS);
  await pg.exec(readFileSync("neon/migrations/0001_pilotpip.sql", "utf8"));
  return {
    pg,
    clear: () => pg.exec(`truncate neon_auth."user", public.reports cascade`),
    /** Same contract as src/lib/server/db.js: all of the statements happen, or none do. */
    run: (statements) =>
      pg.transaction(async (tx) => {
        const results = [];
        for (const { text, params } of statements) results.push((await tx.query(text, params)).rows);
        return results;
      }),
    async addAccount(name) {
      const { rows } = await pg.query(`insert into neon_auth."user" (name, email) values ($1, $2) returning id`, [name, `${name}@example.com`]);
      return rows[0].id;
    },
    async count(table) {
      const { rows } = await pg.query(`select count(*)::int as n from ${table}`);
      return rows[0].n;
    },
  };
}
