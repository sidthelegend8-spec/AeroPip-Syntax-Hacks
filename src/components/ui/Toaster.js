"use client";

import { useSyncExternalStore } from "react";
import { Check, CircleAlert, RefreshCw, X } from "@/components/icons";
import { toasts } from "@/lib/toasts";

const TONES = {
  good: { box: "bg-good text-on-good", icon: Check },
  bad: { box: "bg-bad text-on-bad", icon: CircleAlert },
  info: { box: "bg-sign text-on-sign", icon: RefreshCw },
};

/** Where pop-up messages appear: under the top bar, so they never cover Check, Continue or the menu on phones. */
export function Toaster() {
  const toast = useSyncExternalStore(toasts.subscribe, toasts.current, () => null);
  const { box, icon: Icon } = TONES[toast?.tone] ?? TONES.info;
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-3 top-[calc(var(--strip)+4.75rem)] z-50 flex justify-center lg:top-[calc(var(--strip)+1.5rem)]">
      {toast && (
        <div key={toast.id} role={toast.tone === "bad" ? "alert" : undefined} className="pointer-events-auto flex w-full max-w-lg animate-toast items-center gap-3 rounded-control bg-key py-2.5 pl-3 pr-2 text-[0.95rem] leading-snug text-ink shadow-lift">
          <span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center rounded-button ${box}`}>
            <Icon className="h-5 w-5" />
          </span>
          <div className="flex flex-1 flex-col sm:flex-row sm:items-center sm:gap-2">
            <p className="flex-1 py-1">{toast.text}</p>
            {toast.action && (
              <button type="button" onClick={toast.action.run} className="-mx-3 min-h-11 shrink-0 self-start rounded-button px-3 font-semibold text-link hover:bg-shape sm:mx-0 sm:self-auto">
                {toast.action.label}
              </button>
            )}
          </div>
          <button type="button" onClick={() => toasts.close(toast.id)} aria-label="Close" className="grid h-11 w-10 shrink-0 place-items-center rounded-button text-soft hover:bg-shape hover:text-ink">
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
