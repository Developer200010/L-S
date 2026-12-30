import type { Metadata } from "next";
import { Hours } from "@/components/site/hours";
import { PageHero } from "@/components/site/page-hero";
import { ActionForm } from "@/components/ui/action-form";
import { PersonFields, TextArea } from "@/components/ui/fields";
import { Icon, IconLabel } from "@/components/ui/icon";
import { TileLabel } from "@/components/ui/icon-tile";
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
      <PageHero
        title={["Have a question?", "Talk to us"]}
        intro="Call to book by phone, or send a question and we will get back to you."
        image={photo(content, "atlanta")}
      >
        <a href={telHref(content.phone)} className="btn btn-light">
          <Icon name="phone" />
          Call {content.phone}
        </a>
      </PageHero>
      <section className="band">
        <div className="wrap grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <div>
            <h2 className="mb-6">
              <IconLabel icon="message">Send a message</IconLabel>
            </h2>
            <ActionForm action={submitContact} submitLabel="Send message" submitIcon="send" className="relative grid gap-5" replaceOnSuccess>
              <PersonFields />
              <TextArea
                label="How can we help?"
                name="message"
                required
                rows={6}
                maxLength={3000}
                hint="Please do not include Social Security or bank account numbers."
              />
            </ActionForm>
          </div>
          <div>
            <h2 className="mb-6">
              <IconLabel icon="clock">Office hours</IconLabel>
            </h2>
            <Hours hours={content.hours} />
          </div>
        </div>
      </section>
      <section className="bg-sand lg:grid lg:grid-cols-[1fr_1.6fr]">
        <div className="reveal mx-auto w-[min(100%-2.5rem,34rem)] pt-14 pb-8 max-md:text-center lg:self-center lg:pb-14 lg:pr-8">
          <h2>
            <TileLabel icon="pin">Find the office</TileLabel>
          </h2>
          <p className="mt-4 text-lg">{content.address}</p>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${place}`}
            className="btn mt-6"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="directions" />
            Get directions
          </a>
        </div>
        {/* On phones and tablets the map is a card, tall enough to show the area around Google's own address box. */}
        <div className="mx-auto w-[min(100%-1.5rem,76rem)] pb-14 lg:w-full lg:pb-0">
          <div className="h-[min(30rem,70dvh)] min-h-96 overflow-hidden rounded-xl border border-tan bg-white shadow-md lg:h-[30rem] lg:rounded-none lg:border-0 lg:shadow-none">
            <iframe
              title="Map of our office"
              src={`https://www.google.com/maps?q=${place}&z=15&output=embed`}
              loading="lazy"
              className="block size-full border-0"
            />
          </div>
        </div>
      </section>
    </>
  );
}
