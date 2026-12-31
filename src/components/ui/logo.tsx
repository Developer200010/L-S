import Image from "next/image";
import { bodoni } from "@/lib/fonts";

/** A drawing of the father and son from the client's family painting, beside the company name. */
export function Logo({
  light = false,
  compact = false,
  initials = false,
}: {
  light?: boolean;
  compact?: boolean;
  /** Shows "L&S" instead of the full name. Give the link around it the full name as its label. */
  initials?: boolean;
}) {
  return (
    <span className={`flex items-center ${compact ? "gap-2.5" : "gap-3"}`}>
      <Image
        src="/brand/lamon-and-son-logo.svg"
        alt=""
        width={64}
        height={64}
        unoptimized
        className={`shrink-0 ${compact ? "size-9" : "size-11 sm:size-12"}`}
      />
      <span className={`leading-none font-bold ${initials ? `${bodoni.className} text-[2rem] whitespace-nowrap` : compact ? "font-display text-lg whitespace-nowrap" : "font-display text-xl min-[400px]:whitespace-nowrap"} ${light ? "text-white" : "text-ink"}`}>
        {initials ? <>L<span className={light ? "text-tan" : "text-crimson"}>&amp;</span>S</> : <>Lamon &amp; Son, Inc.</>}
      </span>
    </span>
  );
}
