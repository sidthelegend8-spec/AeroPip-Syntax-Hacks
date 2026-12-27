"use client";

import { useSyncExternalStore } from "react";
import { EMPTY, createLogbook } from "@/lib/logbook";

/** The one logbook of this browser. */
export const logbook = createLogbook({ storage: () => localStorage });

/** The logbook as it is now. The page made ahead of time has an empty one, and the real one follows at once. */
export const useLogbook = () => useSyncExternalStore(logbook.subscribe, logbook.get, () => EMPTY);
