import Link from "next/link";
import type { ReactNode } from "react";
import { HoverLink } from "@/components/admin/hover-link";
import { LinkIcon } from "@/components/admin/link-icon";
import { Icon, IconLabel, TERM_ICONS, type IconName } from "@/components/ui/icon";
import { telHref } from "@/lib/site";

export function PageTitle({ title, icon, children }: { title: string; icon: IconName; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl lg:text-3xl">
        <IconLabel icon={icon}>{title}</IconLabel>
      </h1>
      {children}
    </div>
  );
}

export const PERSON_COLUMNS = ["Name", "Email", "Phone"];

/** Three table cells matching PERSON_COLUMNS. */
export function PersonCells({
  id,
  name,
  email,
  phone,
}: {
  id?: string;
  name: string;
  email: string;
  phone: string;
}) {
  return (
    <>
      <td>
        {id ? (
          <HoverLink href={`/admin/clients/${id}`} className="link">
            {name}
          </HoverLink>
        ) : (
          <strong>{name}</strong>
        )}
      </td>
      <td>
        <a href={`mailto:${email}`} className="hover:underline">
          {email}
        </a>
      </td>
      <td>
        <a href={telHref(phone)} className="hover:underline">
          {phone}
        </a>
      </td>
    </>
  );
}

export function Table({
  head,
  empty,
  children,
}: {
  head: string[];
  empty: string;
  children: ReactNode[];
}) {
  if (!children.length) {
    return (
      <p className="panel flex items-center gap-3">
        <Icon name="info" className="size-5 text-crimson" />
        {empty}
      </p>
    );
  };
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {head.map((title) => (
              <th key={title}>
                <span className="flex items-center gap-2">
                  {TERM_ICONS[title] && <Icon name={TERM_ICONS[title]} className="size-4 text-crimson" />}
                  {title}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

/** The icon for each filter, by its name in the address bar. */
const TAB_ICONS: Record<string, IconName> = {
  all: "list",
  open: "clock",
  waiting: "clock",
  upcoming: "calendar",
  past: "history",
  blocked: "ban",
};

export function Tabs({
  base,
  current,
  tabs,
}: {
  base: string;
  current: string;
  tabs: Record<string, string>;
}) {
  return (
    <nav aria-label="Filter" className="mb-5 flex flex-wrap gap-2">
      {Object.entries(tabs).map(([value, label]) => (
        <Link
          key={value}
          href={`${base}?view=${value}`}
          aria-current={value === current ? "page" : undefined}
          className="flex items-center gap-2 rounded-md border border-line bg-white px-4 py-2 font-semibold hover:border-crimson aria-[current=page]:border-crimson aria-[current=page]:bg-crimson aria-[current=page]:text-white"
        >
          {TAB_ICONS[value] && <LinkIcon name={TAB_ICONS[value]} className="size-[1.125rem]" />}
          {label}
        </Link>
      ))}
    </nav>
  );
}

export { dollars } from "./record-data";
