import type { Metadata } from "next";
import Link from "next/link";
import { FormsPicker } from "@/components/site/forms-picker";
import { EditorialHero } from "@/components/site/editorial-hero";
import { Icon, SERVICE_ICONS } from "@/components/ui/icon";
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
      <EditorialHero
        shade={false}
        darkText
        high
        tall
        ruled
        oneLine
        title={["Bring these forms", "to your tax visit"]}
        fill={[["Bring", "these forms"], ["to your tax", "visit"]]}
        spread
        darkBottom
        intro="Choose what applies to you, and see only the documents you need to gather."
        image={photo(content, "forms-hero")}
        position="100% 20%"
      >
        <Link href="/upload-documents" className="btn">
          <Icon name="upload" />
          Upload documents
        </Link>
      </EditorialHero>
      <FormsPicker title="For your tax return" list={content.formsList} />
      <section className="grid lg:grid-cols-2">
        {SERVICES.filter((s) => s.id !== "tax-preparation").map((service, i) => (
          <div
            key={service.id}
            className={`reveal-group px-5 py-12 sm:px-8 lg:px-[5vw] lg:py-20 ${i ? "bg-sand" : "bg-ink text-white"}`}
          >
            <h2 className="flex items-center gap-3 text-[5.6vw] whitespace-nowrap sm:text-3xl md:max-lg:text-[4vw] lg:text-[1.8vw]">
              <Icon name={SERVICE_ICONS[service.id]} className={`size-[1.15em] shrink-0 ${i ? "text-crimson" : "text-tan"}`} />
              <span>
                <PhoneText short={service.shortName}>For {service.name.toLowerCase()}</PhoneText>
              </span>
            </h2>
            <ul className="mt-6">
              {service.bring.map((item) => (
                <li key={item} className="flex gap-3 border-t border-current/30 py-3.5 xl:text-lg">
                  <Icon name="check" className={`mt-1 size-5 shrink-0 ${i ? "text-crimson" : "text-tan"}`} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
