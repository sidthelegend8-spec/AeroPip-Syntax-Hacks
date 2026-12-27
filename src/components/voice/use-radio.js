"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { openMicrophone } from "@/lib/voice/microphone";
import { VOICE_MODEL } from "@/lib/voice/model.mjs";
import { createRadio } from "@/lib/voice/radio";
import { readClip } from "@/lib/voice/sound";

/** One radio for the whole app, so voice stays on from page to page. */
export const radio = createRadio({
  createWorker: () => new Worker("/voice/worker.js", { type: "module" }),
  openMicrophone,
  readClip,
});

export const useRadio = () => useSyncExternalStore(radio.subscribe, radio.getState, radio.getState);

const PIECES = VOICE_MODEL.files.reduce((sum, file) => sum + file.pieces.length, 0);

/** Is the speech model on this device already? False until we know. */
export function useStored() {
  const [stored, setStored] = useState(false);
  useEffect(() => {
    let gone = false;
    const look = async () => {
      if (!(await caches.has(VOICE_MODEL.box))) return false;
      return (await (await caches.open(VOICE_MODEL.box)).keys()).length >= PIECES;
    };
    look().then((found) => !gone && setStored(found), () => {});
    return () => {
      gone = true;
    };
  }, []);
  return stored;
}
