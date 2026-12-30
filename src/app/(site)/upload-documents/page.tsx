import type { Metadata } from "next";
import Link from "next/link";
import { FilesField } from "@/components/site/files-field";
import { PageHero } from "@/components/site/page-hero";
import { ActionForm } from "@/components/ui/action-form";
import { PersonFields, Select } from "@/components/ui/fields";
import { IconLabel, IconList } from "@/components/ui/icon";
import { SERVICES } from "@/lib/site";
import { submitDocuments } from "@/server/actions/public";
import { getContent, photo } from "@/server/services/content";

export const metadata: Metadata = {
  title: "Upload your documents securely",
  description: "Send your tax documents to Lamon & Son online. No account needed.",
  alternates: { canonical: "/upload-documents" },
};

export default async function UploadPage() {
  const content = await getContent();
  return (
    <>
      <PageHero
        title={["Send your documents", "safely and securely"]}
        intro={
          content.shareFileUrl
            ? "Tell us who you are first, so we can match your documents to you. The files themselves go to ShareFile and are never stored on this website."
            : "Tell us who you are, add your files and send. Only our staff can open them."
        }
        image={photo(content, "paperwork")}
      />
      <section className="band">
        <div className="wrap grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <ActionForm action={submitDocuments} submitLabel={content.shareFileUrl ? "Continue" : "Send documents"} submitIcon="upload" className="relative grid gap-5" replaceOnSuccess>
            <PersonFields />
            <Select label="What are these documents for?" name="service" defaultValue="tax-preparation">
              {SERVICES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
            {!content.shareFileUrl && <FilesField />}
          </ActionForm>
          <aside className="self-start rounded-md bg-sand p-7">
            <h2 className="text-xl sm:text-2xl">
              <IconLabel icon="info" onSand>
                Before you upload
              </IconLabel>
            </h2>
            <IconList
              className="mt-5"
              items={[
                "Make sure every page is readable, with no corners cut off",
                "Use the same email you booked with",
                "Never send Social Security numbers by text or regular email",
              ]}
            />
            <Link href="/necessary-forms" className="link mt-5 inline-block">
              Check which forms you need
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
