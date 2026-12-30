import Link from "next/link";
import { FormsList } from "@/components/site/forms-list";
import { groupHours } from "@/components/site/hours";
import { PageHero } from "@/components/site/page-hero";
import { Steps } from "@/components/site/steps";
import { Icon, SERVICE_ICONS, type IconName } from "@/components/ui/icon";
import { TileLabel } from "@/components/ui/icon-tile";
import { PhoneText } from "@/components/ui/phone-text";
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
    },
    {
      title: "Business formation and strategy",
      short: "Business formation",
      text: "We help you choose the right structure, form your LLC, get your EIN and set the business up to last.",
      price: `From $${content.businessPrice}, paid after your consultation.`,
      href: "/services#business-formation",
      icon: SERVICE_ICONS["business-formation"],
      image: photo(content, "cafe-owners"),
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
      <PageHero
        title={content.heroTitle}
        intro={content.heroText}
        image={photo(content, "tax-preparer")}
      >
        <Link href="/book" className="btn btn-light">
          <Icon name="calendarCheck" />
          Book an appointment
        </Link>
        <a href={telHref(content.phone)} className="btn btn-line">
          <Icon name="phone" />
          Call {content.phone}
        </a>
      </PageHero>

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
        <div className="wrap">
          <h2 className="mx-auto max-w-2xl text-center">
            <PhoneText short="How we can help">Help for your household, your side job and your business</PhoneText>
          </h2>
          <div className="mt-12 grid gap-12 lg:gap-16">
            {services.map((service, i) => (
              <article key={service.title} className="reveal-group group grid items-center gap-6 md:grid-cols-2 lg:gap-16">
                <Photo
                  {...service.image}
                  className={`aspect-[3/2] rounded-md [&_img]:transition [&_img]:duration-500 group-hover:[&_img]:scale-103 ${i % 2 ? "md:order-2" : ""}`}
                />
                <div className="max-md:text-center">
                  <h3 className="text-[1.375rem] sm:text-3xl">
                    <TileLabel icon={service.icon} short={service.short}>
                      {service.title}
                    </TileLabel>
                  </h3>
                  <p className="mt-4 max-w-[55ch]">{service.text}</p>
                  <p className="mt-4 font-semibold md:flex md:gap-2.5">
                    <Icon name="tag" className="mr-2 inline size-5 text-crimson md:mt-1 md:mr-0" />
                    {service.price}
                  </p>
                  <Link href={service.href} className="link mt-5 inline-block">
                    See what is included
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink text-white lg:grid lg:grid-cols-2">
        <Photo {...photo(content, "driver")} className="h-72 sm:h-96 lg:h-auto lg:min-h-[34rem]" />
        <div className="reveal mx-auto w-[min(100%-2.5rem,38rem)] py-14 text-center lg:self-center lg:py-20">
          <h2>
            <TileLabel icon="store" center short="Self-employed?">
              Drive, style, build, cater or freelance?
            </TileLabel>
          </h2>
          <p className="mx-auto mt-5 max-w-[55ch] text-lg text-balance">
            When you are paid on a 1099, nobody sets tax aside for you. An LLC with its own EIN keeps
            your business separate, and good planning keeps April from catching you off guard.
          </p>
          <Link href="/llc-ein" className="btn btn-light mt-8">
            <Icon name="building" />
            See how an LLC works
          </Link>
        </div>
      </section>

      <section className="band bg-sand">
        <div className="wrap">
          <h2 className="text-center">
            <TileLabel icon="checklist" center short="Forms to bring">
              Bring the right forms the first time
            </TileLabel>
          </h2>
          <p className="reveal mx-auto mt-5 max-w-[60ch] text-center text-balance">
            A missing form can delay your refund, and a rejected return means paying the processing fee
            again. Check off what applies to you.
          </p>
        </div>
        <div className="wrap mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
          {/* On desktop the photo stops just short of the left screen edge and matches the height of the list. */}
          <div className="lg:-ml-[max(0rem,calc((100vw-76rem)/2-2rem))]">
            <Photo {...photo(content, "forms")} className="reveal aspect-[3/2] rounded-md lg:aspect-auto lg:h-full" sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
          <div>
            {/* One column on small laptops, so each form name stays on one line. */}
            <FormsList
              list={content.formsList}
              limit={8}
              columns="sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
            />
            <div className="mt-8 text-center">
              <Link href="/necessary-forms" className="btn">
                <Icon name="checklist" />
                See the full checklist
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 className="text-center">How it works</h2>
          <Steps />
        </div>
      </section>

      <section className="band bg-sand">
        <h2 className="wrap text-center">
          <TileLabel icon="people" center short="From father to son">
            A father&apos;s practice, carried on by his son
          </TileLabel>
        </h2>
        <div className="wrap mt-10 grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
          <Photo {...photo(content, "painting-father-son")} className="aspect-[16/9] rounded-md" />
          <div className="reveal max-md:text-center">
            <p className="whitespace-pre-line">{content.aboutStory.split(/\n\s*\n/).slice(0, 2).join("\n\n")}</p>
            <Link href="/about" className="link mt-6 inline-block">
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
