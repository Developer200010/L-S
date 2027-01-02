import type { Metadata } from "next";
import { Suspense } from "react";
import { Pagination } from "@/components/admin/pagination";
import { PageTitle, Tabs } from "@/components/admin/parts";
import { documentData } from "@/components/admin/record-data";
import { DocumentsTable } from "@/components/admin/record-tables";
import { AddDocument } from "@/components/admin/records";
import { TableSkeleton } from "@/components/admin/skeleton";
import { loadPage, PER_PAGE } from "@/lib/paging";
import { DocumentRequest } from "@/server/models/request";
import { requireUser } from "@/server/services/auth";
import { findDocumentRequests } from "@/server/services/documents";

export const metadata: Metadata = { title: "Documents" };

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; page?: string }>;
}) {
  await requireUser();
  const { view, page } = await searchParams;
  const open = view === "open";
  const current = open ? "open" : "all";
  return (
    <>
      <PageTitle icon="file" title="Documents">
        <AddDocument />
      </PageTitle>
      <Tabs base="/admin/documents" current={current} tabs={{ all: "All", open: "Still open only" }} />
      {/* The key shows the loading rows again on every switch between tabs or pages. */}
      <Suspense key={`${current}:${page}`} fallback={<TableSkeleton />}>
        <DocumentList current={current} page={page} />
      </Suspense>
    </>
  );
}

async function DocumentList({ current, page }: { current: "all" | "open"; page?: string }) {
  const match = current === "open" ? { status: { $ne: "received" as const } } : {};
  const { paging, rows: requests } = await loadPage(
    page,
    () => DocumentRequest.countDocuments(match),
    (skip) => findDocumentRequests(match, { skip, limit: PER_PAGE }),
  );
  return (
    <>
      <DocumentsTable list={`documents:${current}:${paging.page}`} rows={requests.map(documentData)} />
      <Pagination href={`/admin/documents?view=${current}`} paging={paging} />
    </>
  );
}
