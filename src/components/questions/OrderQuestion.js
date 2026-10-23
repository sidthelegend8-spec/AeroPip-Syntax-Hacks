"use client";

import { useEffect, useMemo } from "react";
import { Reorder, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronUp, GripVertical } from "lucide-react";
import { hashSeed, seededShuffle } from "@/lib/practice";

/** Arrange steps in order by dragging or with the move buttons. Response is the array of item ids. */
export function OrderQuestion({ question, response, onChange, result, seedKey }) {
  const initial = useMemo(() => {
    let shuffled = seededShuffle(question.items, hashSeed(`${seedKey}:${question.id}`)).map((i) => i.id);
    // Never start already solved.
    if (shuffled.every((id, i) => id === question.items[i].id)) shuffled = [...shuffled.slice(1), shuffled[0]];
    return shuffled;
  }, [question.items, question.id, seedKey]);
  const order = response ?? initial;
  const locked = Boolean(result);
  const reduceMotion = useReducedMotion();
  const byId = Object.fromEntries(question.items.map((i) => [i.id, i]));

  useEffect(() => {
    if (!response) onChange(initial);
  }, [response, initial, onChange]);

  const move = (index, delta) => {
    const next = [...order];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <Reorder.Group axis="y" values={order} onReorder={locked ? () => {} : onChange} className="grid gap-2" aria-label="Steps to put in order">
      {order.map((id, index) => {
        const verdict = locked ? result.positions?.[index] : null;
        return (
          <Reorder.Item
            key={id}
            value={id}
            dragListener={!locked}
            transition={reduceMotion ? { duration: 0 } : undefined}
            className={`flex min-h-14 touch-pan-y select-none items-center gap-3 rounded-control bg-white px-3 py-2 ring-1 ring-inset ${
              locked ? (verdict ? "ring-2 ring-success bg-success-soft" : "ring-2 ring-alert bg-alert-soft") : "ring-line-strong active:shadow-lift"
            }`}
          >
            <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-mist font-mono text-sm font-bold text-ink-soft">
              {index + 1}
            </span>
            {!locked && <GripVertical aria-hidden="true" className="h-5 w-5 shrink-0 cursor-grab text-ink-muted" />}
            <span className="flex-1 leading-snug text-navy">
              {byId[id].text}
              {locked && <span className="sr-only">{verdict ? " (correct position)" : " (wrong position)"}</span>}
            </span>
            {!locked && (
              <span className="flex shrink-0 flex-col">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  aria-label={`Move "${byId[id].text}" up`}
                  className="grid h-7 w-9 place-items-center rounded-md text-ink-soft hover:bg-mist disabled:opacity-30"
                >
                  <ChevronUp aria-hidden="true" className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === order.length - 1}
                  aria-label={`Move "${byId[id].text}" down`}
                  className="grid h-7 w-9 place-items-center rounded-md text-ink-soft hover:bg-mist disabled:opacity-30"
                >
                  <ChevronDown aria-hidden="true" className="h-4 w-4" />
                </button>
              </span>
            )}
          </Reorder.Item>
        );
      })}
    </Reorder.Group>
  );
}
