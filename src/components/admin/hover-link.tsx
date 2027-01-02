"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

/** A link for long lists. Loads its page ahead once someone points at it, rather than for every row at once. */
export function HoverLink(props: Omit<ComponentProps<typeof Link>, "prefetch">) {
  const [wanted, setWanted] = useState(false);
  const want = () => setWanted(true);
  return <Link {...props} prefetch={wanted ? null : false} onMouseEnter={want} onFocus={want} onTouchStart={want} />;
}
