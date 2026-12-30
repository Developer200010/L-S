import type { Metadata } from "next";
import Link from "next/link";
import { FormsList } from "@/components/site/forms-list";
import { PageHero } from "@/components/site/page-hero";
import { Icon, type IconName } from "@/components/ui/icon";
import { IconTile, TileLabel } from "@/components/ui/icon-tile";
import { PhoneText } from "@/components/ui/phone-text";
import { Photo } from "@/components/ui/photo";
import { getContent, photo } from "@/server/services/content";

export const metadata: Metadata = {
  title: "2026 tax season: tax preparation in Atlanta",
  description:
    "Get ready to file your 2026 tax return with Lamon & Son in Atlanta. What changed, what to bring and how to book.",
  alternates: { canonical: "/tax-season" },
};

const CHANGES: [string, string, IconName][] = [
  ["$16,100", "Standard deduction for single filers. $32,200 for married couples filing jointly and $24,150 for heads of household.", "receipt"],
  ["$2,200", "Child Tax Credit for each qualifying child under 17, with up to $1,700 refundable.", "people"],
  ["$25,000", "The most you may deduct in qualified tips. Income limits apply.", "cash"],
  ["$6,000", "Extra deduction for each eligible taxpayer 65 or older. Income limits apply.", "heart"],
];

export default async function TaxSeasonPage() {
  const content = await getContent();
  return (
    <>
      <PageHero
        title={["Get ready for the", "2026 tax season"]}
        intro="Your 2026 return and any tax you owe are due April 15, 2027. Book early and give yourself time to find that one missing form."
        image={photo(content, "family")}
      >
        <Link href="/book?service=tax-preparation" className="btn btn-light">
          <Icon name="calendarCheck" />
          Book tax preparation
        </Link>
        <Link href="/necessary-forms" className="btn btn-line">
          <Icon name="checklist" />
          See what to bring
        </Link>
      </PageHero>
      <section className="band">
        <div className="wrap">
          <h2 className="max-md:text-center">What changed this year</h2>
          <dl className="reveal-group mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {CHANGES.map(([figure, text, icon]) => (
              <div key={figure} className="max-md:text-center">
                <dt className="flex items-center gap-4 max-md:justify-center font-display text-4xl font-semibold text-crimson">
                  <IconTile icon={icon} size="medium" />
                  {figure}
                </dt>
                <dd className="mt-4 max-w-[50ch] max-md:mx-auto">{text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 max-md:text-center">
            <Link href="/cover-letter" className="link">
              Read the full letter for this season
            </Link>
          </p>
        </div>
      </section>
      <section className="bg-ink text-white lg:grid lg:grid-cols-2">
        <div className="reveal mx-auto w-[min(100%-2.5rem,38rem)] py-14 lg:mr-0 lg:ml-auto lg:py-20 lg:pr-14">
          <h2 className="max-md:text-center">
            <PhoneText short="Before you come in">Do this before you come in</PhoneText>
          </h2>
          <ol className="mt-6 space-y-5 text-lg">
            <li className="flex gap-4">
              <Icon name="search" className="mt-1 size-6 text-tan" />
              <span>
              Log in to your IRS account through ID.me, or call the Treasury Offset Program at{" "}
              <a className="font-semibold underline underline-offset-4" href="tel:+18003043107">
                1 (800) 304-3107
              </a>
              , to check for debts that could reduce your refund.
              </span>
            </li>
            <li className="flex gap-4">
              <Icon name="upload" className="mt-1 size-6 text-tan" />
              Gather your forms and send them through our Upload documents page.
            </li>
            <li className="flex gap-4">
              <Icon name="card" className="mt-1 size-6 text-tan" />
              Pay the ${content.processingFee} processing fee so we can file as soon as you approve.
            </li>
          </ol>
        </div>
        <Photo {...photo(content, "tax-deadline")} className="h-72 sm:h-96 lg:h-auto" />
      </section>
      <section className="band bg-sand">
        <div className="wrap">
          <h2 className="mb-8 max-md:text-center">
            <TileLabel icon="checklist" short="Most needed forms">Most people need these</TileLabel>
          </h2>
          <FormsList list={content.formsList} limit={6} />
          <div className="mt-8 flex flex-wrap gap-3 max-md:justify-center">
            <Link href="/necessary-forms" className="btn">
              <Icon name="checklist" />
              See the full checklist
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
