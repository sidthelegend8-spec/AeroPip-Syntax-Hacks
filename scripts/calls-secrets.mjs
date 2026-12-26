// Makes the two secrets behind Pip's calls and saves them in Vercel, without showing them. Run it once, from this folder:
//   node scripts/calls-secrets.mjs
// They work from the next deployment. A secret that is already there is left alone: a new CALLS_SECRET would cut off
// everyone who turned calls on.
import { spawnSync } from "node:child_process";
import { generateKeyPairSync, randomBytes } from "node:crypto";

const vercel = (command, input) => spawnSync(`npx vercel ${command}`, { shell: true, input, encoding: "utf8" });

const secrets = {
  CALLS_SECRET: () => generateKeyPairSync("ec", { namedCurve: "P-256" }).privateKey.export({ format: "jwk" }).d,
  CRON_SECRET: () => randomBytes(32).toString("base64url"),
};

const list = vercel("env ls production");
if (list.status !== 0) {
  console.error(`Vercel didn't answer. Are you signed in? Try: npx vercel login\n${list.stderr}`);
  process.exit(1);
}
const names = new Set(`${list.stdout}${list.stderr}`.split(/\s+/));
for (const [name, make] of Object.entries(secrets)) {
  if (names.has(name)) {
    console.log(`${name}: already in Vercel, left as it is.`);
    continue;
  }
  const added = vercel(`env add ${name} --environment production --sensitive --yes`, make());
  if (added.status !== 0) {
    console.error(`${name}: not saved.\n${added.stderr}`);
    process.exit(1);
  }
  console.log(`${name}: saved in Vercel.`);
}
console.log("Done. Pip's calls start working with the next deployment.");
