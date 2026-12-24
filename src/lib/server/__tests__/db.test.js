import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules(); // the connection is kept between calls
});

describe("the database address", () => {
  // Database consoles offer the address wrapped in a command. The driver's own error repeats all of it.
  it.each([
    "psql 'postgresql://owner:hunter2@ep-x.neon.tech/neondb'",
    '"postgresql://owner:hunter2@ep-x.neon.tech/neondb"',
    "postgresql://owner:hunter2@ep x.neon.tech/neondb",
    "postgresql://owner:hunter2@ep-x.neon.tech:port/neondb",
    "mysql://owner:hunter2@ep-x.neon.tech/neondb",
    "owner:hunter2@ep-x.neon.tech/neondb",
    " postgresql://owner:hunter2@ep-x.neon.tech/neondb",
    "\npostgresql://owner:hunter2@ep-x.neon.tech/neondb",
    "POSTGRESQL://owner:hunter2@ep x.neon.tech/neondb",
    "postgresql://owner:hunter2@ep-x.neon.tech/neondb", // right address, no connection
  ])("never appears in an error: %s", async (address) => {
    vi.stubEnv("DATABASE_URL", address);
    vi.stubGlobal("fetch", async () => { throw new TypeError("fetch failed"); });
    const { run } = await import("../db");
    const error = await (async () => run([{ text: "select 1", params: [] }]))().catch((e) => e);
    expect(error).toBeInstanceOf(Error);
    expect(`${error.message} ${error.stack} ${error.cause ?? ""}`).not.toMatch(/hunter2/);

    // The sign-in code's connections go through the driver's other half.
    vi.stubGlobal("WebSocket", class { constructor() { throw new Error("no connection"); } });
    const { accountsPool } = await import("../db");
    const other = await (async () => accountsPool().connect())().catch((e) => e);
    expect(other).toBeInstanceOf(Error);
    expect(`${other.message} ${other.stack} ${other.cause ?? ""}`).not.toMatch(/hunter2/);
  });
});
