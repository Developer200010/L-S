import type { Metadata } from "next";
import Link from "next/link";
import { EditorialHero } from "@/components/site/editorial-hero";
import { PhotoSection, TONES } from "@/components/site/photo-section";
import { Icon, SERVICE_ICONS } from "@/components/ui/icon";
import { SERVICES, type PhotoId, type ServiceId } from "@/lib/site";
import { getContent, photo } from "@/server/services/content";

export const metadata: Metadata = {
  title: "Tax and business services in Atlanta",
  description:
    "Tax preparation, tax and financial consultations, and LLC formation in Atlanta. See prices, what is included and what to bring.",
  alternates: { canonical: "/services" },
};

const DETAILS: Record<ServiceId, { photo: PhotoId; position: string; tone: keyof typeof TONES; includes: string[] }> = {
  "tax-preparation": {
    photo: "tax-return",
    position: "50% 15%",
    tone: "crimson",
    includes: [
      "Individual and self-employed returns",
      "Back taxes, printed and organized or emailed to you",
      "A review of your figures before we file",
      "Electronic filing for current-year returns",
    ],
  },
  "tax-consultation": {
    photo: "client-meeting",
    position: "50% 35%",
    tone: "ink",
    includes: [
      "Help reading IRS letters and transcripts",
      "What you may owe, and your payment options",
      "Planning for the year ahead",
      "Financial planning and advice",
    ],
  },
  "business-formation": {
    photo: "entrepreneur",
    position: "50% 10%",
    tone: "sand",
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
      <EditorialHero
        shade={false}
        darkText
        high
        tall
        ruled
        oneLine
        title={["Clear, friendly help", "at a clear price"]}
        fill={[["Clear,", "friendly help"], ["at a clear", "price"]]}
        spread
        intro="Appointments last one hour. Book two if you have extra paperwork or past filings."
        image={photo(content, "services-hero")}
        position="100% 5%"
      >
        <Link href="/book" className="btn">
          <Icon name="calendarCheck" />
          Book an appointment
        </Link>
      </EditorialHero>
      {ORDER.map((id) => {
        const { position, tone, includes, photo: photoId } = DETAILS[id];
        const { accent, button } = TONES[tone];
        const service = SERVICES.find((s) => s.id === id)!;
        return (
          <PhotoSection
            key={id}
            id={id}
            tone={tone}
            image={photo(content, photoId)}
            position={position}
            icon={SERVICE_ICONS[id]}
            title={service.name}
            short={service.shortName}
            lined={id === ORDER[0]}
            intro={
              <>
                <p className="mt-2 max-w-[56ch] lg:mt-3">{service.short}</p>
                <p className={`mt-3 font-display text-xl font-semibold lg:text-2xl ${accent}`}>{prices[id].price}</p>
              </>
            }
          >
            <div className="reveal-group grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:gap-[5vw]">
              <ul className="grid content-start sm:grid-cols-2 sm:gap-x-10">
                {includes.map((item) => (
                  <li key={item} className="flex gap-3 border-t border-current/30 py-3">
                    <Icon name="check" className={`mt-1 size-5 shrink-0 ${accent}`} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-current/30 pt-3">
                <p>{prices[id].note}</p>
                <p className="mt-2 flex gap-3">
                  <Icon name="video" className={`mt-1 size-5 shrink-0 ${accent}`} />
                  <span>
                    <strong>Can&apos;t come in?</strong> We can do this online: {service.online.toLowerCase().replace("zoom", "Zoom")}.
                  </span>
                </p>
                <Link href={`/book?service=${id}`} className={`btn mt-5 ${button}`}>
                  <Icon name="calendarCheck" />
                  Book this service
                </Link>
              </div>
            </div>
          </PhotoSection>
        );
      })}
    </>
  );
}
