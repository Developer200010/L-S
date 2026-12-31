import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import { PhoneText } from "@/components/ui/phone-text";
import { Photo } from "@/components/ui/photo";

/** The section colors, with the accent and button that can be read on each. */
export const TONES = {
  crimson: { section: "bg-crimson text-white", accent: "text-tan", button: "btn-light" },
  ink: { section: "bg-ink text-white", accent: "text-tan", button: "btn-light" },
  sand: { section: "bg-sand text-ink", accent: "text-crimson", button: "" },
};

/**
 * A full-width photo with a strip of details below it. A block in the strip's color rises over the photo's lower left corner with the title.
 * Choose photos with the subject on the right.
 */
export function PhotoSection({
  id,
  tone,
  image,
  position,
  icon,
  title,
  short = title,
  intro,
  lined = false,
  children,
}: {
  id?: string;
  tone: keyof typeof TONES;
  image: { src: string; alt: string };
  position?: string;
  icon?: IconName;
  title: string;
  /** The title on phones, short enough for one line. */
  short?: string;
  /** Sits under the title. */
  intro?: ReactNode;
  /** A black line on top, for a section that follows another photo. */
  lined?: boolean;
  children: ReactNode;
}) {
  const { section, accent } = TONES[tone];
  return (
    <section id={id} className={`${section} ${lined ? "border-t-8 border-black lg:border-t-12" : ""}`}>
      <div className="relative">
        <Photo
          {...image}
          position={position}
          sizes="100vw"
          className="aspect-[3/2] sm:aspect-[9/4] lg:aspect-auto lg:h-[clamp(27rem,38vw,46rem)]"
        />
        <div
          className={`relative -mt-14 mr-8 px-5 pt-6 sm:mr-[20vw] sm:px-8 lg:absolute lg:-bottom-px lg:left-0 lg:mt-0 lg:mr-0 lg:w-[48vw] lg:pt-8 lg:pr-[3vw] lg:pl-[5vw] ${section}`}
        >
          <h2 className="flex items-center gap-3 text-2xl sm:text-3xl lg:gap-4 lg:text-[2vw] lg:whitespace-nowrap">
            {icon && <Icon name={icon} className={`size-[1.15em] shrink-0 ${accent}`} />}
            <span>
              <PhoneText short={short}>{title}</PhoneText>
            </span>
          </h2>
          {intro}
        </div>
      </div>
      <div className="px-5 pt-6 pb-10 sm:px-8 lg:px-[5vw] lg:pt-7 lg:pb-12">{children}</div>
    </section>
  );
}
