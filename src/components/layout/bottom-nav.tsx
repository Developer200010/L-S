"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LinkIcon } from "@/components/admin/link-icon";
import type { IconName } from "@/components/ui/icon";

type Item = { href: string; label: string; icon: IconName };

const SITE_ITEMS: Item[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/services", label: "Services", icon: "briefcase" },
  { href: "/book", label: "Book", icon: "calendarCheck" },
  { href: "/upload-documents", label: "Upload", icon: "upload" },
  { href: "/contact", label: "Contact", icon: "message" },
];

const ADMIN_ITEMS: Item[] = [
  { href: "/admin", label: "Overview", icon: "overview" },
  { href: "/admin/bookings", label: "Bookings", icon: "calendar" },
  { href: "/admin/clients", label: "Clients", icon: "people" },
  { href: "/admin/payments", label: "Payments", icon: "card" },
  { href: "/admin/messages", label: "Messages", icon: "message" },
];

/** Five main links along the bottom of phones and tablets. Like the desktop menu, the current page is crimson. */
export function BottomNav({ admin }: { admin?: boolean }) {
  const pathname = usePathname();
  const items = admin ? ADMIN_ITEMS : SITE_ITEMS;
  // The two home pages match exactly. The others also match the pages below them.
  const isCurrent = (href: string) =>
    href === items[0].href ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <nav
      aria-label="Quick links"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-white/15 bg-ink pb-[env(safe-area-inset-bottom)] text-white lg:hidden"
    >
      {/* No fixed height: the bar grows with its text, so labels are never cut off. */}
      <ul className="mx-auto grid max-w-xl grid-cols-5 gap-1 p-1.5">
        {items.map((item) => (
          <li key={item.href} className="min-w-0">
            <Link
              href={item.href}
              aria-current={isCurrent(item.href) ? "page" : undefined}
              className="group flex flex-col items-center gap-1 rounded-xl py-2 text-[0.8125rem] leading-snug font-semibold whitespace-nowrap transition-colors aria-[current=page]:bg-crimson"
            >
              <LinkIcon name={item.icon} className="size-6 text-tan group-aria-[current=page]:text-white" />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
