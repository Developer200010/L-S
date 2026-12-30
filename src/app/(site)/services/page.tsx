import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/page-hero";
import { Icon, IconList, SERVICE_ICONS } from "@/components/ui/icon";
import { TileLabel } from "@/components/ui/icon-tile";
import { Photo } from "@/components/ui/photo";
import { SERVICES, type PhotoId, type ServiceId } from "@/lib/site";
import { getContent, photo } from "@/server/services/content";

export const metadata: Metadata = {
  title: "Tax and business services in Atlanta",
  description:
    "Tax preparation, tax and financial consultations, and LLC formation in Atlanta. See prices, what is included and what to bring.",
  alternates: { canonical: "/services" },
};

const DETAILS: Record<ServiceId, { photo: PhotoId; includes: string[] }> = {
  "tax-preparation": {
    photo: "tax-return",
    includes: [
      "Individual and self-employed returns",
      "Back taxes, printed and organized or emailed to you",
      "A review of your figures before we file",
      "Electronic filing for current-year returns",
    ],
  },
  "tax-consultation": {
    photo: "client-meeting",
    includes: [
      "Help reading IRS letters and transcripts",
      "What you may owe, and your payment options",
      "Planning for the year ahead",
      "Financial planning and advice",
    ],
  },
  "business-formation": {
    photo: "entrepreneur",
    includes: [
      "Choosing a business structure",
      "Setting up your LLC",
      "Getting your EIN from the IRS",
      "Business strategy and next steps",
    ],
  },
};

const ORDER: ServiceId[] = ["tax-preparation", "tax-consultation", "business-formation"];

export default async function ServicesPage() {
  const content = await getContent();
  const prices: Record<ServiceId, { price: string; note: string }> = {
    "tax-preparation": {
      price: "Call for pricing",
      note: `A $${content.processingFee} processing fee is due before we e-file. It does not apply to back taxes.`,
    },
    "tax-consultation": {
      price: `From $${content.consultationPrice}`,
      note: "Paid after your consultation.",
    },
    "business-formation": {
      price: `From $${content.businessPrice}`,
      note: "Paid after your consultation.",
    },
  };

  return (
    <>
      <PageHero
        title={["Clear help,", "at a clear price"]}
        intro="Every appointment is one hour. If you have extra paperwork or past filings, you can book two."
        image={photo(content, "couple")}
      >
        <Link href="/book" className="btn btn-light">
          <Icon name="calendarCheck" />
          Book an appointment
        </Link>
      </PageHero>
      {ORDER.map((id, i) => {
        const service = SERVICES.find((s) => s.id === id)!;
        return (
          <section key={id} id={id} className={`band ${i % 2 ? "bg-sand" : ""}`}>
            {/* The text side is a little wider on large screens, to fit the icon and name on one line. */}
            <div className={`reveal-group wrap grid items-center gap-8 md:grid-cols-2 lg:gap-16 ${i % 2 ? "lg:grid-cols-[11fr_9fr]" : "lg:grid-cols-[9fr_11fr]"}`}>
              <Photo {...photo(content, DETAILS[id].photo)} className={`aspect-[4/3] rounded-md ${i % 2 ? "md:order-2" : ""}`} />
              <div className="@container max-md:text-center">
                {/* Sized from the column, less the icon, on large screens, so the longest name stays on one line. */}
                <h2 className="lg:text-[length:calc((100cqi_-_3.625rem)*0.051)] lg:whitespace-nowrap">
                  <TileLabel icon={SERVICE_ICONS[id]} short={service.shortName}>
                    {service.name}
                  </TileLabel>
                </h2>
                <p className="mt-4">{service.short}</p>
                <p className="mt-5 flex items-center gap-2.5 max-md:justify-center font-display text-2xl font-semibold text-crimson">
                  <Icon name="tag" className="size-6" />
                  {prices[id].price}
                </p>
                <p className="mt-1">{prices[id].note}</p>
                <IconList items={DETAILS[id].includes} className="mt-5 text-left max-md:mx-auto max-md:w-fit" />
                <p className="mt-5 md:flex md:gap-3">
                  <Icon name="video" className="mr-2 inline size-5 text-crimson md:mt-1 md:mr-0" />
                  <span>
                    <strong>Can&apos;t come in?</strong> We can do this online: {service.online.toLowerCase().replace("zoom", "Zoom")}.
                  </span>
                </p>
                <Link href={`/book?service=${id}`} className="btn mt-7">
                  <Icon name="calendarCheck" />
                  Book this service
                </Link>
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
