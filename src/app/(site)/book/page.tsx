import type { Metadata } from "next";
import { BookingForm } from "@/components/site/booking-form";
import { PageHero } from "@/components/site/page-hero";
import { Icon, IconLabel } from "@/components/ui/icon";
import { SERVICES, telHref } from "@/lib/site";
import { getContent, photo } from "@/server/services/content";

export const metadata: Metadata = {
  title: "Book an appointment",
  description:
    "Book a tax preparation, consultation or business formation appointment in Atlanta or online. No account needed.",
  alternates: { canonical: "/book" },
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string | string[] }>;
}) {
  const [{ service }, content] = await Promise.all([searchParams, getContent()]);
  const initial = SERVICES.find((s) => s.id === service)?.id;

  return (
    <>
      <PageHero
        title={["Book a time", "that suits you"]}
        intro="No account needed. You will get a reference number and a private link to change your time."
        image={photo(content, "handshake")}
        position="center 20%"
      >
        <a href={telHref(content.phone)} className="btn btn-light">
          <Icon name="phone" />
          Prefer to call? {content.phone}
        </a>
      </PageHero>
      <div className="bg-[#faf6f0]">
        <div className="wrap grid gap-12 py-12 lg:grid-cols-[1.7fr_1fr] lg:gap-16 lg:py-20">
          <BookingForm initial={initial} address={content.address} />
          <aside className="space-y-6 self-start rounded-md bg-sand p-7 lg:sticky lg:top-36">
            <div>
              <h2 className="text-xl sm:text-2xl">
                <IconLabel icon="phone" onSand>
                  Prefer to call?
                </IconLabel>
              </h2>
              <p className="mt-3">
                Book by phone at{" "}
                <a href={telHref(content.phone)} className="link whitespace-nowrap">
                  {content.phone}
                </a>
                .
              </p>
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl">
                <IconLabel icon="card" onSand>
                  Paying
                </IconLabel>
              </h2>
              <p className="mt-3">
                Consultations are paid after your appointment. For tax preparation, a $
                {content.processingFee} processing fee is due before we e-file.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
