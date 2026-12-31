import type { Metadata } from "next";
import Link from "next/link";
import { EditorialHero } from "@/components/site/editorial-hero";
import { PhotoSection } from "@/components/site/photo-section";
import { PhotoStrip } from "@/components/site/photo-strip";
import { Icon, type IconName } from "@/components/ui/icon";
import { TileLabel } from "@/components/ui/icon-tile";
import { Photo } from "@/components/ui/photo";
import type { PhotoId } from "@/lib/site";
import { getContent, photo } from "@/server/services/content";

export const metadata: Metadata = {
  title: "LLC formation and EIN help for 1099 workers in Atlanta",
  description:
    "Drive, style hair, cater or freelance? Lamon & Son helps Atlanta 1099 workers form an LLC, get an EIN and plan for taxes.",
  alternates: { canonical: "/llc-ein" },
};

const QUESTIONS = [
  [
    "Will an LLC lower my taxes?",
    "Not by itself. A one-person LLC is usually taxed the same way as a sole proprietor. The savings come from tracking your expenses, planning ahead and choosing the right tax treatment, and that is what we go over with you.",
  ],
  [
    "Does an LLC protect me completely?",
    "It generally keeps business debts away from your personal property, but not in every case. You also need to keep business and personal money separate.",
  ],
  [
    "What does an EIN cost?",
    "The IRS does not charge for one. Our consultation covers choosing your structure, setting it up correctly and planning what comes next. The state charges its own filing fee for an LLC.",
  ],
];

// Each photo is used only here. Positions keep faces in view when the photo is cropped.
const WORK: { name: string; photo: PhotoId; position: string }[] = [
  { name: "Uber and Lyft drivers", photo: "work-rideshare", position: "62% 50%" },
  { name: "Barbers", photo: "work-barber", position: "30% 30%" },
  { name: "Construction workers", photo: "work-construction", position: "50% 20%" },
  { name: "Bakers", photo: "work-baker", position: "50% 50%" },
  { name: "Security workers", photo: "work-security", position: "50% 30%" },
  { name: "Hairstylists", photo: "work-hairstylist", position: "50% 30%" },
  { name: "Truck drivers", photo: "work-driver", position: "62% 50%" },
  { name: "Photographers", photo: "work-photographer", position: "45% 50%" },
  { name: "Medical coders", photo: "work-medical-coder", position: "75% 50%" },
  { name: "Caterers", photo: "work-caterer", position: "55% 50%" },
  { name: "Web designers", photo: "work-designer", position: "38% 50%" },
  { name: "Delivery drivers", photo: "work-delivery", position: "62% 50%" },
  { name: "House cleaners", photo: "work-cleaner", position: "50% 30%" },
  { name: "Fitness trainers", photo: "work-trainer", position: "50% 30%" },
  { name: "Makeup artists", photo: "work-makeup", position: "62% 50%" },
  { name: "Freelancers", photo: "work-freelancer", position: "45% 50%" },
];

const STEPS: { title: string; text: string; icon: IconName }[] = [
  {
    title: "Talk it through",
    text: "We look at what you earn, what you spend and which structure suits you.",
    icon: "message",
  },
  {
    title: "Form your LLC",
    text: "We help you register the business with the state.",
    icon: "store",
  },
  {
    title: "Get your EIN and plan",
    text: "We help you apply to the IRS, then map out taxes and next steps.",
    icon: "idCard",
  },
];

const BASICS: { name: string; icon: IconName; photo: PhotoId; text: string }[] = [
  {
    name: "LLC",
    icon: "building",
    photo: "llc-basics",
    text: "A limited liability company is a legal business you register with the state. It keeps your business separate from you, so business debts generally stay with the business.",
  },
  {
    name: "EIN",
    icon: "hash",
    photo: "ein-basics",
    text: "An Employer Identification Number comes from the IRS. It works like a Social Security number for your business, and you use it to open a bank account, hire people and file.",
  },
];

export default async function LlcPage() {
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
        title={["Your LLC, set up right", "from the start"]}
        fill={[["Your LLC,", "set up right"], ["from the", "start"]]}
        spread
        intro="We help you form an LLC, get your EIN and plan ahead for taxes on your 1099 income."
        image={photo(content, "llc-hero")}
        position="75% 20%"
      >
        <Link href="/book?service=business-formation" className="btn">
          <Icon name="calendarCheck" />
          Book a business consultation
        </Link>
      </EditorialHero>
      {/* Two photos that stay still while the page moves over them, with the text on the left. Choose dark photos with the subject on the right. */}
      <section className="grid border-t-8 border-black lg:grid-cols-2 lg:border-t-12">
        {BASICS.map((item, i) => (
          <div key={item.name} className="relative isolate flex min-h-[24rem] flex-col justify-end bg-[#0c0c0e] [clip-path:inset(0)] lg:min-h-[max(20rem,22vw)] lg:justify-center">
            {/* On phones and tablets the EIN photo stays above the text, as its white forms would hide it. */}
            <div
              className={`-z-10 motion-reduce:absolute motion-reduce:left-0 motion-reduce:w-full lg:fixed lg:top-0 lg:h-lvh lg:w-1/2 lg:motion-reduce:top-0 lg:motion-reduce:h-full ${
                i ? "absolute inset-x-0 top-0 h-2/5 lg:right-auto lg:left-1/2" : "fixed top-0 left-0 h-lvh w-full motion-reduce:h-full"
              }`}
            >
              <Photo {...photo(content, item.photo)} position="100% 50%" sizes="(min-width: 1024px) 60vw, 150vw" className="size-full" />
            </div>
            <div className="reveal px-5 pb-8 text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.8),0_0_14px_rgb(0_0_0/0.75)] sm:px-8 lg:w-1/2 lg:py-6 lg:pr-0 lg:pl-[3vw]">
              <h2 className="text-4xl lg:text-5xl">
                <TileLabel icon={item.icon}>{item.name}</TileLabel>
              </h2>
              <p className="mt-3 text-pretty xl:text-lg">{item.text}</p>
            </div>
          </div>
        ))}
      </section>
      <section className="band overflow-hidden bg-sand">
        <h2 className="wrap mb-10 text-center">
          <TileLabel icon="people" center>
            Is this you?
          </TileLabel>
        </h2>
        <PhotoStrip
          items={WORK.map((work) => ({
            name: work.name,
            position: work.position,
            ...photo(content, work.photo),
          }))}
        />
      </section>
      <PhotoSection
        tone="crimson"
        image={photo(content, "llc-steps")}
        position="50% 60%"
        title="From side job to registered business"
        short="From side job to LLC"
        intro={
          <p className="mt-2 lg:mt-3 xl:text-lg">
            Business consultations start at <strong className="text-tan">${content.businessPrice}</strong>, paid after your appointment.
          </p>
        }
      >
        <ol className="reveal-group grid gap-x-10 lg:grid-cols-3">
          {STEPS.map(({ title, text }, i) => (
            <li key={title} className="flex gap-5 border-t border-current/30 py-5">
              <span aria-hidden="true" className="w-[1ch] shrink-0 font-display text-5xl leading-none text-tan lg:text-6xl">
                {i + 1}
              </span>
              <div>
                <h3 className="text-xl xl:text-2xl">{title}</h3>
                <p className="mt-2">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </PhotoSection>
      <section className="band bg-ink text-white">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="max-md:text-center">
              <TileLabel icon="question">
                Straight answers
              </TileLabel>
            </h2>
          </div>
          <div className="divide-y divide-white/25">
            {QUESTIONS.map(([question, answer]) => (
              <details key={question} className="group py-5 first:pt-0">
                <summary className="font-display text-xl font-semibold">{question}</summary>
                <p className="mt-3 max-w-[62ch]">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
