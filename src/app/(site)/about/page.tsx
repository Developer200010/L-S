import type { Metadata } from "next";
import Link from "next/link";
import { Icon, SERVICE_ICONS, type IconName } from "@/components/ui/icon";
import { PhoneText } from "@/components/ui/phone-text";
import { Photo } from "@/components/ui/photo";
import type { PhotoId } from "@/lib/site";
import { getContent, photo } from "@/server/services/content";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Lamon & Son, Inc. is a family-run tax and business services company in Atlanta, led by tax specialist advisor Cedrick Edwards Jr.",
  alternates: { canonical: "/about" },
};

const WORK: { title: string; short: string; text: string; href: string; icon: IconName; photo: PhotoId; position: string }[] = [
  {
    title: "Tax preparation",
    short: "Tax preparation",
    text: "We prepare and file returns for individuals and the self-employed, including past years.",
    href: "/services#tax-preparation",
    icon: SERVICE_ICONS["tax-preparation"],
    photo: "about-preparation",
    position: "72% 50%",
  },
  {
    title: "Tax and financial consultations",
    short: "Tax consultations",
    text: "We explain IRS letters, what you may owe and how to plan for the year ahead.",
    href: "/services#tax-consultation",
    icon: SERVICE_ICONS["tax-consultation"],
    photo: "about-consultation",
    position: "75% 50%",
  },
  {
    title: "Business formation",
    short: "Business formation",
    text: "We help clients choose a structure, set up an LLC and get an EIN, their business tax number.",
    href: "/services#business-formation",
    icon: SERVICE_ICONS["business-formation"],
    photo: "about-business",
    position: "62% 50%",
  },
];

/** Paragraphs are separated by an empty line in the dashboard. */
const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

export default async function AboutPage() {
  const content = await getContent();
  const [opening = "", ...story] = paragraphs(content.aboutStory);
  const [thanks = "", ...more] = paragraphs(content.gratitude);
  return (
    <>
      {/* The title beside the whole painting, which runs off the right edge. On phones and tablets the painting is on top. */}
      <section className="grid bg-sand lg:grid-cols-[1fr_1.4fr] lg:items-stretch">
        <Photo {...photo(content, "painting")} preload className="aspect-[7/5] lg:order-2" sizes="(min-width: 1024px) 60vw, 100vw" />
        <div className="hero-copy flex flex-col justify-center px-5 py-12 sm:px-8 lg:py-10 lg:pr-[3vw] lg:pl-[5vw]">
          <h1 className="border-t-4 border-b border-t-crimson border-b-ink/40 pt-5 pb-6 text-[8.8vw] leading-[1.05] font-normal tracking-tight whitespace-nowrap lg:pt-7 lg:pb-8 lg:text-[3.3vw]">
            <span className="block">About</span> <span className="block text-crimson">Lamon &amp; Son, Inc.</span>
          </h1>
          <p className="mt-6 max-w-[40ch] text-lg xl:text-xl xl:leading-relaxed">
            A family-run tax and business services company in Atlanta, Georgia, helping people and small
            businesses file, plan and grow.
          </p>
        </div>
      </section>

      {/* The story opens in large type across the page and continues in columns. */}
      <section className="bg-white px-5 py-14 sm:px-8 lg:px-[5vw] lg:py-24">
        <h2 className="text-crimson">Our story</h2>
        <p className="reveal mt-5 font-display text-[1.45rem] leading-snug sm:text-3xl sm:leading-snug lg:mt-8 lg:text-[2.5vw] lg:leading-[1.35]">
          {opening}
        </p>
        {story.length > 0 && (
          <div className="reveal-group mt-9 grid gap-x-[5vw] gap-y-6 lg:mt-14 lg:grid-cols-2">
            {story.map((text, i) => (
              <p key={i} className="border-t border-ink/40 pt-5 text-lg xl:text-xl xl:leading-relaxed">
                {text}
              </p>
            ))}
          </div>
        )}
      </section>

      {/* A thank-you in the owner's own words. */}
      <section className="bg-crimson px-5 py-14 text-white sm:px-8 lg:px-[5vw] lg:py-24">
        <blockquote className="grid gap-6 lg:grid-cols-[auto_1fr] lg:gap-[4vw]">
          <Icon name="quote" className="size-14 text-tan lg:size-[8vw]" />
          <div className="reveal">
            <p className="font-display text-[1.45rem] leading-snug sm:text-3xl sm:leading-snug lg:text-[2.3vw] lg:leading-[1.4]">{thanks}</p>
            {more.map((text, i) => (
              <p key={i} className="mt-6 max-w-[70ch] text-lg xl:text-xl xl:leading-relaxed">
                {text}
              </p>
            ))}
            <footer className="mt-8 border-t border-white/40 pt-5">
              <strong className="block font-display text-2xl text-tan">Cedrick Edwards Jr.</strong>
              Tax Specialist Advisor
            </footer>
          </div>
        </blockquote>
      </section>

      {/* Three photos that fill the width, each with its service on a white panel. */}
      <section className="bg-sand pt-14 lg:pt-24">
        <div className="grid gap-5 px-5 pb-10 sm:px-8 lg:grid-cols-[1fr_1.4fr] lg:items-end lg:gap-[5vw] lg:px-[5vw] lg:pb-14">
          <h2 className="lg:text-[4vw]">What we do</h2>
          <p className="text-lg xl:text-xl">
            We work with families, self-employed and 1099 workers, new business owners, retirees and
            people catching up on past taxes, at our Atlanta office or online.
          </p>
        </div>
        <div className="grid lg:grid-cols-3">
          {WORK.map(({ title, short, text, href, icon, photo: photoId, position }) => (
            <article key={title} className="relative flex min-h-[26rem] flex-col justify-end p-4 lg:min-h-[42vw] lg:p-5">
              <div className="absolute inset-0">
                <Photo {...photo(content, photoId)} position={position} sizes="(min-width: 1024px) 65vw, 160vw" className="size-full" />
              </div>
              <div className="reveal relative flex flex-col items-start bg-white p-5 lg:min-h-52 xl:p-6">
                <h3 className="flex items-center gap-2.5 text-xl whitespace-nowrap lg:text-[1.4vw]">
                  <Icon name={icon} className="size-[1.2em] shrink-0 text-crimson" />
                  <PhoneText short={short}>{title}</PhoneText>
                </h3>
                <p className="mt-2 mb-4">{text}</p>
                <Link href={href} className="link mt-auto">
                  Learn more
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-ink text-white">
        <div className="wrap py-14 text-center">
          <h2>
            <PhoneText short="New here? Welcome.">New here? Welcome to the family.</PhoneText>
          </h2>
        </div>
      </section>
    </>
  );
}
