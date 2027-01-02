"use client";

import { useLinkStatus } from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";

/** A link's icon, which spins from the click until the next page starts to show. Goes inside a Link. */
export function LinkIcon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  const { pending } = useLinkStatus();
  return pending ? (
    <span aria-hidden="true" className={`shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} />
  ) : (
    <Icon name={name} className={className} />
  );
}
