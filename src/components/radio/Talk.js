"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { TalkButton } from "@/components/voice/TalkButton";
import { VoicePanel } from "@/components/voice/VoicePanel";
import { radio, useRadio } from "@/components/voice/use-radio";
import { understand } from "@/lib/voice/understand";

const MIC_HELP = {
  blocked: "Your browser is blocking the microphone. Allow it in the address bar, then try again. The sample recording works without it.",
  missing: "No microphone was found. You can use the sample recording, or tap the phrases.",
};

/**
 * Saying a call. What was heard is always shown, and when it isn't clear we ask. Only a clear call, or one the learner
 * has confirmed, goes on to be marked.
 */
export function Talk({ phrases, sample, onStart, onCall }) {
  const { power, mic, doing } = useRadio();
  const [heard, setHeard] = useState(null); // { text, ids, ask, left } or { quiet } or { failed }

  if (power !== "on") {
    return <VoicePanel>Hold a button, make the call, and hear the answer. A speech AI on your own device writes down what you said, and each part of the call gets marked.</VoicePanel>;
  }

  const consider = (text, left) => {
    const { ids, ask } = understand(left, text);
    setHeard({ text, ids, ask, left });
    if (!ask) onCall(ids, text);
  };
  const onHeard = (result) => (result.text ? consider(result.text, phrases) : setHeard(result.text === "" ? { quiet: true } : result));
  const start = () => {
    setHeard(null);
    onStart();
  };
  const phrase = (id) => phrases.find((p) => p.id === id).text;
  const pair = Array.isArray(heard?.ask) ? heard.ask : null;

  return (
    <section aria-label="Voice" className="grid gap-5 rounded-card bg-card p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-5 pt-3 sm:justify-start sm:pl-3">
        <TalkButton space onHeard={onHeard} onStart={start} />
        <div className="grid min-w-48 flex-1 gap-2">
          <p className="font-semibold">{doing === "listening" ? "Say your call, then let go." : "Hold the button while you talk."}</p>
          <p className="text-sm leading-relaxed text-soft">
            <span className="hidden sm:inline">The space bar works too. </span>A quick tap starts it, and a second tap stops it.
          </p>
          <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
            {sample && (
              <Button
                look="secondary"
                size="sm"
                disabled={Boolean(doing)}
                onClick={async () => {
                  start();
                  const result = await radio.hearClip(sample);
                  if (result) onHeard(result);
                }}
              >
                Use a sample recording
              </Button>
            )}
            <Button look="ghost" size="sm" onClick={radio.turnOff}>
              Turn voice off
            </Button>
          </div>
        </div>
      </div>

      {MIC_HELP[mic] && (
        <Notice kind="warn">
          <p>{MIC_HELP[mic]}</p>
          <Button look="secondary" size="sm" className="mt-2 justify-self-start" onClick={radio.retryMicrophone}>
            Try the microphone again
          </Button>
        </Notice>
      )}

      <div role="status" className="grid gap-3 empty:hidden">
        {heard?.quiet && <Notice kind="warn">We didn&apos;t hear any words. Hold the button the whole time you talk, and speak up a little.</Notice>}
        {heard?.failed && <Notice kind="warn">The speech model stopped. Turn voice on again, or tap the phrases.</Notice>}
        {heard?.text && (
          <p className="leading-relaxed text-soft">
            We heard: <q className="font-semibold text-ink">{heard.text}</q>
          </p>
        )}
        {pair && (
          <div className="grid gap-3 rounded-control bg-key p-4">
            <p className="font-semibold">Two phrases sound close. Which one did you say?</p>
            <div className="flex flex-wrap gap-2">
              {pair.map((id) => (
                <Button
                  key={id}
                  look="secondary"
                  size="sm"
                  onClick={() => {
                    const other = pair.find((p) => p !== id);
                    consider(heard.text, heard.left.filter((p) => p.id !== other));
                  }}
                >
                  {phrase(id)}
                </Button>
              ))}
            </div>
          </div>
        )}
        {heard?.ask === "nothing" && <Notice kind="warn">That doesn&apos;t sound like anything in this call, so it wasn&apos;t marked. Say it again, or look at the phrases.</Notice>}
        {heard?.ask === "rest" && (
          <Notice kind="warn">
            <p>Part of that wasn&apos;t clear, so it wasn&apos;t marked. Say it again, or send what we understood:</p>
            <p className="font-semibold text-ink">{heard.ids.map(phrase).join(", ")}</p>
            <Button
              look="secondary"
              size="sm"
              className="mt-2 justify-self-start"
              onClick={() => {
                setHeard({ ...heard, ask: null });
                onCall(heard.ids, heard.text);
              }}
            >
              Send that
            </Button>
          </Notice>
        )}
      </div>
    </section>
  );
}
