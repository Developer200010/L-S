import { Children, type CSSProperties, type ReactNode } from "react";
import { HeroVideo } from "@/components/site/hero-video";
import { Photo } from "@/components/ui/photo";
import { twoLines } from "@/lib/two-lines";

/**
 * A page opening laid out like a magazine spread: an oversized headline over a full-width photo.
 * The text is centred top to bottom on large screens, and along the bottom on phones and tablets.
 * Write the title as two lines, the first longer. Choose photos with the subject on the right.
 * If there is a video, it plays over the photo.
 */
export function EditorialHero({
  title,
  oneLine = false,
  titleSize = { phone: oneLine ? 168 : 153.6, desktop: 88 },
  bottomCenter = false,
  intro,
  image,
  position = "center",
  video,
  shade = true,
  darkText = false,
  ruled = false,
  high = false,
  tall = false,
  fill,
  spread = false,
  darkBottom = false,
  children,
}: {
  /** Two lines, or one text that is split in two automatically. */
  title: string | [string, string];
  /** Puts the whole title on a single line. A title given as two lines still uses both on phones, so it stays large enough there. */
  oneLine?: boolean;
  /** Higher numbers make a larger title. Check that it still fits its line and stops before the subject. */
  titleSize?: { phone: number; desktop: number };
  /** Puts the text and buttons at the bottom center on every screen. */
  bottomCenter?: boolean;
  intro?: string;
  image: { src: string; alt: string };
  /** Keeps the subject in view when the sides, or the top and bottom, are cropped. */
  position?: string;
  /** The small version is for phones and tablets. */
  video?: { src: string; smallSrc: string };
  /** Darkens the side the text is on. Without it, the picture is fully clear and the text is all white with a soft shadow. */
  shade?: boolean;
  /** For very bright photos shown without shade. Phones get a white fade behind the text, as it sits over the subject there.
   * "phones" is for dim photos: dark text on the white part of phones and tablets, white text over the photo on large screens. */
  darkText?: boolean | "phones";
  /** Sets the title between a thick and a thin line, with the introduction and a single button side by side under it on wide screens. Sits closer to the left edge than the page content, and is centered on phones and tablets. */
  ruled?: boolean;
  /** For photos with the subject lower down. Large screens show the text near the top; phones and tablets show the photo above the text. */
  high?: boolean;
  /** A little taller than the other page openings. "screen" fills exactly the space under the header, on large screens only. */
  tall?: boolean | "screen";
  /** The title again as short lines, the second group in crimson. They are set very large, to fill the space beside the subject.
   * On phones and tablets the second group is a single line. Make each line longer than the one above it, for a pyramid shape. */
  fill?: [string[], string[]];
  /** With `fill`: the introduction and buttons move to the bottom on large screens. For photos that are empty all the way down. */
  spread?: boolean;
  /** With `spread`: the photo is dark along the bottom, so the introduction there is white on large screens. */
  darkBottom?: boolean;
  children?: ReactNode;
}) {
  const lines = typeof title !== "string" ? title : oneLine ? [title.trim()] : twoLines(title.trim());
  // At least 16, so a very short title does not become huge.
  const longest = Math.max(16, ...(oneLine ? [lines.join(" ")] : lines).map((line) => line.length));
  // On phones, a two-part title takes two lines sized from the longer part.
  const stacked = oneLine && lines.length === 2;
  const longestPart = Math.max(16, ...lines.map((line) => line.length));
  const whiteOnLarge = darkText === "phones";
  // Two buttons are too wide to sit beside the introduction without reaching the subject.
  const sideBySide = !spread && ruled && Children.count(children) === 1;

  return (
    <section
      className={`relative isolate flex flex-col justify-end overflow-hidden ${tall === "screen" ? "min-h-[42rem] lg:min-h-[max(34rem,calc(100svh-9.5rem))]" : tall ? `${spread ? "min-h-[50rem]" : "min-h-[46rem]"} lg:min-h-[min(54rem,calc(100svh-4rem))]` : "min-h-[42rem] lg:min-h-[min(48rem,calc(100svh-9.5rem))]"} ${whiteOnLarge ? "bg-white text-ink lg:text-white" : darkText ? "bg-white text-ink" : "bg-ink text-white"} ${bottomCenter ? "" : high ? "lg:justify-start" : "lg:justify-center"}`}
    >
      <div className={`absolute -z-20 ${high ? "inset-x-0 top-0 h-3/5 lg:h-full" : "inset-0"}`}>
        <Photo
          {...image}
          position={position}
          sizes="(min-width: 1024px) 100vw, 160vw"
          preload
          className="hero-photo size-full bg-ink!"
        />
      </div>
      {video && <HeroVideo {...video} position={position} />}
      {darkText && (
        <div
          className={`absolute inset-0 -z-10 bg-linear-to-t from-white from-40% to-transparent lg:hidden ${whiteOnLarge ? "via-white/90" : "via-white/85"} ${high ? (whiteOnLarge ? "via-55% to-66%" : "via-50% to-62%") : "via-55% to-75%"}`}
        />
      )}
      {shade && (
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink from-35% via-ink/75 via-55% to-transparent to-80% lg:bg-linear-to-r lg:from-ink/95 lg:from-10% lg:via-ink/80 lg:via-50% lg:to-transparent lg:to-72%" />
      )}

      <div
        className={`wrap ${spread ? "lg:flex lg:flex-1 lg:flex-col" : ""} ${spread && Children.count(children) > 1 ? "pt-80" : "pt-64"} ${spread ? "sm:pt-[26rem]" : ""} pb-10 sm:pb-14 ${ruled ? "lg:ml-10" : ""} ${bottomCenter ? `text-center lg:pt-20 lg:pb-20` : spread ? "lg:pt-10 lg:pb-12" : high ? "lg:pt-14 lg:pb-20" : "lg:py-20"} ${whiteOnLarge ? "lg:[text-shadow:0_1px_3px_rgb(0_0_0/0.75),0_2px_18px_rgb(0_0_0/0.6)]" : shade || darkText ? "" : "[text-shadow:0_1px_3px_rgb(0_0_0/0.75),0_2px_18px_rgb(0_0_0/0.6)]"}`}
      >
        <div className={`hero-copy ${spread ? "lg:flex lg:flex-1 lg:flex-col" : ""} ${ruled ? "max-lg:text-center lg:w-fit" : ""} ${sideBySide ? "xl:grid xl:grid-cols-[1fr_auto] xl:items-center xl:gap-x-10" : ""}`}>
          {/* Sized from the screen and the longest line, so the headline stops short of the subject in the photo. */}
          {fill ? (
            <h1
              // The whole second group is one line on phones, so the title shrinks if that line is long.
              style={{ "--base": fill[1].join(" ").length } as CSSProperties}
              className={`border-t-4 border-b ${whiteOnLarge ? "border-t-crimson border-b-ink/40 lg:border-t-tan lg:border-b-white/40" : "border-t-crimson border-b-ink/40"} pt-5 pb-6 text-[length:min(11.5vw,calc(172vw/var(--base)))] leading-[1.08] font-normal tracking-tight whitespace-nowrap sm:text-[8vw] xl:col-span-2 lg:pt-6 lg:pb-8 lg:text-[min(7.2vw,13svh,7.5rem)]`}
            >
              {fill.map((group, i) => (
                <span key={i} className={i ? `max-lg:block text-crimson ${whiteOnLarge ? "lg:text-tan" : ""}` : ""}>
                  {group.map((line) => (
                    <span key={line} className={i ? "lg:block" : "block"}>
                      {line}{" "}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
          ) : (
            <h1
              style={{ "--chars": longest, "--part": longestPart, "--phone": titleSize.phone, "--desktop": titleSize.desktop } as CSSProperties}
              className={`${ruled ? `border-t-4 border-b ${whiteOnLarge ? "border-t-crimson border-b-ink/40 lg:border-t-tan lg:border-b-white/40" : darkText ? "border-t-crimson border-b-ink/40" : "border-t-tan border-b-white/40"} pt-5 pb-6 lg:pt-7 lg:pb-8 xl:col-span-2` : ""} ${stacked ? "text-[length:calc(153.6vw/var(--part))] sm:text-[length:min(calc(var(--phone)*1vw/var(--chars)),calc(var(--desktop)*1rem/var(--chars)))]" : "text-[length:min(calc(var(--phone)*1vw/var(--chars)),calc(var(--desktop)*1rem/var(--chars)))]"} leading-[1.02] font-normal tracking-tight lg:text-[length:min(calc(var(--desktop)*1vw/var(--chars)),calc(var(--desktop)*1rem/var(--chars)))]`}
            >
              <span className={stacked ? "block sm:inline" : "block"}>{lines[0]}</span>{" "}
              {lines[1] && <span className={`${stacked ? "block sm:inline" : "block"} ${whiteOnLarge ? "text-crimson lg:text-white" : darkText ? "text-crimson" : shade ? "text-tan" : ""}`}>{lines[1]}</span>}
            </h1>
          )}
          {intro && (
            <p
              className={`mt-6 ${ruled ? "max-lg:mx-auto" : ""} ${spread ? `lg:mt-auto lg:max-w-[24ch] xl:max-w-[38ch] lg:pt-8 ${darkBottom ? "lg:text-white" : ""}` : ""} text-lg text-wrap lg:text-xl lg:leading-relaxed ${sideBySide ? (fill ? "max-w-[44ch]" : "max-w-[36ch]") : ruled ? "max-w-[46ch]" : "max-w-[46ch] border-l-2 pl-5 lg:mt-8 lg:pl-6"} ${darkText ? "border-crimson" : "border-tan text-white/90"}`}
            >
              {intro}
            </p>
          )}
          {children && (
            <div className={`mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:gap-4 ${bottomCenter ? "sm:justify-center" : sideBySide ? "sm:max-lg:justify-center xl:mt-6" : ruled ? "sm:max-lg:justify-center" : "lg:mt-10"}`}>{children}</div>
          )}
        </div>
      </div>
    </section>
  );
}
