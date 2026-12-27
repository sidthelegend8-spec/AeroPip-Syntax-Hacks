"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FlareMark, Mic } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { RollingDashes } from "@/components/ui/Marks";
import { Notice } from "@/components/ui/Notice";
import { logbook } from "@/components/use-logbook";
import { TalkButton } from "@/components/voice/TalkButton";
import { VoicePanel } from "@/components/voice/VoicePanel";
import { radio, useRadio } from "@/components/voice/use-radio";
import { createFlare } from "@/lib/flare/chat";
import { EXAMPLES } from "@/lib/flare/reply";
import { MESSAGE_LIMIT } from "@/lib/flare/route";
import { Message } from "./Message";
import "./flare.css";

async function getLibrary() {
  const response = await fetch("/flare/lessons.json");
  if (!response.ok) throw new Error(`status ${response.status}`);
  return response.json();
}

const flare = createFlare({ getLibrary });

/** Questions about your own flight and about the lessons, typed or spoken. */
export function Flare({ catalog }) {
  const { messages, busy } = useSyncExternalStore(flare.subscribe, flare.getState, flare.getState);
  const { power, mic } = useRadio();
  const [text, setText] = useState("");
  const [voice, setVoice] = useState(false);
  const [missed, setMissed] = useState(false);
  const list = useRef(null);

  // Follow the conversation inside its own box. The page itself stays where it is.
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  const send = (question) => {
    setText("");
    setMissed(false);
    flare.send(question, { book: logbook.get(), catalog });
  };

  return (
    <section aria-labelledby="flare" className="grid grid-cols-1 content-start gap-5 rounded-card bg-card p-5 shadow-card sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-button bg-sign text-on-sign">
          <FlareMark className="h-6 w-6" />
        </span>
        <div>
          <h2 id="flare" className="text-2xl font-semibold">
            Ask Flare
          </h2>
          <p className="leading-relaxed text-soft">It counts from your logbook and quotes our lessons. It never makes up an answer.</p>
        </div>
      </div>

      {messages.length > 0 && (
        <div ref={list} role="log" aria-label="Conversation" className="grid max-h-[34rem] gap-5 overflow-y-auto rounded-control bg-well p-4 shadow-sunk">
          {messages.map((message) => (
            <Message key={message.id} message={message} />
          ))}
          {busy && (
            <p className="flex items-center gap-2 text-soft">
              <RollingDashes /> Looking it up
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <Button key={example} look="secondary" size="sm" onClick={() => send(example)} disabled={busy}>
            {example}
          </Button>
        ))}
      </div>

      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (text.trim() && !busy) send(text);
        }}
      >
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onFocus={flare.prepare}
          maxLength={MESSAGE_LIMIT}
          placeholder="Your question"
          aria-label="Your question"
          autoComplete="off"
          className="h-12 min-w-0 flex-1 rounded-button px-4 placeholder:text-muted"
        />
        <Button type="submit">Ask</Button>
        <Button look="secondary" aria-label="Ask out loud" aria-expanded={voice} onClick={() => setVoice(!voice)} className="px-3.5">
          <Mic />
        </Button>
      </form>

      {voice && power !== "on" && <VoicePanel title="Ask out loud">The same speech AI that hears your radio calls can take your question.</VoicePanel>}
      {voice && power === "on" && (
        <div className="grid gap-3">
          <div className="flex items-center gap-5 px-2 py-1">
            <TalkButton size="h-28 w-28 text-sm" onStart={() => setMissed(false)} onHeard={(heard) => (heard.text ? send(heard.text) : setMissed(true))} />
            <div className="grid justify-items-start gap-1">
              <p className="leading-relaxed text-soft">Hold the button and ask. What was heard shows up as your question.</p>
              <Button look="ghost" size="sm" className="-ml-3" onClick={radio.turnOff}>
                Turn voice off
              </Button>
            </div>
          </div>
          {mic !== "open" && <Notice kind="warn">The microphone isn&apos;t available, so please type your question.</Notice>}
          {missed && <Notice kind="warn">We didn&apos;t hear any words. Try once more.</Notice>}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">The chat stays on this device and is gone when you close the tab.</p>
        {messages.length > 0 && (
          <Button look="ghost" size="sm" onClick={flare.clear}>
            Clear the chat
          </Button>
        )}
      </div>
    </section>
  );
}
