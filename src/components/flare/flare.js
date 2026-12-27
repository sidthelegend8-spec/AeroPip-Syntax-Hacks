import { createFlare } from "@/lib/flare/chat";
import { createChats } from "@/lib/flare/store";
import { createWriter } from "@/lib/flare/writer";
import { windowLook } from "./look";

// One per tab. Only ever loaded in the browser, by a tap on "Ask Flare" or on one of its buttons in Settings.

export const writer = createWriter({ browser: globalThis, createWorker: () => new Worker("/flare/worker.js", { type: "module" }) });

async function getLibrary() {
  const response = await fetch("/flare/lessons.json");
  if (!response.ok) throw new Error(`status ${response.status}`);
  return response.json();
}

const chat = createFlare({ writer, chats: createChats(), getLibrary });

export const flare = {
  ...chat,
  clearAll() {
    windowLook.reset();
    return chat.clearAll();
  },
};
