// Writes src/content/updated.js: the day each lesson last changed, taken from git. Flare shows it beside its sources.
// Run it after changing a lesson and committing it:  node scripts/lesson-dates.mjs
import { execFileSync } from "node:child_process";
import { globSync, writeFileSync } from "node:fs";
import { basename, dirname } from "node:path";

const files = globSync("src/content/lessons/*/*.js").filter((file) => basename(file) !== "index.js").sort();
const lines = files.map((file) => {
  const day = execFileSync("git", ["log", "-1", "--format=%cs", "--", file], { encoding: "utf8" }).trim();
  if (!day) throw new Error(`${file} is not committed yet`);
  return `  "${basename(dirname(file))}/${basename(file, ".js")}": "${day}",`;
});
writeFileSync(
  "src/content/updated.js",
  `// The day each lesson last changed. Made by scripts/lesson-dates.mjs from git, so don't edit it by hand.\n// It says when we changed a lesson, not that an instructor reviewed it.\nexport const UPDATED = {\n${lines.join("\n")}\n};\n`,
);
console.log(`${files.length} lessons`);
