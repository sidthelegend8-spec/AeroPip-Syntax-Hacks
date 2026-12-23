"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/Button";

const TAP_MS = 350;
const LONGEST_MS = 20_000;

const MESSAGES = {
  ready: "Microphone ready. Hold the button and talk.",
  blocked: "The microphone is blocked in your browser. That is fine: say the call out loud, then play the example.",
  missing: "No microphone was found. That is fine: say the call out loud, then play the example.",
};

/** Holding works like a real push-to-talk button. A quick tap records until the next tap, for anyone who cannot hold. */
export const releaseMeans = (heldMs) => (heldMs < TAP_MS ? "keep-recording" : "stop");

/**
 * Records one call so the learner can hear it beside the example. The sound lives in this page's memory only:
 * it is never sent, never saved, and the microphone is switched off after every recording.
 */
export function PushToTalk({ example, player }) {
  const [status, setStatus] = useState("idle"); // idle, asking or recording
  const [message, setMessage] = useState(null);
  const [mine, setMine] = useState(null);
  const live = useRef({ press: 0, held: false, pressedAt: 0, latched: false, allowed: false, recorder: null, stream: null, url: null, timer: null });

  const stopRecording = () => {
    const l = live.current;
    clearTimeout(l.timer);
    if (l.recorder?.state === "recording") l.recorder.stop();
  };

  const press = async () => {
    const l = live.current;
    if (l.recorder?.state === "recording") return stopRecording();
    if (status === "asking") return;
    const id = ++l.press;
    Object.assign(l, { held: true, latched: false, pressedAt: performance.now() });
    player.stop();
    setMessage(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") return setMessage("missing");

    setStatus("asking");
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      if (id !== l.press) return;
      setStatus("idle");
      return setMessage(error.name === "NotFoundError" ? "missing" : "blocked");
    }
    const drop = () => stream.getTracks().forEach((t) => t.stop());
    if (id !== l.press) return drop(); // the learner moved on while the browser was asking

    const firstTime = !l.allowed;
    l.allowed = true;
    // They let go to answer the browser's question, or gave up waiting. Never start recording behind their back.
    if (!l.held && (firstTime || !l.latched)) {
      drop();
      setStatus("idle");
      return setMessage("ready");
    }

    const recorder = new MediaRecorder(stream);
    const chunks = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      drop();
      if (id !== l.press) return;
      if (l.url) URL.revokeObjectURL(l.url);
      l.url = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
      setMine(l.url);
      setStatus("idle");
    };
    Object.assign(l, { recorder, stream, timer: setTimeout(stopRecording, LONGEST_MS) });
    recorder.start();
    setStatus("recording");
  };

  const release = () => {
    const l = live.current;
    if (!l.held) return;
    l.held = false;
    if (releaseMeans(performance.now() - l.pressedAt) === "stop") stopRecording();
    else l.latched = true;
  };

  // Leaving the call or the page switches the microphone off and throws the recording away.
  useEffect(() => {
    const l = live.current;
    return () => {
      l.press++;
      clearTimeout(l.timer);
      if (l.recorder?.state === "recording") l.recorder.stop();
      l.stream?.getTracks().forEach((t) => t.stop());
      if (l.url) URL.revokeObjectURL(l.url);
      Object.assign(l, { held: false, recorder: null, stream: null, url: null });
      setMine(null);
      setStatus("idle");
    };
  }, []);

  const isPressKey = (e) => e.key === " " || e.key === "Enter";
  const recording = status === "recording";

  return (
    <section aria-label="Say it out loud" className="grid gap-3 rounded-control border border-line p-4">
      <div>
        <h5 className="font-semibold text-navy">
          Say it out loud <span className="font-normal text-ink-muted">(optional)</span>
        </h5>
        <p className="mt-1 text-sm text-ink-soft">Record yourself and compare. The recording never leaves this page and is gone when you move on.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant={recording ? "danger" : "dark"}
          className="touch-none"
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            press();
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (!isPressKey(e)) return;
            e.preventDefault();
            if (!e.repeat) press();
          }}
          onKeyUp={(e) => {
            if (!isPressKey(e)) return;
            e.preventDefault();
            release();
          }}
          onBlur={release}
          // Screen readers send a click with no press before it. Treat that as a tap.
          onClick={(e) => {
            if (e.detail !== 0) return;
            press();
            release();
          }}
        >
          <Mic aria-hidden="true" className="h-5 w-5" />
          {recording ? "Recording" : status === "asking" ? "One moment" : "Hold to talk"}
        </Button>
        {mine && !recording && (
          <Button variant="secondary" onClick={() => (player.playing === mine ? player.stop() : player.play(mine))}>
            {player.playing === mine ? <Square aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="h-4 w-4" />} Mine
          </Button>
        )}
        <Button variant="secondary" disabled={recording} onClick={() => (player.playing === example ? player.stop() : player.play(example))}>
          {player.playing === example ? <Square aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="h-4 w-4" />} Example
        </Button>
      </div>
      <p role="status" className="text-sm font-semibold text-navy empty:hidden">
        {recording ? "Talk now. Let go or tap again to stop." : message ? MESSAGES[message] : ""}
      </p>
    </section>
  );
}
