import Link from "next/link";
import { EditorialHero } from "@/components/site/editorial-hero";
import { FormTiles } from "@/components/site/forms-list";
import { groupHours } from "@/components/site/hours";
import { Steps } from "@/components/site/steps";
import { Icon, SERVICE_ICONS, type IconName } from "@/components/ui/icon";
import { TileLabel } from "@/components/ui/icon-tile";
import { Photo } from "@/components/ui/photo";
import { telHref } from "@/lib/site";
import { getContent, photo } from "@/server/services/content";

export default async function HomePage() {
  const content = await getContent();
  const services = [
    {
      title: "Tax preparation",
      short: "Tax preparation",
      text: "W-2s, 1099s, dependents, a home, a side business or years you still need to file. We prepare your return, go over it with you and file it.",
      price: `Call for pricing. A $${content.processingFee} processing fee applies before e-filing.`,
      href: "/services#tax-preparation",
      icon: SERVICE_ICONS["tax-preparation"],
      image: photo(content, "tax-documents"),
    },
    {
      title: "Tax and financial consultations",
      short: "Tax consultations",
      text: "Got a letter from the IRS? Expecting a bill? Planning ahead? Bring your questions and leave knowing what to do next.",
      price: `From $${content.consultationPrice}, paid after your consultation.`,
      href: "/services#tax-consultation",
      icon: SERVICE_ICONS["tax-consultation"],
      image: photo(content, "consultation"),
      position: "50% 43%",
    },
    {
      title: "Business formation and strategy",
      short: "Business formation",
      text: "We help you choose the right structure, form your LLC, get your EIN and set the business up to last.",
      price: `From $${content.businessPrice}, paid after your consultation.`,
      href: "/services#business-formation",
      icon: SERVICE_ICONS["business-formation"],
      image: photo(content, "cafe-owners"),
      position: "50% 54%",
    },
  ];

  const reminders: { icon: IconName; title: string; short: string; text: string }[] = [
    { icon: "checklist", title: "What to bring", short: "What to bring", text: "Check your forms before you come in" },
    { icon: "upload", title: "Upload documents", short: "Upload files", text: "Send your files to us online" },
    { icon: "card", title: "Pay your processing fee", short: "Pay your fee", text: `$${content.processingFee}, due before we e-file` },
  ];
  const visit: { icon: IconName; label: string; text: string; href?: string }[] = [
    { icon: "pin", label: "Address", text: content.address },
    { icon: "phone", label: "Phone", text: content.phone, href: telHref(content.phone) },
    ...groupHours(content.hours).map((group) => ({ icon: "clock" as const, ...group })),
  ];

  return (
    <>
      <EditorialHero
        shade={false}
        title={content.heroTitle}
        oneLine
        bottomCenter
        tall="screen"
        image={photo(content, "home-hero")}
        position="68% 30%"
        // The photo is the first frame of the video. If staff upload their own photo, it is shown instead.
        video={
          content.photos["home-hero"]
            ? undefined
            : { src: "/videos/home-hero.mp4", smallSrc: "/videos/home-hero-small.mp4" }
        }
      >
        <Link href="/book" className="btn">
          <Icon name="calendarCheck" />
          Book an appointment
        </Link>
        <a href={telHref(content.phone)} className="btn btn-line border-white/70 hover:border-white bg-ink/70 hover:bg-ink">
          <Icon name="phone" />
          Call {content.phone}
        </a>
      </EditorialHero>

      <section aria-label="Good to know" className="bg-sand">
        {/* One row on every screen. Phones show an icon and a short name only. */}
        <ul className="wrap grid grid-cols-3 divide-x divide-tan text-center max-md:w-full">
          {reminders.map((item) => (
            <li key={item.title} className="px-1 py-5 md:px-8 md:py-6">
              <strong className="flex flex-col items-center justify-center gap-2 font-display text-sm whitespace-nowrap md:flex-row md:gap-2.5 md:text-xl md:whitespace-normal">
                <Icon name={item.icon} className="size-6 text-crimson" />
                <span className="md:hidden">{item.short}</span>
                <span className="max-md:hidden">{item.title}</span>
              </strong>
              <span className="mt-1 hidden md:block">{item.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="band">
        <h2 className="wrap text-center">
          <TileLabel icon="home" center short="How we can help">
            Help for home, work and business
          </TileLabel>
        </h2>
        {/* Full-width photos. The text sits on a white panel over a lower corner, on alternating sides, clear of the faces. */}
        <div className="mt-12 grid gap-14 lg:gap-16">
          {services.map((service, i) => (
            <article key={service.title} className="reveal-group group relative lg:pb-28">
              <Photo
                {...service.image}
                position={service.position}
                sizes="(min-width: 1024px) 100vw, (min-width: 640px) 100vw, 125vw"
                className="aspect-[3/2] sm:aspect-[2/1] lg:aspect-auto lg:h-[clamp(29rem,36vw,40rem)] [&_img]:transition [&_img]:duration-700 group-hover:[&_img]:scale-102"
              />
              <div className="wrap relative -mt-12 sm:-mt-16 lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0">
                <div
                  className={`mx-auto max-w-xl bg-white px-5 pt-7 max-lg:text-center sm:px-10 sm:pt-9 lg:mx-0 lg:w-[29rem] lg:px-10 lg:pt-10 ${i % 2 ? "" : "lg:ml-auto"}`}
                >
                  <h3 className="text-[1.375rem] sm:text-3xl lg:text-[1.625rem]">
                    <TileLabel icon={service.icon} short={service.short}>
                      {service.title}
                    </TileLabel>
                  </h3>
                  <p className="mt-4">{service.text}</p>
                  <p className="mt-4 font-semibold lg:flex lg:gap-2.5">
                    <Icon name="tag" className="mr-2 inline size-5 text-crimson lg:mt-1 lg:mr-0" />
                    {service.price}
                  </p>
                  <Link href={service.href} className="link mt-5 inline-block">
                    See what is included
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-ink pt-14 pb-14 text-white lg:pt-20 lg:pb-20">
        <div className="reveal @container mx-auto w-[min(100%-2.5rem,48rem)] text-center">
          {/* Sized from the column, less the icon, so the full heading stays on one line. */}
          <h2 className="md:text-[length:min(2.25rem,calc((100cqi_-_3.5rem)*0.0505))] md:whitespace-nowrap">
            <TileLabel icon="store" center short="Self-employed?">
              Drive, style, build, cater or freelance?
            </TileLabel>
          </h2>
        </div>
        {/* Two photos across the full width, each with its half of the text over it. Keep the two texts about the same length, so the panels match. */}
        <div className="mt-10 grid gap-2 md:grid-cols-2 lg:mt-12">
          <div className="reveal relative">
            <Photo
              {...photo(content, "driver")}
              position="85% 50%"
              sizes="(min-width: 1024px) 50vw, (min-width: 768px) 75vw, 150vw"
              className="aspect-square lg:aspect-[3/2]"
            />
            <p className="absolute inset-x-4 bottom-4 mx-auto grid min-h-32 max-w-lg place-items-center bg-white px-5 py-4 text-center text-ink text-balance lg:bottom-8 lg:px-8 lg:py-5 lg:text-lg">
              When you are paid on a 1099, nobody sets tax aside for you, so April can catch you off guard.
            </p>
          </div>
          <div className="reveal relative">
            <Photo
              {...photo(content, "caterers")}
              position="60% 50%"
              sizes="(min-width: 1024px) 50vw, (min-width: 768px) 75vw, 150vw"
              className="aspect-square lg:aspect-[3/2]"
            />
            <p className="absolute inset-x-4 bottom-4 mx-auto grid min-h-32 max-w-lg place-items-center bg-white px-5 py-4 text-center text-ink text-balance lg:bottom-8 lg:px-8 lg:py-5 lg:text-lg">
              An LLC with its own EIN keeps your business separate, and good planning keeps you ready for April.
            </p>
          </div>
        </div>
        <div className="mt-10 text-center lg:mt-12">
          <Link href="/llc-ein" className="btn btn-light">
            <Icon name="building" />
            See how an LLC works
          </Link>
        </div>
      </section>

      <section className="relative isolate bg-sand py-24 [clip-path:inset(0)] lg:py-40">
        {/* Parallax: the photo stays still behind the section, which acts as a window onto it, while the text scrolls over. */}
        <div className="fixed inset-x-0 top-0 -z-10 h-lvh motion-reduce:absolute motion-reduce:h-full">
          <Photo
            {...photo(content, "forms")}
            position="95% 100%"
            sizes="(min-width: 1024px) 110vw, 150vw"
            className="size-full"
          />
          {/* A light wash, so dark text is readable over the photo. */}
          <div className="absolute inset-0 bg-white/75" />
        </div>
        <div className="wrap">
          <div className="mx-auto max-w-[66rem]">
            <h2 className="mb-10 text-center lg:mb-12 lg:text-5xl">
              <TileLabel icon="checklist" center short="Forms to bring">
                Bring the right forms the first time
              </TileLabel>
            </h2>
            <FormTiles list={content.formsList} limit={8} />
            <div className="mt-10 text-center">
              <Link href="/necessary-forms" className="btn">
                <Icon name="checklist" />
                See the full checklist
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-crimson text-white">
        <div className="flex items-center justify-between gap-4 px-4 py-11 sm:px-8 sm:py-14 lg:px-10 lg:py-20">
          <h2 className="font-normal max-sm:text-[1.75rem] sm:text-5xl lg:text-7xl">How it works</h2>
          <Link href="/book" className="btn btn-light shrink-0">
            <Icon name="calendarCheck" />
            <span>
              Book<span className="max-sm:sr-only"> an appointment</span>
            </span>
          </Link>
        </div>
        <Steps />
      </section>

      <section className="overflow-hidden bg-sand py-14 sm:py-20 lg:py-28">
        {/* Like a magazine spread: a headline sized to span the page, a column of text as tall as the painting with a drop cap, and the painting running off the right edge. */}
        <h2 className="px-5 text-[9.4vw] leading-[1.02] font-normal tracking-tight sm:px-8 lg:px-10 lg:text-[4.9vw] lg:whitespace-nowrap">
          <span className="max-lg:block">A father&apos;s practice,</span>{" "}
          <span className="text-crimson max-lg:block">carried on by his son</span>
        </h2>
        <div className="mt-9 grid gap-9 sm:mt-12 lg:mt-16 lg:grid-cols-[1fr_1.8fr] lg:gap-14 lg:pl-10">
          <Photo
            {...photo(content, "painting-father-son")}
            sizes="(min-width: 1024px) 66vw, 100vw"
            className="aspect-[16/9] lg:order-2 lg:aspect-auto lg:h-full lg:min-h-[34vw]"
          />
          <div className="reveal flex flex-col justify-between border-t border-ink/40 pt-6 max-lg:mx-5 max-lg:sm:mx-8 lg:text-[clamp(1.0625rem,1.45vw,1.75rem)] lg:leading-relaxed">
            {content.aboutStory
              .split(/\n\s*\n/)
              .slice(0, 2)
              .map((paragraph, i) => (
                <p
                  key={i}
                  className={
                    i
                      ? "mt-4"
                      : "first-letter:float-left first-letter:mt-1.5 first-letter:mr-2.5 first-letter:font-display first-letter:text-[4.25rem] first-letter:leading-[0.8] first-letter:text-crimson"
                  }
                >
                  {paragraph}
                </p>
              ))}
            <Link href="/about" className="link mt-6 self-start">
              Read our story
            </Link>
          </div>
        </div>
      </section>

      <section className="lg:grid lg:grid-cols-2">
        <div className="reveal mx-auto w-[min(100%-2.5rem,34rem)] py-14 lg:self-center lg:py-24">
          <h2 className="text-center">Come see us in Atlanta</h2>
          <dl className="mt-8 divide-y divide-line border-y border-line">
            {visit.map((row) => (
              <div key={row.label} className="flex items-baseline justify-between gap-6 py-3.5">
                <dt className="flex shrink-0 gap-3 font-semibold">
                  <Icon name={row.icon} className="mt-1 size-5 text-crimson" />
                  {row.label}
                </dt>
                <dd className="text-right text-balance">
                  {row.href ? (
                    <a href={row.href} className="link">
                      {row.text}
                    </a>
                  ) : (
                    row.text
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <Link href="/book" className="btn">
              <Icon name="calendarCheck" />
              Book an appointment
            </Link>
            <Link href="/contact" className="btn btn-line text-crimson">
              <Icon name="directions" />
              Get directions
            </Link>
          </div>
        </div>
        <Photo {...photo(content, "atlanta-street")} className="h-72 sm:h-96 lg:h-auto" />
      </section>
    </>
  );
}
