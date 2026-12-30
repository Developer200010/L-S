"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, type CSSProperties } from "react";
import { Icon, LINK_ICONS } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { NAV, telHref } from "@/lib/site";

const CLIENT_LINKS = [
  { href: "/upload-documents", label: "Upload documents" },
  { href: "/pay", label: "Pay processing fee" },
];

function LinkIcon({ href, className }: { href: string; className: string }) {
  const name = LINK_ICONS[href];
  return name ? <Icon name={name} className={className} /> : null;
}

/**
 * Two levels on large screens: the logo and contact details, then a dark menu bar that stays in view.
 * Smaller screens get one bar, with a menu that slides in from the left over the whole screen.
 */
export function Header({ phone, address }: { phone: string; address: string }) {
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const closeMenu = () => menu.current?.close();
  const current = (href: string) => (pathname === href ? "page" : undefined);

  const contacts = [
    { icon: "pin", label: "Visit our office", text: address, href: "/contact" },
    { icon: "phone", label: "Call us", text: phone, href: telHref(phone) },
  ] as const;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white shadow-sm lg:static lg:shadow-none">
        <div className="wrap flex h-18 items-center justify-between gap-4 lg:h-24">
          <Link href="/" aria-label="Lamon & Son, Inc. home">
            <Logo initials />
          </Link>

          <div className="hidden items-center gap-8 lg:flex">
            {contacts.map((item) => (
              <a key={item.icon} href={item.href} className="group flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sand text-crimson">
                  <Icon name={item.icon} />
                </span>
                <span className="leading-snug">
                  <span className="block text-sm text-slate">{item.label}</span>
                  <span className="block text-base font-semibold group-hover:underline">{item.text}</span>
                </span>
              </a>
            ))}
            <Link href="/book" className="btn whitespace-nowrap">
              <Icon name="calendarCheck" />
              Book now
            </Link>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <a
              href={telHref(phone)}
              aria-label={`Call ${phone}`}
              className="grid size-12 place-items-center rounded-md bg-sand text-crimson"
            >
              <Icon name="phone" />
            </a>
            <button
              type="button"
              aria-label="Open menu"
              aria-haspopup="dialog"
              className="grid size-12 place-items-center rounded-md bg-ink text-white transition-transform active:scale-90"
              onClick={() => menu.current?.showModal()}
            >
              <Icon name="menu" className="size-6" />
            </button>
          </div>
        </div>

        <dialog
          ref={menu}
          aria-label="Menu"
          className="menu-panel m-0 h-dvh max-h-none w-full max-w-none flex-col bg-ink text-white open:flex"
        >
          <div className="wrap flex h-18 shrink-0 items-center justify-between gap-4">
            <Link href="/" aria-label="Lamon & Son, Inc. home" onClick={closeMenu}>
              <Logo light />
            </Link>
            <button
              type="button"
              aria-label="Close menu"
              className="grid size-12 shrink-0 place-items-center rounded-md bg-white/10 transition-transform active:scale-90"
              onClick={closeMenu}
            >
              <Icon name="close" className="size-6" />
            </button>
          </div>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto overscroll-contain border-t border-white/15">
            <div className="wrap py-3">
              <div className="grid sm:grid-cols-2 sm:gap-x-10">
                {[...NAV, ...CLIENT_LINKS].map((item, i) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMenu}
                    aria-current={current(item.href)}
                    style={{ "--i": i } as CSSProperties}
                    className="menu-item flex items-center gap-4 border-b border-white/15 py-4 text-xl font-medium aria-[current=page]:text-tan"
                  >
                    <LinkIcon href={item.href} className="size-6 text-tan" />
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </nav>
          <div className="wrap shrink-0 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            <Link href="/book" className="btn w-full" onClick={closeMenu}>
              <Icon name="calendarCheck" />
              Book now
            </Link>
          </div>
        </dialog>
      </header>

      {/* The current page's tab is crimson, so it runs into the crimson section below. */}
      <div className="sticky top-0 z-40 hidden bg-ink text-white lg:block">
        <div className="wrap flex h-14 items-stretch justify-between">
          <nav aria-label="Main" className="-ml-3.5 flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current(item.href)}
                className="group flex items-center gap-2 px-3.5 text-base font-medium whitespace-nowrap transition-colors hover:bg-white/10 aria-[current=page]:bg-crimson"
              >
                <LinkIcon href={item.href} className="size-[1.125rem] text-tan group-aria-[current=page]:text-white" />
                {item.label}
              </Link>
            ))}
          </nav>
          <nav aria-label="For clients" className="hidden items-center gap-5 text-base xl:flex">
            {CLIENT_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current(item.href)}
                className="flex items-center gap-2 whitespace-nowrap text-tan underline-offset-4 hover:underline aria-[current=page]:underline"
              >
                <LinkIcon href={item.href} className="size-[1.125rem]" />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}
