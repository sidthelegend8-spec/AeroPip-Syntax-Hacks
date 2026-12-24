"use client";

import { useSyncExternalStore } from "react";
import { Check, WifiOff } from "@/components/icons";
import { useProgress } from "@/components/providers/ProgressProvider";
import { connectionText, createConnection } from "@/lib/connection";

const connection = typeof window === "undefined" ? null : createConnection({ page: window, online: () => navigator.onLine });
const none = () => () => {};

/**
 * The strip across the top while there is no connection. It wraps the app, because everything that sticks to the top
 * of the screen moves down by `--strip`, the height of the strip.
 */
export function ConnectionStrip({ children }) {
  const state = useSyncExternalStore(connection?.subscribe ?? none, connection?.getState ?? (() => "online"), () => "online");
  const { mode, waiting } = useProgress();
  const text = connectionText(state, { mode, waiting });
  const Icon = state === "offline" ? WifiOff : Check;
  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <div role="status" data-strip={text ? "" : undefined} className={text ? "sticky top-0 z-40 h-(--strip)" : undefined}>
        {text && (
          <p className={`flex h-full animate-strip items-center justify-center gap-2.5 px-4 text-[0.95rem] font-medium leading-tight transition-colors duration-200 ${state === "offline" ? "bg-sign text-on-sign" : "bg-good text-on-good"}`}>
            <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
            {text}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}
