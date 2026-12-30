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
