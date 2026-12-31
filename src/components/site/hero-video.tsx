"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";

/**
 * A silent, looping background video that fades in over the photo behind it.
 * It does not start by itself for visitors who prefer less motion or are saving data.
 */
export function HeroVideo({ src, smallSrc, position }: { src: string; smallSrc: string; position: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  const play = () => {
    const element = video.current;
    if (!element) return;
    if (!element.currentSrc) element.src = matchMedia("(min-width: 1024px)").matches ? src : smallSrc;
    // Browsers only let silent videos start by themselves.
    element.muted = true;
    // Refused in some battery saving modes. The photo then stays, with the play button.
    element.play().catch(() => {});
  };

  useEffect(() => {
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || connection?.saveData) return;
    play();
    // Only once, when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <video
        ref={video}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => {
          setPlaying(true);
          setStarted(true);
        }}
        onPause={() => setPlaying(false)}
        className={`absolute inset-0 -z-10 size-full object-cover transition-opacity duration-700 ${started ? "opacity-100" : "opacity-0"}`}
        style={{ objectPosition: position }}
      />
      <button
        type="button"
        aria-label={playing ? "Pause background video" : "Play background video"}
        onClick={() => (playing ? video.current?.pause() : play())}
        className="absolute top-4 right-4 z-10 grid size-11 place-items-center rounded-full border border-white/50 bg-ink/50 text-white backdrop-blur-sm transition-colors hover:bg-ink/80 lg:top-auto lg:right-6 lg:bottom-6"
      >
        <Icon name={playing ? "pause" : "play"} className="size-5" />
      </button>
    </>
  );
}
