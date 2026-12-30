/** Plain text from the dashboard: blank lines split paragraphs, "## " starts a heading. */
export function Prose({ text }: { text: string }) {
  return (
    <div className="prose max-w-[68ch] space-y-4">
      {text
        .replace(/\r/g, "")
        .split(/\n\s*\n/)
        .map((block, i) => {
          const lines = block.trim().split("\n");
          const heading = lines[0].startsWith("## ") ? lines.shift()?.slice(3) : null;
          return (
            <div key={i}>
              {heading && <h2 className="mt-10 mb-3 text-xl sm:text-3xl">{heading}</h2>}
              {lines.length > 0 && <p className="whitespace-pre-line">{lines.join("\n")}</p>}
            </div>
          );
        })}
    </div>
  );
}
