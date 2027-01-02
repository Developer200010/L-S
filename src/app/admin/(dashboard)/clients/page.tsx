import type { Metadata } from "next";
import { Suspense } from "react";
import { Pagination } from "@/components/admin/pagination";
import { PageTitle } from "@/components/admin/parts";
import { clientData } from "@/components/admin/record-data";
import { ClientsTable } from "@/components/admin/record-tables";
import { AddClient } from "@/components/admin/records";
import { TableSkeleton } from "@/components/admin/skeleton";
import { loadPage, PER_PAGE } from "@/lib/paging";
import { Client } from "@/server/models/client";
import { requireUser } from "@/server/services/auth";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireUser();
  const { page } = await searchParams;
  return (
    <>
      <PageTitle icon="people" title="Clients">
        <AddClient />
      </PageTitle>
      {/* The key shows the loading rows again on every switch between pages. */}
      <Suspense key={page} fallback={<TableSkeleton />}>
        <ClientList page={page} />
      </Suspense>
    </>
  );
}

async function ClientList({ page }: { page?: string }) {
  const { paging, rows: clients } = await loadPage(
    page,
    () => Client.countDocuments(),
    (skip) => Client.find().sort({ createdAt: -1 }).skip(skip).limit(PER_PAGE).lean(),
  );
  return (
    <>
      <ClientsTable list={`clients:all:${paging.page}`} rows={clients.map(clientData)} />
      <Pagination href="/admin/clients" paging={paging} />
    </>
  );
}
