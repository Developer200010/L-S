import type { CSSProperties, ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { Photo } from "@/components/ui/photo";

/**
 * A page built around one form: a photo with the title on a crimson block over its lower corner, the form beside it,
 * and a full-width strip of notes below. On large screens the photo side stays in view while the form scrolls.
 */
export function FormPage({
  title,
  intro,
  image,
  position,
  notesTitle,
  notes,
  notesLink,
  children,
}: {
  title: [string, string];
  intro: string;
  image: { src: string; alt: string };
  position?: string;
  notesTitle: string;
  notes: string[];
  notesLink?: ReactNode;
  children: ReactNode;
}) {
  // Sized from the longer line, so each line fits its block.
  const longest = Math.max(...title.map((line) => line.length));
  return (
    <>
      <section className="lg:grid lg:grid-cols-[1fr_1.1fr]">
        <div className="bg-crimson text-white">
          <div className="flex flex-col lg:sticky lg:top-14 lg:h-[calc(100svh-9.5rem)] lg:max-h-[56rem] lg:min-h-[34rem]">
            <Photo
              {...image}
              position={position}
              preload
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="hero-photo aspect-[3/2] sm:aspect-[2/1] lg:aspect-auto lg:min-h-0 lg:flex-1"
            />
            <div className="hero-copy relative -mt-12 mr-8 bg-crimson px-5 pt-7 pb-9 sm:mr-[20vw] sm:px-8 lg:-mt-20 lg:mr-[7vw] lg:pt-9 lg:pr-[2vw] lg:pb-10 lg:pl-[5vw]">
              <h1
                style={{ "--chars": longest } as CSSProperties}
                className="text-[length:min(calc(140vw/var(--chars)),3rem)] leading-[1.08] font-normal tracking-tight whitespace-nowrap lg:text-[length:calc(58vw/var(--chars))]"
              >
                <span className="block">{title[0]}</span> <span className="block text-tan">{title[1]}</span>
              </h1>
              <p className="mt-4 max-w-[46ch] xl:text-lg">{intro}</p>
            </div>
          </div>
        </div>
        <div className="bg-white px-5 py-12 sm:px-8 lg:px-[5vw] lg:py-20">{children}</div>
      </section>
      <section className="bg-ink px-5 py-12 text-white sm:px-8 lg:px-[5vw] lg:py-16">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
          <h2 className="lg:text-[3vw]">{notesTitle}</h2>
          {notesLink}
        </div>
        <ul className="reveal-group mt-7 grid gap-x-[3vw] lg:mt-10 lg:grid-cols-3">
          {notes.map((note) => (
            <li key={note} className="flex gap-4 border-t border-white/30 py-5 xl:text-lg">
              <Icon name="check" className="mt-1 size-5 shrink-0 text-tan" />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
