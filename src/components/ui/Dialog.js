"use client";

import { useEffect, useRef } from "react";

const SHEET =
  "max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none max-sm:pb-[env(safe-area-inset-bottom)] transition-[transform,opacity] duration-200 ease-out-soft starting:open:translate-y-6 starting:open:opacity-0 motion-reduce:transition-none";

/**
 * Accessible modal built on the native <dialog> element (focus trap and Escape come for free).
 * `sheet` attaches it to the bottom of the screen on phones, within reach of a thumb.
 */
export function Dialog({ open, onClose, title, description, children, actions, sheet = false }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={() => {
        // Browsers report a close late, sometimes after the window was opened again. Ignore those.
        if (!ref.current?.open) onClose();
      }}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-labelledby="dialog-title"
      aria-describedby={description ? "dialog-desc" : undefined}
      className={`m-auto w-[min(92vw,28rem)] rounded-card border border-line bg-white p-0 text-left text-ink shadow-lift backdrop:bg-navy/50 backdrop:backdrop-blur-sm ${sheet ? SHEET : ""}`}
    >
      {open && (
        <div className="p-6">
          <h2 id="dialog-title" className="text-xl font-semibold text-navy">
            {title}
          </h2>
          {description && (
            <p id="dialog-desc" className="mt-2 text-ink-soft">
              {description}
            </p>
          )}
          {children}
          {actions && <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">{actions}</div>}
        </div>
      )}
    </dialog>
  );
}
