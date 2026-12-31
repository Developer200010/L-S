import type { Metadata } from "next";
import { Icon } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { Photo } from "@/components/ui/photo";
import { cormorant } from "@/lib/fonts";
import { telHref } from "@/lib/site";
import { getContent, photo } from "@/server/services/content";

export const metadata: Metadata = {
  title: "Informational letter",
  description: "Cedrick Edwards Jr.'s yearly letter to clients: fees, deadlines, tax changes and advice for the season.",
  alternates: { canonical: "/cover-letter" },
};

type Section = { heading: string | null; paragraphs: string[] };

/**
 * Splits the letter from the dashboard: blank lines separate paragraphs and "## " starts a section.
 * A closing paragraph of several lines, such as "Warm regards," and a name, is the signature.
 */
function parseLetter(text: string) {
  const blocks = text
    .replace(/\r/g, "")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  const last = blocks.at(-1) ?? "";
  const signature = blocks.length > 1 && last.includes("\n") && !last.startsWith("## ") ? (blocks.pop() ?? "").split("\n") : [];
  const sections: Section[] = [{ heading: null, paragraphs: [] }];
  for (const block of blocks) {
    if (block.startsWith("## ")) {
      const [heading, ...rest] = block.split("\n");
      sections.push({ heading: heading.slice(3), paragraphs: rest.length ? [rest.join("\n")] : [] });
    } else sections[sections.length - 1].paragraphs.push(block);
  }
  return { opening: sections[0].paragraphs, sections: sections.slice(1), signature };
}

/** A paragraph that begins with a short label and a colon, such as "Seniors:", shows the label in bold. */
function Paragraph({ text }: { text: string }) {
  const [, label, rest] = text.match(/^([^.:\n]{3,45}:)(\s[\s\S]+)$/) ?? [];
  return (
    <p className="whitespace-pre-line">
      {label ? (
        <>
          <strong>{label}</strong>
          {rest}
        </>
      ) : (
        text
      )}
    </p>
  );
}

export default async function LetterPage() {
  const content = await getContent();
  const { opening, sections, signature } = parseLetter(content.letterBody);
  return (
    <div className="bg-sand pb-14 lg:pb-24">
      {/* The letter is a sheet of paper that rises over the photo. */}
      <Photo
        {...photo(content, "seniors")}
        position="50% 0%"
        preload
        sizes="100vw"
        className="hero-photo aspect-[2/1] lg:aspect-auto lg:h-[clamp(28rem,38vw,44rem)]"
      />
      <article className="relative mx-3 -mt-14 bg-white px-5 py-8 shadow-xl shadow-ink/15 sm:mx-8 sm:-mt-28 sm:px-10 sm:py-12 lg:mx-auto lg:-mt-32 lg:w-[min(84vw,80rem)] lg:px-[5vw] lg:py-16">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5 border-b-4 border-crimson pb-6">
          <Logo />
          <address className="not-italic sm:text-right">
            <p>{content.address}</p>
            <a href={telHref(content.phone)} className="font-semibold text-crimson hover:underline">
              {content.phone}
            </a>
          </address>
        </div>

        <div className="hero-copy flex flex-col items-start gap-6 py-9 lg:flex-row lg:items-end lg:justify-between lg:gap-10 lg:py-14">
          <h1 className="max-w-[20ch] text-[8vw] leading-[1.08] font-normal tracking-tight sm:text-5xl lg:text-[3.6vw]">{content.letterTitle}</h1>
          <a href={content.letterPdf} className="btn shrink-0" target="_blank" rel="noopener">
            <Icon name="file" />
            Open the PDF
          </a>
        </div>

        <div className="space-y-4">
          {opening.map((text, i) => (
            <p key={i} className={`whitespace-pre-line ${i ? "text-xl leading-relaxed lg:text-2xl lg:leading-relaxed" : "font-display text-2xl text-crimson lg:text-3xl"}`}>
              {text}
            </p>
          ))}
        </div>

        <div className="mt-10 lg:mt-14">
          {sections.map(({ heading, paragraphs }, i) => (
            <section key={i} className="grid gap-x-[4vw] gap-y-4 border-t border-ink/30 py-8 lg:grid-cols-[1fr_2fr] lg:py-10">
              <h2 className="text-2xl sm:text-3xl lg:text-[1.9vw]">{heading}</h2>
              <div className="space-y-4 text-lg">
                {paragraphs.map((text, j) => (
                  <Paragraph key={j} text={text} />
                ))}
              </div>
            </section>
          ))}
        </div>

        {signature.length > 0 && (
          <div className="border-t border-ink/30 pt-8 text-lg">
            <p>{signature[0]}</p>
            {signature.slice(1).map((line, i) => {
              // "Name, job title" shows the name like a signature.
              const [name, ...title] = i ? [line] : line.split(", ");
              return i ? (
                <p key={i}>{line}</p>
              ) : (
                <div key={i}>
                  <p className={`${cormorant.className} mt-2 text-4xl font-semibold text-crimson lg:text-5xl`}>{name}</p>
                  {title.length > 0 && <p className="mt-1">{title.join(", ")}</p>}
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-10 flex gap-3 bg-sand p-5 text-base">
          <Icon name="info" className="mt-1 size-5 shrink-0 text-crimson" />
          This letter is general information. Tax rules depend on your situation, so please talk with us
          before you act on it.
        </p>
      </article>
    </div>
  );
}
