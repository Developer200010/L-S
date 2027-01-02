"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Icon, type IconName } from "@/components/ui/icon";

const STEPS: { title: string; icon: IconName; position: string }[] = [
  { title: "Book a time", icon: "calendarCheck", position: "75% 50%" },
  { title: "Send your documents", icon: "uploadFile", position: "50% 50%" },
  { title: "Go over it together", icon: "messages", position: "70% 50%" },
  { title: "File or launch", icon: "stamp", position: "50% 25%" },
];

/** The part of each step's scrolling during which its photo holds still, before the line moves on. */
const HOLD = 0.5;

/** At a share p of the way along, each curve is 4p(1 - p) to the side. globals.css places the steps with the same sum. */
const CURVE_ACROSS = "M0 0Q50 200 100 0";
const CURVE_DOWN = "M0 0Q200 50 0 100";

function Curve({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`absolute inset-0 size-full overflow-visible ${className}`}>
      <path d={CURVE_ACROSS} className="lg:hidden" fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
      <path d={CURVE_DOWN} className="max-lg:hidden" fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * The four steps from booking to filing, told by scrolling. The section stays in view while a line runs along a
 * curve from step to step, and the photo changes at each one. The curve runs across on phones and tablets, and down on
 * large screens. `photos` has one photo per step, in order.
 */
export function Steps({ photos }: { photos: { src: string; alt: string }[] }) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!track.current || !stage.current) return;
      const box = track.current.getBoundingClientRect();
      const travel = box.height - stage.current.offsetHeight;
      // On very short screens the section is not held in view, so its way across the screen counts instead.
      const progress =
        travel > 1
          ? (parseFloat(getComputedStyle(stage.current).top) - box.top) / travel
          : (innerHeight - box.top) / (innerHeight + box.height);

      const place = Math.min(Math.max(progress, 0), 1) * STEPS.length;
      const step = Math.min(Math.floor(place), STEPS.length - 1);
      const lap = step + Math.max(0, (place - step - HOLD) / (1 - HOLD));

      track.current.style.setProperty("--lap", lap.toFixed(4));
      // The next photo starts to open just before the line arrives.
      setActive(Math.min(Math.floor(lap + 0.3), STEPS.length - 1));
    };
    const queue = () => {
      frame ||= requestAnimationFrame(update);
    };

    queue();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, []);

  return (
    <div ref={track} className="story">
      <div ref={stage} className="story-stage flex flex-col pt-7 lg:py-[clamp(2rem,6vh,4rem)]">
        <h2 className="px-5 text-center font-sans font-medium tracking-tight max-sm:text-[1.75rem] sm:text-5xl lg:px-[4vw] lg:text-left lg:text-7xl">
          How it works
        </h2>

        <div className="relative mx-5 mt-5 min-h-0 flex-1 overflow-hidden bg-crimson-deep sm:mx-8 lg:mt-[clamp(1.5rem,4vh,3rem)] lg:mr-0 lg:ml-[4vw] lg:w-[43vw]">
          {STEPS.map((step, i) => (
            <div
              key={step.title}
              aria-hidden={i !== active}
              data-state={i < active ? "past" : i > active ? "next" : "active"}
              className="story-photo absolute inset-0"
            >
              {/* Loaded early: a photo that is still closed would otherwise start loading only as it opens. */}
              <Image
                src={photos[i].src}
                alt={photos[i].alt}
                fill
                loading="eager"
                fetchPriority="low"
                sizes="(min-width: 1024px) 65vw, 100vw"
                className="object-cover"
                style={{ objectPosition: step.position }}
              />
            </div>
          ))}
        </div>

        <ol className="relative h-40 shrink-0 sm:h-48 lg:absolute lg:inset-0 lg:h-auto">
          <li aria-hidden="true" role="presentation" className="story-lines pointer-events-none absolute inset-0">
            <div className="story-rail absolute">
              <Curve className="stroke-[1.5] text-white/40" />
              <div className="story-progress absolute inset-0">
                <Curve className="stroke-[3] text-tan" />
              </div>
              <span className="story-dot absolute size-3 -translate-1/2 rounded-full bg-tan lg:size-4" />
            </div>
          </li>
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              aria-current={i === active ? "step" : undefined}
              data-state={i < active ? "past" : i > active ? "next" : "active"}
              style={{ "--i": i } as CSSProperties}
              className="story-step group absolute flex w-[23%] -translate-x-1/2 flex-col items-center gap-3 lg:w-auto lg:translate-x-0 lg:-translate-y-1/2 lg:flex-row lg:gap-7"
            >
              <span className="story-circle grid shrink-0 place-items-center rounded-full border-2 border-white/40 bg-crimson text-white/70 transition duration-500 group-data-[state=active]:scale-115 group-data-[state=active]:border-tan group-data-[state=active]:bg-tan group-data-[state=active]:text-crimson group-data-[state=active]:ring-8 group-data-[state=active]:ring-tan/20 group-data-[state=past]:border-tan group-data-[state=past]:text-tan">
                <Icon name={step.icon} className="size-5 sm:size-7 lg:size-9" />
              </span>
              <h3 className="origin-top text-center font-sans text-sm leading-snug text-white/65 lg:origin-left lg:text-left transition duration-500 group-data-[state=active]:scale-110 group-data-[state=active]:text-white sm:text-xl lg:text-[clamp(1.5rem,2.4vw,2.75rem)]">
                {step.title}
              </h3>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
