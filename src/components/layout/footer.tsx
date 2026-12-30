import Image from "next/image";
import Link from "next/link";
import { groupHours } from "@/components/site/hours";
import { Icon, LINK_ICONS } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { bodoni } from "@/lib/fonts";
import { NAV, telHref } from "@/lib/site";
import type { SiteContent } from "@/server/services/default-content";

const CLIENT_LINKS = [
  { href: "/upload-documents", label: "Upload documents" },
  { href: "/pay", label: "Pay processing fee" },
  { href: "/cover-letter", label: "Informational letter" },
];

const LINK_GROUPS = [
  { title: "Explore", links: NAV },
  { title: "For clients", links: CLIENT_LINKS },
];

export function Footer({ content }: { content: SiteContent }) {
  return (
    <footer className="relative isolate overflow-hidden bg-ink text-white">
      {/* The company name, large behind everything. Decoration only. */}
      <p
        aria-hidden="true"
        className={`${bodoni.className} pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 bg-linear-to-b from-tan/30 to-tan/10 bg-clip-text text-center text-[21vw] leading-[1.1] font-medium tracking-tight text-transparent select-none lg:text-[11vw] lg:whitespace-nowrap`}
      >
        Lamon &amp; Son, Inc.
      </p>

      <div className="wrap flex flex-wrap items-center justify-between gap-6 border-b border-white/20 py-8">
        <Link href="/" aria-label="Lamon & Son, Inc. home">
          <Logo light />
        </Link>
        <Link href="/book" className="btn">
          <Icon name="calendarCheck" />
          Book an appointment
        </Link>
      </div>

      <div className="reveal-group wrap grid grid-cols-2 gap-x-8 gap-y-10 py-12 lg:grid-cols-[1.2fr_1.3fr_0.8fr_1fr] lg:gap-x-12 lg:py-16">
        <div className="col-span-2 sm:col-span-1">
          <h2 className="text-xl">Visit us</h2>
          <address className="mt-4 space-y-3 not-italic">
            <p className="flex gap-3">
              <Icon name="pin" className="mt-1 size-5 text-tan" />
              <span className="max-w-[24ch]">{content.address}</span>
            </p>
            <p className="flex items-center gap-3">
              <Icon name="phone" className="size-5 text-tan" />
              <a href={telHref(content.phone)} className="font-semibold underline underline-offset-4">
                {content.phone}
              </a>
            </p>
            {content.contactEmail && (
              <p className="flex items-center gap-3">
                <Icon name="mail" className="size-5 text-tan" />
                <a href={`mailto:${content.contactEmail}`} className="min-w-0 break-words underline underline-offset-4">
                  {content.contactEmail}
                </a>
              </p>
            )}
          </address>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <h2 className="text-xl">Office hours</h2>
          <dl className="mt-4 space-y-3">
            {groupHours(content.hours).map((group) => (
              <div key={group.label}>
                <dt className="flex items-center gap-3 font-semibold">
                  <Icon name="clock" className="size-5 text-tan" />
                  {group.label}
                </dt>
                <dd className="pl-8 text-white/80">{group.text}</dd>
              </div>
            ))}
          </dl>
        </div>
        {LINK_GROUPS.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2 className="text-xl">{title}</h2>
            <ul className="mt-4 space-y-2.5">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="flex gap-3 underline-offset-4 hover:underline">
                    <Icon name={LINK_ICONS[link.href] ?? "file"} className="mt-1 size-5 text-tan" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-white/20">
        <div className="wrap flex flex-col items-center justify-between gap-4 py-5 text-base md:flex-row">
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-1">
            <p>© {new Date().getFullYear()} Lamon &amp; Son, Inc.</p>
            <Link href="/privacy" className="underline-offset-4 hover:underline">
              Privacy
            </Link>
            <Link href="/terms" className="underline-offset-4 hover:underline">
              Terms
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <p>
              Made with <span aria-label="love">❤️</span> by{" "}
              <a href="https://digitalheroesco.com/" className="font-semibold hover:underline">
                Digital Heroes
              </a>
            </p>
            <a href="https://digitalheroesco.com/" aria-label="Digital Heroes website">
              <Image src="/brand/digital-heroes-dark.webp" alt="Digital Heroes" width={96} height={36} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
