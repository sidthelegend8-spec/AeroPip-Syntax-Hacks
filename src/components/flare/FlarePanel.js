"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FloatingPanel, Info, MoveUp, SidePanel, Square, X } from "@/components/icons";
import { SHAPES } from "@/components/icons/shapes";
import { useProgress } from "@/components/providers/ProgressProvider";
import { Button } from "@/components/ui/Button";
import { EXAMPLES } from "@/lib/flare/reply";
import { MESSAGE_LIMIT } from "@/lib/flare/route";
import { AboutFlare } from "./AboutFlare";
import { flare, writer } from "./flare";
import { windowLook } from "./look";
import { Message } from "./Message";
import { pace } from "./Words";
import { WriterOffer } from "./WriterStatus";
import "./flare.css";

const ICON_BUTTON =
  "grid h-11 w-11 shrink-0 place-items-center rounded-button text-soft transition-[background-color,color,transform] duration-100 hover:bg-key hover:text-ink active:scale-90 aria-pressed:bg-key aria-pressed:text-ink";

/**
 * Flare's window. It floats over the page, or stands at the side at full height (look.js). `modal` is for small screens,
 * where it covers the page: the page waits until it is closed. Elsewhere both can be used side by side.
 */
export function FlarePanel({ open, modal, onClose }) {
  const dialog = useRef(null);
  const field = useRef(null);
  const [about, setAbout] = useState(false);
  const [landings, setLandings] = useState(0);
  const { learnerKey, events, progress, today, catalog } = useProgress();
  const chat = useSyncExternalStore(flare.subscribe, flare.getState, flare.getState);
  const model = useSyncExternalStore(writer.subscribe, writer.getState, writer.getState);
  const look = useSyncExternalStore(windowLook.subscribe, windowLook.get, windowLook.get);

  useEffect(() => {
    if (learnerKey) flare.setLearner(learnerKey);
  }, [learnerKey]);

  // On a phone, going to the field would bring up the keyboard over the examples and the answers.
  const focus = () => (matchMedia("(pointer: fine)").matches && field.current ? field.current : dialog.current).focus({ preventScroll: true });

  useEffect(() => {
    const window = dialog.current;
    if (!open) return window.close();
    if (!window.open) {
      if (modal) window.showModal();
      else window.show();
      focus();
    }
    writer.check();
    const ready = setTimeout(flare.prepare, 600); // when the window has stopped moving
    return () => {
      clearTimeout(ready);
      writer.sleep();
      flare.settle();
    };
  }, [open, modal]);

  const ask = (text) => {
    if (!progress) return;
    if (document.activeElement !== field.current) focus(); // the button that was pressed goes away
    flare.send(text, { events, progress, today, catalog });
  };
  const showAbout = (on) => {
    flare.settle();
    setAbout(on);
  };
  const onLeave = modal ? onClose : undefined; // a link in it opens a page, which the window would cover

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      data-look={look}
      onClose={() => !dialog.current?.open && onClose()}
      onClick={(event) => modal && event.target === dialog.current && onClose()}
      onKeyDown={(event) => event.key === "Escape" && !modal && onClose()}
      aria-labelledby="flare-title"
      className="flare"
    >
      <header className="flex items-center gap-3 border-b border-hair bg-rail py-3 pl-5 pr-2">
        <LivingMark busy={chat.busy} landings={landings} />
        <div className="min-w-0 flex-1">
          <h2 id="flare-title" className="text-lg font-semibold leading-tight">
            Flare
          </h2>
          <p className="text-xs text-muted">On your device</p>
        </div>
        <div className="flex">
          <IconButton label={look === "full" ? "Floating window" : "Full-height window"} onClick={windowLook.toggle}>
            {look === "full" ? <FloatingPanel className="flare-rise h-5 w-5" /> : <SidePanel className="flare-rise h-5 w-5" />}
          </IconButton>
          <IconButton label="About Flare and your data" aria-pressed={about} onClick={() => showAbout(!about)}>
            <Info className="h-5 w-5" />
          </IconButton>
          <IconButton label="Close Flare" onClick={onClose}>
            <X className="h-5 w-5" />
          </IconButton>
        </div>
      </header>
      {about ? (
        <AboutFlare model={model} hasChat={chat.messages.length > 0} onBack={() => showAbout(false)} onLeave={onLeave} />
      ) : (
        <>
          <Conversation chat={chat} model={model} onAsk={ask} onLeave={onLeave} onLanded={() => setLandings((n) => n + 1)} />
          <Composer field={field} busy={chat.busy} onAsk={ask} />
        </>
      )}
    </dialog>
  );
}

const IconButton = ({ label, ...rest }) => <button type="button" aria-label={label} title={label} className={ICON_BUTTON} {...rest} />;

/** The mark: dashes roll down the approach while Flare works, and the nose lifts when an answer has landed. */
function LivingMark({ busy, landings }) {
  const [runway, [way, width], nose] = SHAPES.flare.draw;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" data-busy={busy || undefined} className="flare-mark h-7 w-7 shrink-0 text-sign">
      <path d={runway} fill="currentColor" />
      <path d={way} pathLength="1" fill="none" stroke="currentColor" strokeWidth={width} className="flare-way" />
      <path key={landings} d={nose} fill="currentColor" className="flare-nose" />
    </svg>
  );
}

function Conversation({ chat, model, onAsk, onLeave, onLanded }) {
  const list = useRef(null);
  const { messages, busy } = chat;
  const last = messages.at(-1);
  const size = last?.text.length ?? 0;

  // The newest question moves to the top, so its answer can be read from the start.
  useEffect(() => {
    const question = [...list.current.querySelectorAll("[data-from=you]")].at(-1);
    if (question) list.current.scrollTop = question.offsetTop - 16;
  }, [messages.length, size, busy, model.status]);

  return (
    <div ref={list} role="log" aria-label="Chat with Flare" className={`relative flex-1 overflow-y-auto overscroll-contain px-5 py-5 [scrollbar-color:var(--color-edge)_transparent] [scrollbar-width:thin] ${last?.fresh ? "scroll-smooth" : ""}`}>
      {messages.length === 0 && <Welcome onAsk={onAsk} />}
      <div className="grid gap-5">
        {messages.map((message) => (
          <Message key={message.id} message={message} onLeave={onLeave} onLanded={onLanded} />
        ))}
        {busy && last?.from === "you" && <p className="text-sm text-muted">Looking...</p>}
        {last?.kind === "general" && !last.written && !busy && (
          <div className={last.fresh ? "flare-rise" : undefined} style={{ "--at": pace(last.text).total + 250 }}>
            <WriterOffer model={model} onDownload={flare.getWriter} onLeave={onLeave} />
          </div>
        )}
      </div>
    </div>
  );
}

function Welcome({ onAsk }) {
  return (
    <div className="pt-2">
      <p className="flare-rise text-xl font-semibold leading-snug tracking-tight text-balance" style={{ "--at": 80 }}>
        Ask about your progress, or about anything in our lessons.
      </p>
      <p className="flare-rise mt-2 text-sm text-soft" style={{ "--at": 130 }}>
        Answers about flying come word for word from PilotPip&apos;s lessons, with the lesson named below.
      </p>
      <ul className="mt-6 grid gap-2.5">
        {EXAMPLES.map((text, i) => (
          <li key={text} className="flare-rise" style={{ "--at": 180 + i * 50 }}>
            <button
              type="button"
              onClick={() => onAsk(text)}
              className="min-h-12 w-full rounded-control bg-key px-4 py-2.5 text-left font-medium text-ink shadow-card transition-[transform,background-color] duration-100 hover:bg-shape active:translate-y-0.5"
            >
              {text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Composer({ field, busy, onAsk }) {
  const [text, setText] = useState("");
  const send = (event) => {
    event.preventDefault();
    if (busy || !text.trim()) return;
    onAsk(text);
    setText("");
  };
  return (
    <form onSubmit={send} className="border-t border-hair bg-rail px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
      <div className="flex items-end gap-2">
        <textarea
          ref={field}
          rows={1}
          value={text}
          maxLength={MESSAGE_LIMIT}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && send(event)}
          aria-label="Your question"
          placeholder="Ask Flare"
          enterKeyHint="send"
          className="field-sizing-content max-h-32 min-h-12 w-full min-w-0 resize-none rounded-control px-4 py-3 text-base leading-6 focus:outline-3 focus:outline-sign"
        />
        {busy ? (
          <Button variant="secondary" aria-label="Stop" onClick={writer.stop} className="w-12 shrink-0 px-0">
            <Square className="h-4 w-4" />
          </Button>
        ) : (
          <Button type="submit" aria-label="Send" disabled={!text.trim()} className="w-12 shrink-0 overflow-hidden px-0">
            <MoveUp className="flare-arrow h-5 w-5" />
          </Button>
        )}
      </div>
      <p className="mt-2 text-center text-xs text-muted">Your questions stay on this device.</p>
    </form>
  );
}
