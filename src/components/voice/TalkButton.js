"use client";

import { useEffect, useRef } from "react";
import { Mic } from "@/components/icons";
import { RollingDashes } from "@/components/ui/Marks";
import { radio, useRadio } from "./use-radio";

const TAP_MS = 350; // shorter than this is a tap: it keeps listening until the next tap
const LONGEST_MS = 25_000;

/**
 * Hold to talk, like the button on a real yoke. A quick tap starts and the next one stops, for anyone who can't hold.
 * With `space`, the space bar does the same from anywhere on the page.
 */
export function TalkButton({ onHeard, onStart, space = false, size = "h-36 w-36" }) {
  const { doing, mic } = useRadio();
  const button = useRef(null);
  const hold = useRef({ down: false, at: 0, timer: null });
  const handlers = useRef({});
  const listening = doing === "listening";

  const finish = async () => {
    clearTimeout(hold.current.timer);
    const result = await radio.stopTalking();
    if (result) onHeard(result);
  };
  const press = () => {
    const h = hold.current;
    if (h.down) return;
    h.down = true;
    if (radio.getState().doing === "listening") {
      h.at = -Infinity; // the second tap: letting go must not start anything
      return finish();
    }
    h.at = performance.now();
    if (!radio.startTalking()) return;
    onStart?.();
    h.timer = setTimeout(finish, LONGEST_MS);
  };
  const release = () => {
    const h = hold.current;
    if (!h.down) return;
    h.down = false;
    if (performance.now() - h.at > TAP_MS && radio.getState().doing === "listening") finish();
  };
  useEffect(() => {
    handlers.current = { press, release };
  });

  // The ring follows the voice without drawing the page again.
  useEffect(() => {
    if (!listening) return;
    let frame;
    const draw = () => {
      button.current?.style.setProperty("--level", radio.level().toFixed(3));
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [listening]);

  useEffect(() => {
    if (!space) return;
    const mine = (event) => event.key === " " && !event.target.closest?.("button, a, input, textarea, select, [role=button]");
    const down = (event) => {
      if (!mine(event)) return;
      event.preventDefault();
      if (!event.repeat) handlers.current.press();
    };
    const up = (event) => mine(event) && handlers.current.release();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [space]);

  // Leaving the page throws away a call that was being said.
  useEffect(() => {
    const h = hold.current;
    return () => {
      clearTimeout(h.timer);
      if (radio.getState().doing === "listening") radio.stopTalking();
    };
  }, []);

  const isKey = (event) => event.key === " " || event.key === "Enter";
  return (
    <button
      ref={button}
      type="button"
      aria-disabled={mic !== "open" || doing === "thinking"}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        press();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (!isKey(event)) return;
        event.preventDefault();
        if (!event.repeat) press();
      }}
      onKeyUp={(event) => {
        if (!isKey(event)) return;
        event.preventDefault();
        release();
      }}
      onBlur={release}
      onClick={(event) => {
        if (event.detail !== 0) return; // a screen reader's click has no press before it, so it counts as a tap
        press();
        release();
      }}
      className={`talk-button ${size} grid shrink-0 place-content-center justify-items-center gap-1.5 rounded-full px-3 text-center font-semibold leading-tight transition-colors ${
        listening ? "bg-ink text-ground" : doing === "thinking" ? "bg-key text-ink" : "bg-sign text-on-sign hover:bg-link aria-disabled:bg-key aria-disabled:text-muted"
      }`}
      data-listening={listening || undefined}
    >
      {doing === "thinking" ? <RollingDashes className="text-link" /> : <Mic className="h-8 w-8" />}
      <span>{listening ? "Listening" : doing === "thinking" ? "One moment" : "Hold to talk"}</span>
    </button>
  );
}
