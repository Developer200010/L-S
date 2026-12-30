import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { Prose } from "@/components/site/prose";
import { Icon } from "@/components/ui/icon";
import { getContent, photo } from "@/server/services/content";

export const metadata: Metadata = {
  title: "Informational letter",
  description: "Cedrick Edwards Jr.'s yearly letter to clients: fees, deadlines, tax changes and advice for the season.",
  alternates: { canonical: "/cover-letter" },
};

export default async function LetterPage() {
  const content = await getContent();
  return (
    <>
      <PageHero
        title={content.letterTitle}
        intro="Fees, deadlines, tax changes and advice for the season, from Cedrick Edwards Jr."
        image={photo(content, "seniors")}
      >
        <a href={content.letterPdf} className="btn btn-light" target="_blank" rel="noopener">
          <Icon name="file" />
          Open the PDF
        </a>
      </PageHero>
      <article className="wrap band">
        <Prose text={content.letterBody} />
        <p className="mt-10 flex max-w-[68ch] gap-3 border-t border-line pt-5 text-slate">
          <Icon name="info" className="mt-1 size-5 text-crimson" />
          This letter is general information. Tax rules depend on your situation, so please talk with us
          before you act on it.
        </p>
      </article>
    </>
  );
}
