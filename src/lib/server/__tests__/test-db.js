import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

// A real Postgres inside the test, with the same tables as Neon. `neon_auth` is a cut-down copy of the tables Neon's
// own sign-in used before PilotPip ran its own: 0001 points at it, and 0002 moves everyone out.
const NEON_AUTH = `
  create schema neon_auth;
  create table neon_auth."user" (
    id uuid primary key default gen_random_uuid(), name text not null, email text not null, "emailVerified" boolean not null,
    image text, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now()
  );
  create table neon_auth.account (
    id uuid primary key default gen_random_uuid(), "accountId" text not null, "providerId" text not null,
    "userId" uuid not null references neon_auth."user" (id) on delete cascade, "accessToken" text, "idToken" text,
    "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now()
  );
`;
const migration = (name) => readFileSync(`neon/migrations/${name}.sql`, "utf8");

/** Gives Better Auth's database code, which expects a pool of connections, the one connection a test has. */
const poolFor = (pg) => ({
  connect: async () => ({
    async query(text, params) {
      const { rows, affectedRows } = await pg.query(text, params);
      return { command: text.trim().split(/\s/)[0].toUpperCase(), rowCount: affectedRows ?? rows.length, rows };
    },
    release() {},
  }),
  end: async () => {},
});

/**
 * Starting one takes about half a second, so share it across a test file and call `clear()` before each test.
 * @param {(pg: PGlite) => Promise<unknown>} [beforeMove] runs while accounts still live in Neon's tables
 */
export async function createTestDb(beforeMove) {
  const pg = new PGlite();
  await pg.exec(NEON_AUTH);
  await pg.exec(migration("0001_pilotpip"));
  await beforeMove?.(pg);
  await pg.exec(migration("0002_own_accounts"));
  await pg.exec(migration("0003_pip_calls"));
  return {
    pg,
    pool: poolFor(pg),
    clear: () => pg.exec("truncate public.learners, public.reports, public.pip_calls cascade"),
    /** Same contract as src/lib/server/db.js: all of the statements happen, or none do. */
    run: (statements) =>
      pg.transaction(async (tx) => {
        const results = [];
        for (const { text, params } of statements) results.push((await tx.query(text, params)).rows);
        return results;
      }),
    async addAccount(name) {
      const email = `${name.toLowerCase().replaceAll(" ", ".")}@example.com`;
      const { rows } = await pg.query("insert into learners (name, email, email_verified) values ($1, $2, true) returning id", [name, email]);
      return rows[0].id;
    },
    async count(table) {
      const { rows } = await pg.query(`select count(*)::int as n from ${table}`);
      return rows[0].n;
    },
  };
}
