import type { Metadata } from "next";
import Link from "next/link";
import { Prose } from "@/components/site/prose";
import { Icon, IconLabel, SERVICE_ICONS } from "@/components/ui/icon";
import { TileLabel } from "@/components/ui/icon-tile";
import { PhoneText } from "@/components/ui/phone-text";
import { Photo } from "@/components/ui/photo";
import { getContent, photo } from "@/server/services/content";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Lamon & Son, Inc. is a family-run tax and business services company in Atlanta, led by tax specialist advisor Cedrick Edwards Jr.",
  alternates: { canonical: "/about" },
};

const WORK = [
  {
    title: "Tax preparation",
    short: "Tax preparation",
    text: "We prepare and file returns for individuals and the self-employed, including past years.",
    href: "/services#tax-preparation",
    icon: SERVICE_ICONS["tax-preparation"],
  },
  {
    title: "Tax and financial consultations",
    short: "Tax consultations",
    text: "We explain IRS letters, what you may owe and how to plan for the year ahead.",
    href: "/services#tax-consultation",
    icon: SERVICE_ICONS["tax-consultation"],
  },
  {
    title: "Business formation",
    short: "Business formation",
    text: "We help clients choose a structure, set up an LLC and get an EIN, their business tax number.",
    href: "/services#business-formation",
    icon: SERVICE_ICONS["business-formation"],
  },
];

export default async function AboutPage() {
  const content = await getContent();
  return (
    <>
      {/* On phones and tablets the painting is on top. On large screens it overlaps the crimson band. */}
      <div className="flex flex-col">
        <section className="bg-crimson text-white">
          <div className="hero-copy wrap py-12 lg:pt-20 lg:pb-64">
            <h1 className="text-center max-sm:text-[clamp(1.25rem,6.2vw,2rem)]">About Lamon &amp; Son, Inc.</h1>
            <p className="mx-auto mt-5 max-w-[56ch] text-center text-lg text-balance">
              A family-run tax and business services company in Atlanta, Georgia, helping people and small
              businesses file, plan and grow.
            </p>
          </div>
        </section>
        <section className="wrap max-lg:order-first max-lg:w-full lg:-mt-48">
          <Photo {...photo(content, "painting")} preload className="aspect-[7/5] lg:rounded-md" sizes="(min-width: 1280px) 76rem, 100vw" />
        </section>
      </div>
      <section className="wrap pt-16 lg:pt-24">
        <h2 className="text-center">What we do</h2>
        <div className="reveal-group mt-12 grid gap-x-8 gap-y-12 md:grid-cols-3">
          {WORK.map(({ title, short, text, href, icon }) => (
            <div key={title} className="flex flex-col items-center text-center">
              <h3>
                <TileLabel icon={icon} center short={short}>
                  {title}
                </TileLabel>
              </h3>
              <p className="mt-4 mb-3 max-w-[34ch] text-balance">{text}</p>
              <Link href={href} className="link mt-auto">
                Learn more
              </Link>
            </div>
          ))}
        </div>
        <p className="reveal mx-auto mt-12 max-w-[62ch] text-center text-lg text-balance">
          We work with families, self-employed and 1099 workers, new business owners, retirees and
          people catching up on past taxes, at our Atlanta office or online.
        </p>
      </section>
      <section className="band">
        <div className="wrap grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <div className="reveal text-lg">
            <h2 className="mb-6">
              <IconLabel icon="book">Our story</IconLabel>
            </h2>
            <Prose text={content.aboutStory} />
          </div>
          <blockquote className="reveal self-start rounded-md bg-sand p-7">
            <Icon name="quote" className="mb-4 size-9 text-crimson" />
            <Prose text={content.gratitude} />
            <footer className="mt-6">
              <strong className="block font-display text-xl">Cedrick Edwards Jr.</strong>
              Tax Specialist Advisor
            </footer>
          </blockquote>
        </div>
      </section>
      <section className="bg-ink text-white">
        <div className="wrap flex flex-wrap items-center justify-between gap-6 py-14 max-md:justify-center max-md:text-center">
          <h2>
            <PhoneText short="New here? Welcome.">New here? Welcome to the family.</PhoneText>
          </h2>
          <Link href="/book" className="btn btn-light">
            <Icon name="calendarCheck" />
            Book an appointment
          </Link>
        </div>
      </section>
    </>
  );
}
