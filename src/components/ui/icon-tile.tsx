import type { ReactNode } from "react";
import { PhoneText } from "./phone-text";
import { Icon, type IconName } from "./icon";

const SIZES = {
  small: { tile: "size-9 rounded-lg md:size-11", icon: "size-5" },
  medium: { tile: "size-14 rounded-xl", icon: "size-6" },
  large: { tile: "size-20 rounded-2xl [--tile-edge:6px]", icon: "size-9" },
};

/** A white icon on a raised crimson tile: small beside headings, medium beside figures, large on its own. */
export function IconTile({ icon, size = "small" }: { icon: IconName; size?: keyof typeof SIZES }) {
  return (
    <span
      className={`tile-3d grid shrink-0 place-items-center text-white ${SIZES[size].tile}`}
    >
      <Icon name={icon} className={`drop-shadow-[0_2px_1px_rgb(0_0_0/0.35)] ${SIZES[size].icon}`} />
    </span>
  );
}

/**
 * A heading's text on one line with its raised icon. Goes inside the h1, h2 or h3.
 * `short` is the wording for phones, where the full heading would not fit on one line.
 * On phones, and wherever it is centered, the icon is part of the text, so a heading that wraps stays centered.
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
    <span className={center ? "" : "md:flex md:items-center md:gap-3.5"}>
      <span className={`mr-2.5 inline-block align-middle ${center ? "" : "md:mr-0"}`}>
        <IconTile icon={icon} />
      </span>
      <span className="min-w-0">{short ? <PhoneText short={short}>{children}</PhoneText> : children}</span>
    </span>
  );
}
