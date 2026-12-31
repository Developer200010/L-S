import Image from "next/image";
import Link from "next/link";
import { groupHours } from "@/components/site/hours";
import { Logo } from "@/components/ui/logo";
import { cormorant, oswald } from "@/lib/fonts";
import { NAV, SITE_NAME, telHref } from "@/lib/site";
import type { SiteContent } from "@/server/services/default-content";

const CLIENT_LINKS = [
  { href: "/upload-documents", label: "Upload documents" },
  { href: "/pay", label: "Pay processing fee" },
  { href: "/cover-letter", label: "Informational letter" },
];

/** Everything on a center line in a classic serif, with links in tall capitals and the company name across the whole width. */
export function Footer({ content }: { content: SiteContent }) {
  return (
    <footer className="overflow-hidden bg-crimson-deep text-center text-white">
      <div className={`${cormorant.className} flex flex-col items-center px-5 pt-14 pb-12 sm:px-8 lg:px-[4vw] lg:pt-12 lg:pb-10`}>
        <Link href="/" aria-label={`${SITE_NAME} home`} className="inline-block">
          <Logo light initials />
        </Link>
        <a
          href={telHref(content.phone)}
          className="mt-6 text-[13vw] leading-none font-medium whitespace-nowrap text-tan transition-colors hover:text-white sm:text-7xl lg:text-[5vw]"
        >
          {content.phone}
        </a>
        <address className="mt-4 space-y-1 text-2xl not-italic">
          <p className="text-balance">{content.address}</p>
          {content.contactEmail && (
            <a href={`mailto:${content.contactEmail}`} className="block wrap-anywhere underline underline-offset-4 hover:text-tan">
              {content.contactEmail}
            </a>
          )}
        </address>

        <nav aria-label="Explore" className="mt-8 w-full border-y border-tan/50 py-4">
          <ul className={`${oswald.className} flex flex-wrap justify-center gap-x-7 gap-y-2 text-xl tracking-wide uppercase lg:gap-x-[3.2vw] lg:text-2xl`}>
            {NAV.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-block py-1 transition-colors hover:text-tan">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <h2 className="sr-only">Office hours</h2>
        <dl className="mt-7 flex flex-wrap justify-center gap-x-12 gap-y-4 text-xl lg:text-2xl">
          {groupHours(content.hours).map((group) => (
            <div key={group.label}>
              <dt className="font-semibold text-tan">{group.label}</dt>
              <dd>{group.text}</dd>
            </div>
          ))}
        </dl>
        <nav aria-label="For clients" className="mt-7">
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-xl">
            {CLIENT_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-block py-1 underline decoration-tan underline-offset-4 hover:text-tan">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Decoration: the name is already in the logo link and the copyright line. */}
      <p
        aria-hidden="true"
        className={`${oswald.className} border-t border-tan/50 py-[1vw] text-[12vw] leading-[1.15] font-bold whitespace-nowrap text-tan uppercase lg:text-[8vw]`}
      >
        Lamon &amp; Son
      </p>

      <div className="flex flex-col flex-wrap items-center justify-center gap-x-8 gap-y-4 border-t border-tan/50 px-5 py-6 text-base sm:px-8 md:flex-row md:justify-between lg:px-[4vw]">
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
    </footer>
  );
}
