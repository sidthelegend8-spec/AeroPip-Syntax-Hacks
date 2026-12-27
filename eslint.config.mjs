import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = defineConfig([
  ...nextVitals,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The Remotion ad is a separate package with its own lint setup.
    "video/**",
    // The program that runs Flare's model, exactly as published.
    "public/flare/engine/**",
  ]),
]);

export default eslintConfig;
