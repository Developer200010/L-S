import type { Metadata } from "next";
import Link from "next/link";
import { FilesField } from "@/components/site/files-field";
import { FormPage } from "@/components/site/form-page";
import { ActionForm } from "@/components/ui/action-form";
import { PersonFields, Select } from "@/components/ui/fields";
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
    <FormPage
      title={["Send your documents", "safely and securely"]}
      intro={
        content.shareFileUrl
          ? "Tell us who you are first, so we can match your documents to you. The files themselves go to ShareFile and are never stored on this website."
          : "Tell us who you are, add your files and send. Only our staff can open them."
      }
      image={photo(content, "paperwork")}
      position="50% 35%"
      notesTitle="Before you upload"
      notes={[
        "Make sure every page is readable, with no corners cut off",
        "Use the same email you booked with",
        "Never send Social Security numbers by text or regular email",
      ]}
      notesLink={
        <Link href="/necessary-forms" className="font-semibold underline decoration-2 underline-offset-4 hover:text-tan">
          Check which forms you need
        </Link>
      }
    >
      <ActionForm action={submitDocuments} submitLabel={content.shareFileUrl ? "Continue" : "Send documents"} submitIcon="upload" className="relative grid gap-5" confirm>
        <PersonFields />
        <Select label="What are these documents for?" name="service" defaultValue="tax-preparation" required>
          {SERVICES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
        {!content.shareFileUrl && <FilesField />}
      </ActionForm>
    </FormPage>
  );
}
