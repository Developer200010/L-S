import type { CSSProperties } from "react";

export type FormEntry = { name: string; detail: string; groups: string[] };

/**
 * Turns "Form | explanation | who needs it" lines from the dashboard into a list.
 * Several groups are separated by commas. A form without a group is for everyone.
 */
export function parseForms(list: string): FormEntry[] {
  return list
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, detail = "", groups = ""] = line.split("|").map((part) => part.trim());
      return { name, detail, groups: groups.split(",").map((g) => g.trim()).filter(Boolean) };
    });
}

export function FormItem({ form, hidden }: { form: FormEntry; hidden?: boolean }) {
  return (
    <li hidden={hidden} className="border-t border-tan py-4">
      <label className="flex cursor-pointer gap-3">
        <input type="checkbox" className="mt-1 size-5 shrink-0 accent-crimson" />
        <span>
          <strong className="block">{form.name}</strong>
          <span className="text-slate">{form.detail}</span>
        </span>
      </label>
    </li>
  );
}

/** The names of the first forms as a grid of tiles. The whole tile can be clicked, and it changes colour once checked. */
export function FormTiles({ list, limit }: { list: string; limit: number }) {
  const forms = parseForms(list).slice(0, limit);
  // The names are sized from the longest one, so each stays on one line and they all match. Phones are too narrow for that, so there they can take two.
  const longest = Math.max(1, ...forms.map((form) => form.name.length));

  return (
    <ul className="reveal-group grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4" style={{ "--chars": longest } as CSSProperties}>
      {forms.map((form, i) => (
        <li key={`${i}-${form.name}`}>
          <label className="flex h-full min-h-16 cursor-pointer items-center gap-2.5 border border-tan bg-white px-3 py-3.5 transition-colors hover:border-crimson has-checked:border-crimson has-checked:bg-sand">
            <input type="checkbox" className="size-5 shrink-0 accent-crimson" />
            <span className="@container grow">
              <strong className="block font-display text-base leading-tight sm:text-[length:min(1.125rem,calc(100cqi/(var(--chars)*0.56)))] sm:leading-snug sm:whitespace-nowrap">
                {form.name}
              </strong>
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}

export function FormsList({
  list,
  limit,
  columns = "sm:grid-cols-2",
}: {
  list: string;
  limit?: number;
  columns?: string;
}) {
  return (
    <ul className={`reveal-group grid gap-x-10 ${columns}`}>
      {parseForms(list)
        .slice(0, limit)
        .map((form, i) => (
          <FormItem key={`${i}-${form.name}`} form={form} />
        ))}
    </ul>
  );
}
