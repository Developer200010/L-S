"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import { Photo } from "@/components/ui/photo";

export type StripItem = { name: string; src: string; alt: string; position: string };

/**
 * Named photos that glide sideways without end. Each photo is in the page once:
 * a card that leaves on the left joins the end of the line on the right.
 * Dragging moves the line by hand, and it glides on from there when let go.
 */
export function PhotoStrip({ items }: { items: StripItem[] }) {
  const list = useRef<HTMLUListElement>(null);
  const lastX = useRef<number | null>(null);

  const cards = () => Array.from(list.current?.children ?? []);
  const glides = () => cards().flatMap((card) => card.getAnimations());

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    lastX.current = event.clientX;
    glides().forEach((glide) => glide.pause());
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (lastX.current === null || !event.isPrimary) return;
    const moved = event.clientX - lastX.current;
    lastX.current = event.clientX;

    const running = glides();
    if (!running.length) {
      // Reduced motion: the strip is a normal scrolling row, which touch already moves.
      if (event.pointerType === "mouse") event.currentTarget.scrollLeft -= moved;
      return;
    }
    // One lap is the width of all the cards, so a distance is also an amount of time.
    const lapWidth = cards().reduce((width, card) => width + card.getBoundingClientRect().width, 0);
    for (const glide of running) {
      const lap = Number(glide.effect?.getTiming().duration);
      const time = Number(glide.currentTime) - (moved / lapWidth) * lap;
      glide.currentTime = ((time % lap) + lap) % lap;
    }
  }

  function stop(event: PointerEvent<HTMLDivElement>) {
    if (lastX.current === null || !event.isPrimary) return;
    lastX.current = null;
    glides().forEach((glide) => glide.play());
  }

  return (
    <div
      className="photo-strip reveal cursor-grab select-none [--step:17rem] active:cursor-grabbing sm:[--step:21.5rem] lg:[--step:23.5rem]"
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={stop}
      onPointerCancel={stop}
      onDragStart={(event) => event.preventDefault()}
    >
      <ul ref={list} className="flex w-max" style={{ "--count": items.length } as CSSProperties}>
        {items.map((item, i) => (
          <li
            key={item.name}
            className="photo-strip-card w-(--step) shrink-0 pr-4 sm:pr-6"
            style={{ "--i": i } as CSSProperties}
          >
            <div className="relative overflow-hidden rounded-2xl">
              <Photo
                src={item.src}
                alt={item.alt}
                position={item.position}
                className="aspect-[4/5]"
                sizes="(min-width: 1024px) 22rem, (min-width: 640px) 20rem, 16rem"
              />
              <strong className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/55 to-transparent px-5 pt-20 pb-5 text-center font-display text-xl leading-snug text-white">
                {item.name}
              </strong>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
