import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import NotFound from "@/app/not-found";
import { CrashScreen } from "../CrashScreen";
import { LoadingScreen } from "../LoadingScreen";

const html = (element) => renderToStaticMarkup(element).replaceAll("&#x27;", "'");

describe("problem screens", () => {
  it("a missing page says so and offers two ways on", () => {
    const page = html(<NotFound />);
    expect(page).toContain("This taxiway ends here");
    expect(page).toContain('href="/learn"');
    expect(page).toContain('href="/"');
  });

  it("a crash says it wasn't the learner, offers another try, and shows a code for the report", () => {
    const page = html(<CrashScreen error={Object.assign(new Error("secret detail"), { digest: "4242424242" })} retry={() => {}} />);
    for (const words of ["Something broke on our side", "It wasn't you", "Try again", "Go to my lessons", "Report this problem", "4242424242"]) expect(page).toContain(words);
    expect(page).not.toContain("secret detail");
  });

  it("a page from an older version asks for a refresh instead", () => {
    const page = html(<CrashScreen error={Object.assign(new Error("x"), { name: "ChunkLoadError" })} retry={() => {}} />);
    expect(page).toContain("PilotPip was just updated");
    expect(page).toContain("Refresh");
    expect(page).not.toContain("Error code");
  });

  it("a slow page admits it is slow", () => {
    expect(html(<LoadingScreen />)).toContain("Still working. Your connection may be slow.");
  });

  it("every part of the site has one", () => {
    for (const file of ["error.js", "global-error.js", "loading.js", "not-found.js", "(app)/(shell)/error.js"]) expect(readFileSync(`src/app/${file}`, "utf8").length).toBeGreaterThan(50);
    expect(readFileSync("src/app/global-error.js", "utf8")).toMatch(/<html[\s\S]*<body/);
  });
});
