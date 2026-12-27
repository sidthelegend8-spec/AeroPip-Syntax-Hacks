"use client";

import { Component, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useProgress } from "@/components/providers/ProgressProvider";
import { createChats } from "@/lib/flare/store";
import { toasts } from "@/lib/toasts";

/** Flare is an extra. If it breaks, it goes away and the page around it stays. */
class Safely extends Component {
  state = { broken: false };
  static getDerivedStateFromError = () => ({ broken: true });
  componentDidCatch() {
    toasts.show({ tone: "bad", text: "Flare stopped working. Reload the page to try again." });
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}

// Room for the window beside the page. The same size as in flare.css.
const ROOMY = "(min-width: 40rem) and (min-height: 37.5rem)";

/** Loads Flare on the first tap, so it costs nothing to everybody who doesn't use it. */
export function useFlareDoor() {
  const { learnerKey } = useProgress();
  const [Panel, setPanel] = useState(null);
  const pathname = usePathname();
  const [opened, setOpened] = useState(null); // { on, modal }: the page it was opened on, and whether it covers that page
  // Beside the page it stays while the learner looks around. When it covers the page, going elsewhere closes it.
  const isOpen = Boolean(opened) && (!opened.modal || opened.on === pathname);
  const close = () => setOpened(null);

  // Deletes the chat of whoever used this device before, even if Flare isn't opened again.
  useEffect(() => {
    if (learnerKey) createChats().open(learnerKey);
  }, [learnerKey]);

  return {
    isOpen,
    async toggleFlare() {
      if (isOpen) return close();
      try {
        const { FlarePanel } = await import("./FlarePanel");
        setPanel(() => FlarePanel);
        setOpened({ on: pathname, modal: !window.matchMedia(ROOMY).matches });
      } catch {
        toasts.show({ tone: "bad", text: "Flare couldn't open. Check your connection and try again." });
      }
    },
    panel: Panel && (
      <Safely>
        <Panel key={learnerKey} open={isOpen} modal={Boolean(opened?.modal)} onClose={close} />
      </Safely>
    ),
  };
}
