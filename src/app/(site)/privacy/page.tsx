import type { Metadata } from "next";
import { Prose } from "@/components/site/prose";
import { TileLabel } from "@/components/ui/icon-tile";
import { getContent } from "@/server/services/content";

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } };

export default async function PrivacyPage() {
  const { phone, shareFileUrl } = await getContent();
  return (
    <section className="wrap band">
      <h1 className="mb-8">
        <TileLabel icon="shield">
          Privacy
        </TileLabel>
      </h1>
      <Prose
        text={`## What we collect
When you book, pay, ask for an upload link or send a message, we keep your name, email, phone number, the service you asked for and any notes you add. We also record which website or campaign brought you here.

## Your documents
${shareFileUrl ? "Tax documents are uploaded to ShareFile and are not stored on this website." : "Documents you send through this website are kept in our private database, and only our staff can open them."} Please do not type Social Security or bank account numbers into our forms.

## How we use it
We use your details to run your appointment, match your payments and documents to you, and answer your questions. We do not sell them.

## Services we rely on
${shareFileUrl ? "ShareFile stores the documents you upload. " : ""}Google provides the map on our Contact page, under its own privacy policy.

## Your choices
To see, correct or delete the details you gave us through this website, call ${phone}. We may need to keep some tax records for as long as the law requires.`}
      />
    </section>
  );
}
