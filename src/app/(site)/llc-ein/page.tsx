import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/page-hero";
import { PhotoStrip } from "@/components/site/photo-strip";
import { Icon, type IconName } from "@/components/ui/icon";
import { TileLabel } from "@/components/ui/icon-tile";
import { PhoneText } from "@/components/ui/phone-text";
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

export default async function LlcPage() {
  const content = await getContent();
  return (
    <>
      <PageHero
        title={["You run a business.", "Let's set it up right."]}
        intro="If you earn 1099 income, we can help you form an LLC, get your EIN and plan for the tax bill before it arrives."
        image={photo(content, "shop-owner")}
        position="75% center"
      >
        <Link href="/book?service=business-formation" className="btn btn-light">
          <Icon name="calendarCheck" />
          Book a business consultation
        </Link>
      </PageHero>
      <section className="band">
        <div className="reveal-group wrap grid divide-y divide-tan text-center md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="pb-10 md:px-10 md:pb-0 lg:px-16">
            <h2>
              <TileLabel icon="building" center>
                LLC
              </TileLabel>
            </h2>
            <p className="mx-auto mt-4 max-w-[48ch] text-lg text-balance">
              A limited liability company is a legal business you register with the state. It keeps your
              business separate from you, so business debts generally stay with the business.
            </p>
          </div>
          <div className="pt-10 md:px-10 md:pt-0 lg:px-16">
            <h2>
              <TileLabel icon="hash" center>
                EIN
              </TileLabel>
            </h2>
            <p className="mx-auto mt-4 max-w-[48ch] text-lg text-balance">
              An Employer Identification Number comes from the IRS. It works like a Social Security number
              for your business, and you use it to open a bank account, hire people and file.
            </p>
          </div>
        </div>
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
      <section className="band">
        <div className="wrap">
          <h2 className="text-center">
            <PhoneText short="From side job to LLC">From side job to registered business</PhoneText>
          </h2>
          <ol className="reveal-group mt-12 grid gap-x-8 gap-y-12 text-center md:grid-cols-3">
            {STEPS.map(({ title, text, icon }) => (
              <li key={title}>
                <h3>
                  <TileLabel icon={icon} center>
                    {title}
                  </TileLabel>
                </h3>
                <p className="mx-auto mt-4 max-w-[34ch] text-balance">{text}</p>
              </li>
            ))}
          </ol>
          <p className="reveal mx-auto mt-12 text-center text-lg text-balance">
            Business consultations start at <strong>${content.businessPrice}</strong>, paid after your
            appointment.
          </p>
        </div>
      </section>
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
