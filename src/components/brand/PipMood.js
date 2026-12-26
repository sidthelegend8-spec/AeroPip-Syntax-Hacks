"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

/** Made by video/planes/moods-site.sh. Files are cached for a year, so a redraw needs a new folder name. */
const MOODS = "/pip/moods/v1";
const LOOP_MS = 3000;

/**
 * Pip in one of its moods: a picture, with a silent three-second loop on top for learners who don't ask for less
 * motion. The loop starts on the picture's own frame, and settles back on it after `loops` rounds.
 */
export function PipMood({ mood, title, loops = 6, className = "" }) {
  const reduce = usePrefersReducedMotion();
  return (
    <div className={`relative overflow-hidden bg-well ${className}`}>
      <Image unoptimized loading="eager" src={`${MOODS}/${mood}.webp`} alt={title} width={800} height={450} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      {!reduce && <Loop key={mood} src={`${MOODS}/${mood}.mp4`} loops={loops} />}
    </div>
  );
}

function Loop({ src, loops }) {
  const ref = useRef(null);
  const [moving, setMoving] = useState(false); // until it really plays (a phone saving power refuses), the picture shows

  useLayoutEffect(() => {
    const video = ref.current;
    video.loop = true;
    video.play().catch(() => {});
    const settle = setTimeout(() => {
      video.loop = false;
    }, (loops - 0.5) * LOOP_MS);
    // Next.js hides visited pages instead of removing them, and a hidden video would keep playing.
    return () => {
      clearTimeout(settle);
      video.pause();
    };
  }, [loops]);

  return (
    <video
      ref={ref}
      src={src}
      muted
      playsInline
      disablePictureInPicture
      disableRemotePlayback
      preload="auto"
      tabIndex={-1}
      aria-hidden="true"
      onPlaying={() => setMoving(true)}
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${moving ? "" : "invisible"}`}
    />
  );
}
