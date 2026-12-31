import { Fragment, type ReactNode } from "react";
import { Photo } from "@/components/ui/photo";

/** Splits text at the space nearest its middle, preferring a break after punctuation. */
export function twoLines(text: string): string[] {
  const middle = text.length / 2;
  const breaks = [...text.matchAll(/ /g)].map((match) => {
    const afterPunctuation = /[,.:;?!]/.test(text[match.index - 1] ?? "");
    return { at: match.index, cost: Math.abs(match.index - middle) - (afterPunctuation ? 5 : 0) };
  });
  if (!breaks.length) return [text];
  const { at } = breaks.reduce((best, next) => (next.cost < best.cost ? next : best));
  return [text.slice(0, at), text.slice(at + 1)];
}

/** Sized from the longest line, so each line fits its column. Needs a container around it. */
function HeroHeading({ title }: { title: string | [string, string] }) {
  const lines = typeof title === "string" ? twoLines(title.trim()) : title;
  const longest = Math.max(...lines.map((line) => line.length));

  return (
    <h1 style={{ fontSize: `clamp(1.4rem, ${(148 / longest).toFixed(2)}cqi, 4.25rem)` }}>
      {lines.map((line, i) => (
        <span key={line} className="hero-line block">
          {line.split(" ").map((word, j) => (
            <Fragment key={j}>
              {/* Words rise one after another, the second line following the first. */}
              <span className="inline-block" style={{ animationDelay: `${0.1 + i * 0.3 + j * 0.09}s` }}>
                {word}
              </span>{" "}
            </Fragment>
          ))}
        </span>
      ))}
    </h1>
  );
}

/** The opening of the smaller pages, such as booking and payment: a two-line heading beside a photo. On phones and tablets the photo is on top. */
export function PageHero({
  title,
  intro,
  image,
  position,
  children,
}: {
  /** Two lines, or one text that is split in two automatically. */
  title: string | [string, string];
  intro: string;
  image: { src: string; alt: string };
  position?: string;
  children?: ReactNode;
}) {
  return (
    <section className="grid grid-cols-1 bg-crimson text-white lg:grid-cols-2">
      <div className="px-5 py-12 lg:self-center lg:px-12">
        <div className="hero-copy hero-words @container mx-auto max-w-2xl text-center">
          <HeroHeading title={title} />
          <p className="mx-auto mt-5 max-w-[50ch] text-lg text-balance">{intro}</p>
          {children && <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>}
        </div>
      </div>
      <Photo
        {...image}
        position={position}
        preload
        className="hero-photo aspect-[7/5] w-full max-lg:order-first lg:self-stretch"
      />
    </section>
  );
}
