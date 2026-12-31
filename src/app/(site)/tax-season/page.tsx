import type { Metadata } from "next";
import Link from "next/link";
import { FormsList } from "@/components/site/forms-list";
import { EditorialHero } from "@/components/site/editorial-hero";
import { PhotoSection } from "@/components/site/photo-section";
import { Icon, type IconName } from "@/components/ui/icon";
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
      <EditorialHero
        shade={false}
        darkText
        high
        tall
        ruled
        oneLine
        title={["Simple, early filing", "for the tax season"]}
        fill={[["Simple,", "early filing"], ["for the tax", "season"]]}
        spread
        intro="Your 2026 return and any tax you owe are due April 15, 2027. Book early to avoid the last-minute rush."
        image={photo(content, "tax-season-hero")}
        position="70% 30%"
      >
        <Link href="/book?service=tax-preparation" className="btn">
          <Icon name="calendarCheck" />
          Book tax preparation
        </Link>
        <Link href="/necessary-forms" className="btn btn-line">
          <Icon name="checklist" />
          See what to bring
        </Link>
      </EditorialHero>
      <PhotoSection
        lined
        tone="crimson"
        image={photo(content, "tax-changes")}
        position="50% 15%"
        title="What changed this year"
      >
        <dl className="reveal-group grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
          {CHANGES.map(([figure, text, icon]) => (
            <div key={figure} className="border-t border-current/30 py-4">
              <dt className="flex items-center gap-3 font-display text-3xl font-semibold text-tan lg:text-[2.6vw]">
                <Icon name={icon} className="size-[0.8em] shrink-0" />
                {figure}
              </dt>
              <dd className="mt-2">{text}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4">
          <Link href="/cover-letter" className="font-semibold underline decoration-2 underline-offset-4 hover:text-tan">
            Read the full letter for this season
          </Link>
        </p>
      </PhotoSection>
      <PhotoSection
        tone="ink"
        image={photo(content, "tax-deadline")}
        position="50% 20%"
        icon="calendarCheck"
        title="Do this before you come in"
        short="Before you come in"
      >
        <ol className="reveal-group grid gap-x-10 lg:grid-cols-3">
          <li className="flex gap-4 border-t border-current/30 py-4">
            <Icon name="search" className="mt-1 size-6 shrink-0 text-tan" />
            <span>
              Log in to your IRS account through ID.me, or call the Treasury Offset Program at{" "}
              <a className="font-semibold whitespace-nowrap underline underline-offset-4" href="tel:+18003043107">
                1 (800) 304-3107
              </a>
              , to check for debts that could reduce your refund.
            </span>
          </li>
          <li className="flex gap-4 border-t border-current/30 py-4">
            <Icon name="upload" className="mt-1 size-6 shrink-0 text-tan" />
            <span>Gather your forms and send them through our Upload documents page.</span>
          </li>
          <li className="flex gap-4 border-t border-current/30 py-4">
            <Icon name="card" className="mt-1 size-6 shrink-0 text-tan" />
            <span>Pay the ${content.processingFee} processing fee so we can file as soon as you approve.</span>
          </li>
        </ol>
      </PhotoSection>
      <PhotoSection
        tone="sand"
        image={photo(content, "tax-checklist")}
        position="50% 0%"
        icon="checklist"
        title="Most people need these"
        short="Most needed forms"
      >
        <FormsList list={content.formsList} limit={6} columns="sm:grid-cols-2 lg:grid-cols-3" />
        <Link href="/necessary-forms" className="btn mt-5">
          <Icon name="checklist" />
          See the full checklist
        </Link>
      </PhotoSection>
    </>
  );
}
