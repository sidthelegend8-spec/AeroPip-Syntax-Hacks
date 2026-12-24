import { defineConfig, transformWithOxc } from "vite";
import { fileURLToPath } from "node:url";

// Next.js allows JSX in .js files; Vite only parses JSX in .jsx, so transform src/**/*.js as JSX first.
const jsxInJs = {
  name: "contrail:jsx-in-js",
  enforce: "pre",
  async transform(code, id) {
    if (!/[\/]src[\/].*\.js$/.test(id) || !code.includes("<")) return null;
    return transformWithOxc(code, id, { lang: "jsx", jsx: { runtime: "automatic" } });
  },
};

export default defineConfig({
  plugins: [jsxInJs],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "server-only": fileURLToPath(new URL("./src/test/server-only.js", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.js"],
    server: { deps: { inline: ["@neon/auth"] } }, // it imports "next/headers", which only a bundler can find
  },
});
