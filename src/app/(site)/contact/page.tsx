import type { Metadata } from "next";
import { EditorialHero } from "@/components/site/editorial-hero";
import { OfficeHours } from "@/components/site/office-hours";
import { ActionForm } from "@/components/ui/action-form";
import { PersonFields, TextArea } from "@/components/ui/fields";
import { Icon } from "@/components/ui/icon";
import { Photo } from "@/components/ui/photo";
import { telHref } from "@/lib/site";
import { submitContact } from "@/server/actions/public";
import { getContent, photo } from "@/server/services/content";

export const metadata: Metadata = {
  title: "Contact us and get directions",
  description: "Call, message or visit Lamon & Son, Inc. at 1995 North Park Place SE, Atlanta, Georgia 30339.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const content = await getContent();
  const place = encodeURIComponent(content.address);
  return (
    <>
      <EditorialHero
        shade={false}
        darkText="phones"
        high
        tall
        ruled
        oneLine
        title={["Quick, clear answers", "from a real person"]}
        fill={[["Quick,", "clear answers"], ["from a real", "person"]]}
        spread
        intro="Call us to book an appointment, or send a question and we will get back to you."
        image={photo(content, "contact-hero")}
        position="81% 5%"
      >
        <a href={telHref(content.phone)} className="btn">
          <Icon name="phone" />
          Call {content.phone}
        </a>
      </EditorialHero>
      <OfficeHours hours={content.hours} />
      {/* The message form beside a photo that fills the other half of the page. */}
      <section className="bg-sand lg:grid lg:grid-cols-[1.15fr_1fr]">
        <div className="px-5 py-12 sm:px-8 lg:py-20 lg:pr-[4vw] lg:pl-[5vw]">
          <h2 className="mb-8 border-t-4 border-crimson pt-5 lg:text-[3.2vw]">Send a message</h2>
          <ActionForm action={submitContact} submitLabel="Send message" submitIcon="send" className="relative grid gap-5" confirm>
            <PersonFields />
            <TextArea
              label="How can we help?"
              name="message"
              missing="Please enter your message."
              required
              rows={6}
              maxLength={3000}
              hint="Please do not include Social Security or bank account numbers."
            />
          </ActionForm>
        </div>
        <Photo
          {...photo(content, "contact-help")}
          position="25% 30%"
          sizes="(min-width: 1024px) 80vw, 100vw"
          className="aspect-[3/2] lg:aspect-auto lg:h-full"
        />
      </section>
      {/* The map across the whole page, with the address in large type under it. */}
      <section className="bg-crimson text-white">
        <iframe
          title="Map of our office"
          src={`https://www.google.com/maps?q=${place}&z=15&output=embed`}
          loading="lazy"
          className="block h-[min(26rem,65dvh)] w-full border-0 bg-white lg:h-[34rem]"
        />
        <div className="flex flex-col items-start gap-6 px-5 py-10 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-[4vw] lg:px-[5vw] lg:py-14">
          <div>
            <h2 className="flex items-center gap-2.5 text-xl text-tan lg:text-2xl">
              <Icon name="pin" className="size-[1.2em] shrink-0" />
              Find the office
            </h2>
            <p className="mt-3 font-display text-2xl leading-snug sm:text-3xl lg:text-[2.7vw]">{content.address}</p>
          </div>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${place}`}
            className="btn btn-light shrink-0"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="directions" />
            Get directions
          </a>
        </div>
      </section>
    </>
  );
}
