export const PER_PAGE = 10;

export type Paging = { page: number; pages: number; total: number; skip: number };

/** Works out the page to show. A page past the end, such as after deleting its last record, gives the last page. */
export function getPaging(asked: string | undefined, total: number): Paging {
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const wanted = Number(asked);
  const page = Number.isInteger(wanted) ? Math.min(Math.max(wanted, 1), pages) : 1;
  return { page, pages, total, skip: (page - 1) * PER_PAGE };
}

// Far past any real list, but small enough for the database to accept.
const MAX_PAGE = 1_000_000;

/** Counts the records and reads the asked page at the same time. Reads again only if that page is past the end. */
export async function loadPage<T>(
  asked: string | undefined,
  count: () => PromiseLike<number>,
  read: (skip: number) => PromiseLike<T[]>,
): Promise<{ paging: Paging; rows: T[] }> {
  const guess = getPaging(asked, MAX_PAGE * PER_PAGE);
  const [total, rows] = await Promise.all([count(), read(guess.skip)]);
  const paging = getPaging(asked, total);
  return { paging, rows: paging.page === guess.page ? rows : await read(paging.skip) };
}
