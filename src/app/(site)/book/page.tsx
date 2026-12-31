import type { Metadata } from "next";
import { BookingForm } from "@/components/site/booking-form";
import { EditorialHero } from "@/components/site/editorial-hero";
import { Icon } from "@/components/ui/icon";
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
      <EditorialHero
        shade={false}
        darkText
        high
        tall
        ruled
        oneLine
        title={["Book a time", "that suits you"]}
        fill={[["Book", "a time"], ["that suits", "you"]]}
        spread
        intro="No account needed. You get a private link to change your time."
        image={photo(content, "handshake")}
        position="89% 30%"
      >
        <a href={telHref(content.phone)} className="btn">
          <Icon name="phone" />
          Prefer to call? {content.phone}
        </a>
      </EditorialHero>
      <BookingForm initial={initial} address={content.address} />
      <section className="bg-ink px-5 py-12 text-white sm:px-8 lg:px-[5vw] lg:py-16">
        <h2 className="lg:text-[3vw]">Good to know</h2>
        <ul className="reveal-group mt-7 grid gap-x-[3vw] lg:mt-10 lg:grid-cols-3">
          {[
            "Consultations are paid after your appointment",
            `For tax preparation, a $${content.processingFee} processing fee is due before we e-file`,
            "Your reference number connects your appointments, payments and documents",
          ].map((note) => (
            <li key={note} className="flex gap-4 border-t border-white/30 py-5 xl:text-lg">
              <Icon name="check" className="mt-1 size-5 shrink-0 text-tan" />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
