"use client";

import { useEffect, useRef, useState } from "react";

/** Plays one sound at a time. Nothing is fetched until something is played. */
export function useClipPlayer() {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(null);

  const stop = () => {
    audio.current?.pause();
    audio.current = null;
    setPlaying(null);
  };

  const play = (src) => {
    audio.current?.pause();
    const next = new Audio(src);
    audio.current = next;
    setPlaying(src);
    // A blocked or missing sound is never a dead end: every line is also on screen as text.
    const finish = () => setPlaying((current) => (audio.current === next ? null : current));
    next.addEventListener("ended", finish);
    next.addEventListener("error", finish);
    next.play().catch(finish);
  };

  useEffect(
    () => () => {
      audio.current?.pause();
      setPlaying(null);
    },
    [],
  );

  return { playing, play, stop };
}
