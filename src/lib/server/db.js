import "server-only";
import { Pool, neon } from "@neondatabase/serverless";

// The only place that knows the database address. DATABASE_URL is a password: it must never reach the browser.

/** The driver's own error for an address it can't read repeats all of it, password included, and errors are logged. */
const isAddress = (text) => /^postgres(ql)?:\/\//.test(text) && URL.canParse(text) && URL.canParse(text.replace(/^postgres(ql)?:/, "http:"));

function address() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  if (!isAddress(process.env.DATABASE_URL)) throw new Error("DATABASE_URL is not a database address");
  return process.env.DATABASE_URL;
}

let sql = null;
let pool = null;

/**
 * Runs one batch of statements: all of them happen, or none do. Resolves to each statement's rows.
 * @param {{ text: string, params: unknown[] }[]} statements
 */
export function run(statements) {
  sql ??= neon(address());
  return sql.transaction(statements.map(({ text, params }) => sql.query(text, params)));
}

/**
 * Connections for the sign-in code, which needs real ones. Each is used once and closed, because a connection left open
 * dies while Vercel pauses the server.
 */
export function accountsPool() {
  pool ??= new Pool({ connectionString: address(), maxUses: 1, connectionTimeoutMillis: 10_000 });
  return pool;
}
