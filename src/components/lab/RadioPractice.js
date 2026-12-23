"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, Check, Info, Radio, RotateCcw, Square, Volume2, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LINES, MISSIONS } from "@/content/radio";
import { callText, modelText } from "@/lib/radio/check";
import { missionStep, startMission, triesLabel } from "@/lib/radio/session";
import { PushToTalk } from "./PushToTalk";
import { RadioScene } from "./RadioScene";
import { useClipPlayer } from "./use-clip-player";

export const RADIO_NOTICE = "Practice only. These airports, frequencies and airplanes are made up. Never send practice calls on a real radio.";

const lineSrc = (id) => `/radio/${id}.mp3`;
const callSrc = (mission, exchangeId) => `/radio/call-${mission.id}-${exchangeId}.mp3`;

const MARKS = {
  fix: { icon: X, label: "Fix", className: "bg-alert text-white" },
  ok: { icon: Check, label: "Good", className: "bg-success text-white" },
  tip: { icon: Info, label: "Tip", className: "bg-sky-soft text-sky-ink" },
};

/** Something said on the radio: who, a play button, and always the words. */
function Transmission({ who, text, src, player, light = false }) {
  const on = player.playing === src;
  const Icon = on ? Square : Volume2;
  return (
    <div className={`flex items-start gap-3 rounded-control p-3 sm:p-4 ${light ? "bg-mist text-navy" : "bg-navy text-cloud"}`}>
      <button
        type="button"
        onClick={() => (on ? player.stop() : player.play(src))}
        aria-label={`${on ? "Stop" : "Play"}: ${who}`}
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky motion-reduce:transition-none ${
          light ? "bg-navy text-cloud hover:bg-navy-800" : "bg-sky text-navy hover:bg-white"
        }`}
      >
        <Icon aria-hidden="true" className="h-5 w-5" />
      </button>
      <div className="min-w-0">
        <p className={`font-display text-xs font-semibold ${light ? "text-ink-soft" : "text-sky"}`}>{who}</p>
        <p className="mt-0.5 leading-snug">{text}</p>
      </div>
    </div>
  );
}

function Result({ result, tries, onShow, player }) {
  const reply = result.reply && LINES[result.reply];
  return (
    <>
      <p className={`font-display text-lg font-semibold ${result.passed ? "text-success" : "text-alert"}`}>{result.passed ? "Good call" : "Not quite. Check your call."}</p>
      {reply && <Transmission who={reply.who} text={reply.text} src={lineSrc(result.reply)} player={player} />}
      {result.note && <p className="text-ink-soft">{result.note}</p>}
      <ul className="grid gap-3">
        {result.marks.map((m) => {
          const { icon: Icon, label, className } = MARKS[m.kind];
          return (
            <li key={m.text} className="flex items-start gap-3">
              <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${className}`}>
                <Icon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={3} />
                <span className="sr-only">{label}</span>
              </span>
              <span className="text-ink-soft">
                {m.phrase && <strong className="font-semibold text-navy">{m.phrase}: </strong>}
                {m.text}
              </span>
            </li>
          );
        })}
      </ul>
      {!result.passed && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-semibold text-navy">Change your call and send it again.</p>
          {tries >= 2 && (
            <Button variant="secondary" onClick={onShow}>
              Show me the answer
            </Button>
          )}
        </div>
      )}
    </>
  );
}

function Debrief({ mission, log, player, onRestart, onNext, headingRef }) {
  const firstTries = log.filter((l) => l.tries === 1 && !l.shown).length;
  return (
    <div className="grid gap-5 p-5 sm:p-6">
      <div>
        <h3 ref={headingRef} tabIndex={-1} className="scroll-mt-24 text-2xl font-semibold text-navy outline-none">
          Mission complete
        </h3>
        <p className="mt-1 text-ink-soft">
          {mission.title}: {firstTries} of {log.length} calls right on the first try. Here is a complete version of each one. Real pilots word them a little differently.
        </p>
      </div>
      <ol className="grid gap-3">
        {log.map((entry, i) => (
          <li key={entry.id}>
            <Transmission light who={`Call ${i + 1}. ${triesLabel(entry)}`} text={modelText(mission.exchanges[i])} src={callSrc(mission, entry.id)} player={player} />
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-3">
        {onNext && (
          <Button onClick={onNext}>
            Next mission <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Button>
        )}
        <Button variant="secondary" onClick={onRestart}>
          <RotateCcw aria-hidden="true" className="h-4 w-4" /> Fly it again
        </Button>
      </div>
    </div>
  );
}

export function RadioPractice() {
  const uid = useId();
  const player = useClipPlayer();
  const [missionId, setMissionId] = useState(MISSIONS[0].id);
  const [state, setState] = useState(startMission);
  const [finished, setFinished] = useState([]);
  const [soundOn, setSoundOn] = useState(false);
  const [empty, setEmpty] = useState(false);

  const missionIndex = MISSIONS.findIndex((m) => m.id === missionId);
  const mission = MISSIONS[missionIndex];
  const exchange = mission.exchanges[state.index];
  const passed = Boolean(state.result?.passed);

  // After an action that changes what is on screen, move there: the result, or the next call's heading.
  const heading = useRef(null);
  const resultBox = useRef(null);
  const bank = useRef(null);
  const moveTo = useRef(null);
  useEffect(() => {
    const target = moveTo.current === "heading" ? heading.current : moveTo.current === "result" ? resultBox.current : null;
    moveTo.current = null;
    if (!target) return;
    target.focus({ preventScroll: true });
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ block: target === heading.current ? "start" : "nearest", behavior: calm ? "auto" : "smooth" });
  }, [state, missionId]);

  // Pressing any play button turns sound on, so replies are then spoken too. It starts off, for classrooms.
  const sound = {
    ...player,
    play: (src) => {
      setSoundOn(true);
      player.play(src);
    },
  };

  const act = (action) => setState((s) => missionStep(mission, s, action));

  const transmit = () => {
    if (state.sent.length === 0) return setEmpty(true);
    const next = missionStep(mission, state, { type: "transmit" });
    moveTo.current = "result";
    setState(next);
    if (soundOn && next.result.reply) player.play(lineSrc(next.result.reply));
    else player.stop();
  };

  const goOn = () => {
    const next = missionStep(mission, state, { type: "next" });
    player.stop();
    moveTo.current = "heading";
    setState(next);
    if (next.done) setFinished((list) => (list.includes(mission.id) ? list : [...list, mission.id]));
  };

  const openMission = (id) => {
    player.stop();
    moveTo.current = "heading";
    setEmpty(false);
    setMissionId(id);
    setState(startMission());
  };

  const tap = (id) => {
    setEmpty(false);
    act({ type: "tap", id });
  };

  // Taking a phrase out of the call removes the button that was pressed, so hand focus back to the list.
  const takeOut = (id) => {
    tap(id);
    bank.current?.querySelector(`[data-phrase="${id}"]`)?.focus();
  };

  const phrase = (id) => exchange.phrases.find((p) => p.id === id);
  const spoken = state.sent.length > 0 && callText(exchange, state.sent);
  const complete = modelText(exchange);

  return (
    <div className="@container overflow-hidden rounded-card border border-line bg-white shadow-card">
      <div className="border-b border-line bg-cloud p-3 sm:p-5">
        <fieldset>
          <legend className="font-display text-sm font-semibold text-navy">Pick a mission</legend>
          <div className="mt-2 grid grid-cols-2 gap-2 @xl:grid-cols-3 @4xl:grid-cols-6">
            {MISSIONS.map((m, i) => {
              const on = m.id === mission.id;
              const done = finished.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => openMission(m.id)}
                  className={`flex min-h-11 flex-col items-start justify-center rounded-control px-3 py-2 text-left ring-1 ring-inset transition-colors motion-reduce:transition-none ${
                    on ? "bg-navy text-cloud ring-navy" : "bg-white text-navy ring-line-strong hover:bg-mist"
                  }`}
                >
                  <span className={`flex items-center gap-1 font-mono text-xs font-bold ${on ? "text-sky" : "text-sky-ink"}`}>
                    {i + 1}
                    {done && (
                      <>
                        <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={3} />
                        <span className="sr-only">finished</span>
                      </>
                    )}
                  </span>
                  <span className="text-sm font-semibold leading-snug">{m.title}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      {state.done ? (
        <Debrief
          mission={mission}
          log={state.log}
          player={sound}
          headingRef={heading}
          onRestart={() => openMission(mission.id)}
          onNext={missionIndex < MISSIONS.length - 1 ? () => openMission(MISSIONS[missionIndex + 1].id) : null}
        />
      ) : (
        <div className="grid gap-6 p-4 sm:p-6 @3xl:grid-cols-2 @3xl:gap-8">
          <section aria-labelledby={`${uid}-heading`} className="grid content-start gap-4">
            <div className="flex items-center justify-between gap-3">
              <h3 id={`${uid}-heading`} ref={heading} tabIndex={-1} className="scroll-mt-24 text-xl font-semibold text-navy outline-none">
                Call {state.index + 1} of {mission.exchanges.length}
              </h3>
              <button
                type="button"
                aria-pressed={soundOn}
                onClick={() => {
                  if (soundOn) player.stop();
                  setSoundOn(!soundOn);
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-control px-3 font-display text-sm font-semibold text-navy ring-1 ring-inset ring-line-strong hover:bg-mist"
              >
                {soundOn ? <Volume2 aria-hidden="true" className="h-4 w-4" /> : <VolumeX aria-hidden="true" className="h-4 w-4" />}
                Sound {soundOn ? "on" : "off"}
              </button>
            </div>
            <RadioScene scene={exchange.scene} />
            <p className="text-ink-soft">{exchange.situation}</p>
            {exchange.hear.map((id) => (
              <Transmission key={id} who={LINES[id].who} text={LINES[id].text} src={lineSrc(id)} player={sound} />
            ))}
          </section>

          <section aria-labelledby={`${uid}-task`} className="grid content-start gap-4">
            <h4 id={`${uid}-task`} className="text-lg font-semibold leading-snug text-navy">
              {exchange.task}
            </h4>

            <div className={`rounded-control border-2 border-dashed p-3 ${empty ? "border-alert" : "border-line-strong"}`}>
              <p className="font-display text-xs font-semibold text-ink-muted">Your call</p>
              {state.sent.length === 0 ? (
                <p className="flex min-h-11 items-center text-ink-soft">Tap phrases to build it.</p>
              ) : (
                <ul className="mt-1 flex flex-wrap gap-2">
                  {state.sent.map((id) => (
                    <li key={id} className="max-w-full">
                      <button
                        type="button"
                        disabled={passed}
                        aria-label={`Take out: ${phrase(id).text}`}
                        onClick={() => takeOut(id)}
                        className="min-h-11 rounded-control bg-navy px-3 py-2 text-left font-semibold leading-snug text-cloud hover:bg-navy-800 disabled:hover:bg-navy"
                      >
                        {phrase(id).text}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {!passed && (
              <>
                <div ref={bank} role="group" aria-label="Phrases" className="flex flex-wrap gap-2">
                  {exchange.phrases.map((p) => {
                    const on = state.sent.includes(p.id);
                    return (
                      <button
                        key={`${exchange.id}-${p.id}`}
                        type="button"
                        data-phrase={p.id}
                        aria-pressed={on}
                        onClick={() => tap(p.id)}
                        className={`min-h-11 max-w-full rounded-control px-3 py-2 text-left font-semibold leading-snug ring-1 ring-inset transition-colors motion-reduce:transition-none ${
                          on ? "bg-mist text-ink-muted ring-line" : "bg-white text-navy shadow-card ring-line-strong hover:bg-mist"
                        }`}
                      >
                        {p.text}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <div className="flex flex-wrap gap-3">
                    <Button onClick={transmit} aria-describedby={empty ? `${uid}-empty` : undefined}>
                      <Radio aria-hidden="true" className="h-5 w-5" /> Transmit
                    </Button>
                    {state.sent.length > 0 && (
                      <Button variant="ghost" onClick={() => act({ type: "clear" })}>
                        Clear
                      </Button>
                    )}
                  </div>
                  <p id={`${uid}-empty`} role="alert" className="mt-2 text-sm font-semibold text-alert empty:hidden">
                    {empty ? "Add at least one phrase first." : ""}
                  </p>
                </div>
              </>
            )}

            {state.result && (
              <div ref={resultBox} tabIndex={-1} role="group" aria-label="How your call went" className="grid scroll-mb-6 scroll-mt-24 gap-4 border-t border-line pt-4 outline-none">
                <Result
                  result={state.result}
                  tries={state.tries}
                  player={sound}
                  onShow={() => {
                    moveTo.current = "result";
                    act({ type: "show" });
                  }}
                />
                {passed && (
                  <>
                    {spoken !== complete && <Transmission light who="A complete call" text={complete} src={callSrc(mission, exchange.id)} player={sound} />}
                    {!phrase(exchange.model[0]).silent && <PushToTalk example={callSrc(mission, exchange.id)} player={sound} />}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <Button onClick={goOn}>
                        {state.index === mission.exchanges.length - 1 ? "Finish mission" : "Next call"} <ArrowRight aria-hidden="true" className="h-4 w-4" />
                      </Button>
                      <p className="text-sm text-ink-muted">Based on {exchange.source}</p>
                    </div>
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      <p className="flex items-start gap-2 border-t border-line p-4 text-sm font-semibold text-navy sm:px-6">
        <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-sky-ink" />
        {RADIO_NOTICE}
      </p>
    </div>
  );
}
