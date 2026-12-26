import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The database address holds a password, the sign-in secret can forge sign-ins, Google's secret lets anyone pose as
// PilotPip, the calls secret lets anyone call as Pip, and the timer secret starts the calls. None of them may reach a browser.

const files = globSync("src/**/*.js")
  .map((path) => path.replaceAll("\\", "/"))
  .filter((path) => !path.includes("__tests__") && !path.startsWith("src/test/"))
  .map((path) => ({ path, code: readFileSync(path, "utf8") }));
const SECRETS = /DATABASE_URL|SIGN_IN_SECRET|GOOGLE_CLIENT_SECRET|CALLS_SECRET|CRON_SECRET/;

describe("server secrets", () => {
  it("are used only in the server folder", () => {
    const users = files.filter((f) => SECRETS.test(f.code)).map((f) => f.path);
    expect(users.length).toBeGreaterThan(0);
    for (const path of users) expect(path).toMatch(/^src\/lib\/server\//);
  });

  it("sit behind Next.js's server-only marker, which fails the build if a page in the browser uses them", () => {
    const server = files.filter((f) => f.path.startsWith("src/lib/server/"));
    expect(server.length).toBeGreaterThan(5);
    for (const { path, code } of server) expect(code.startsWith('import "server-only";'), path).toBe(true);
  });

  it("are only reached from our routes", () => {
    const users = files.filter((f) => f.code.includes("@/lib/server/") && !f.path.startsWith("src/lib/server/")).map((f) => f.path);
    for (const path of users) expect(path).toMatch(/^src\/app\/api\/.*route\.js$/);
  });

  it("are never given a public name, and the example file holds no values", () => {
    const example = readFileSync(".env.example", "utf8");
    expect(example).toMatch(/^DATABASE_URL=$/m);
    expect(example).toMatch(/^SIGN_IN_SECRET=$/m);
    expect(example).toMatch(/^GOOGLE_CLIENT_SECRET=$/m);
    expect(example).toMatch(/^CALLS_SECRET=$/m);
    expect(example).toMatch(/^CRON_SECRET=$/m);
    for (const { path, code } of files) expect(code, path).not.toMatch(/NEXT_PUBLIC_\w*(SECRET|DATABASE|PASSWORD|KEY)/);
  });
});
