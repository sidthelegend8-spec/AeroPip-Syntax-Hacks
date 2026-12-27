import { fileURLToPath } from "node:url";
import { defineConfig, transformWithOxc } from "vite";

// Our .js files contain JSX, as Next.js allows. Vite expects that in .jsx only, so it is turned into plain JavaScript first.
const jsx = {
  name: "jsx-in-js",
  enforce: "pre",
  transform: (code, id) => (/\/src\/.*\.js$/.test(id.replaceAll("\\", "/")) && /<\/|\/>/.test(code) ? transformWithOxc(code, id, { lang: "jsx", jsx: { runtime: "automatic" } }) : null),
};

export default defineConfig({
  plugins: [jsx],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["src/**/*.test.js"] },
});
