import type { ReactNode } from "react";
import { PhoneText } from "./phone-text";
import { Icon, type IconName } from "./icon";

const SIZES = {
  small: { tile: "size-9 rounded-lg md:size-11", icon: "size-5" },
  medium: { tile: "size-14 rounded-xl", icon: "size-6" },
};

/** A white icon on a softly raised crimson tile: small beside headings, medium beside steps and figures. */
export function IconTile({ icon, size = "small" }: { icon: IconName; size?: keyof typeof SIZES }) {
  return (
    <span
      className={`tile-3d grid shrink-0 place-items-center text-white ${SIZES[size].tile}`}
    >
      <Icon name={icon} className={SIZES[size].icon} />
    </span>
  );
}

/**
 * A heading's text on one line with its raised icon. Goes inside the h1, h2 or h3.
 * `short` is the wording for phones, where the full heading would not fit on one line.
 * The icon and text are one row, centered on each other. The row itself follows the heading's text alignment.
 */
export function TileLabel({
  icon,
  center,
  short,
  children,
}: {
  icon: IconName;
  center?: boolean;
  short?: string;
  children: ReactNode;
}) {
  return (
    <span className={`inline-flex max-w-full items-center gap-2.5 align-top ${center ? "" : "md:gap-3.5"}`}>
      {/* Besley's capitals sit slightly below the middle of their line, so the icon moves down to match. */}
      <span className="shrink-0 translate-y-[0.0375em]">
        <IconTile icon={icon} />
      </span>
      <span className="min-w-0">{short ? <PhoneText short={short}>{children}</PhoneText> : children}</span>
    </span>
  );
}
