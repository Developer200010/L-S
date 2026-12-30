import type { Metadata } from "next";
import Link from "next/link";
import { FormsPicker } from "@/components/site/forms-picker";
import { PageHero } from "@/components/site/page-hero";
import { Icon, IconLabel, IconList, SERVICE_ICONS } from "@/components/ui/icon";
import { TileLabel } from "@/components/ui/icon-tile";
import { PhoneText } from "@/components/ui/phone-text";
import { SERVICES } from "@/lib/site";
import { getContent, photo } from "@/server/services/content";

export const metadata: Metadata = {
  title: "What to bring to your tax appointment",
  description:
    "Checklist of the forms you need for your 2026 tax return: W-2, 1099, 1098, 1095-A, SSA-1099, dependent details and more.",
  alternates: { canonical: "/necessary-forms" },
};

export default async function FormsPage() {
  const content = await getContent();
  return (
    <>
      <PageHero
        title={["What to bring", "to your appointment"]}
        intro="Everyone needs different documents. Choose what applies to you, and see only the ones to gather."
        image={photo(content, "tax-forms")}
      >
        <Link href="/upload-documents" className="btn btn-light">
          <Icon name="upload" />
          Upload documents
        </Link>
      </PageHero>
      <section className="band">
        <div className="wrap">
          <h2 className="mb-4 text-center">
            <TileLabel icon="checklist" center>
              For your tax return
            </TileLabel>
          </h2>
          <FormsPicker list={content.formsList} />
        </div>
      </section>
      <section className="band bg-sand">
        <div className="wrap grid gap-10 md:grid-cols-2">
          {SERVICES.filter((s) => s.id !== "tax-preparation").map((service) => (
            <div key={service.id}>
              <h2 className="text-2xl sm:text-3xl">
                <IconLabel icon={SERVICE_ICONS[service.id]} onSand>
                  <PhoneText short={service.shortName}>For a {service.name.toLowerCase()} appointment</PhoneText>
                </IconLabel>
              </h2>
              <IconList items={service.bring} className="mt-5" />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
