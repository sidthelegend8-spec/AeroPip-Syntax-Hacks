"use client";

import { CrashScreen } from "@/components/problems/CrashScreen";
import { Toaster } from "@/components/ui/Toaster";
import { fontClasses } from "./fonts";
import "./globals.css";

// Only for a crash in the root layout itself. It replaces the whole document, so it brings its own.
export default function GlobalError({ error, retry }) {
  return (
    <html lang="en" className={`${fontClasses} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <title>Something broke | PilotPip</title>
        <CrashScreen error={error} retry={retry} />
        <Toaster />
      </body>
    </html>
  );
}
