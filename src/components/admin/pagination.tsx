import Link from "next/link";
import { PER_PAGE, type Paging } from "@/lib/paging";

const ITEM = "grid min-h-11 min-w-11 place-items-center rounded-md border px-3 font-semibold";
const LINK = `${ITEM} border-line bg-white hover:border-crimson aria-[current=page]:border-crimson aria-[current=page]:bg-crimson aria-[current=page]:text-white`;

/** The first and last page, and the ones around the current page. */
const nearby = (page: number, pages: number) =>
  Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);

/** Links to the other pages of a list. `href` is the list's address, with its filter if it has one. */
export function Pagination({ href, paging: { page, pages, total, skip } }: { href: string; paging: Paging }) {
  if (pages < 2) return null;
  const to = (n: number) => `${href}${href.includes("?") ? "&" : "?"}page=${n}`;
  const step = (n: number, label: string) =>
    n < 1 || n > pages ? (
      <span aria-disabled="true" className={`${ITEM} border-line text-slate opacity-50`}>
        {label}
      </span>
    ) : (
      <Link href={to(n)} className={LINK}>
        {label}
      </Link>
    );

  return (
    <nav aria-label="Pages" className="mt-5 flex flex-wrap items-center justify-between gap-4">
      <p className="text-slate">
        Showing {skip + 1} to {Math.min(skip + PER_PAGE, total)} of {total}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {step(page - 1, "Previous")}
        {nearby(page, pages).map((n, i, shown) => (
          <span key={n} className="flex items-center gap-2">
            {i > 0 && n - shown[i - 1] > 1 && <span aria-hidden="true">...</span>}
            <Link href={to(n)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} className={LINK}>
              {n}
            </Link>
          </span>
        ))}
        {step(page + 1, "Next")}
      </div>
    </nav>
  );
}
