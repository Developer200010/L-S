import type { Metadata } from "next";
import { Suspense } from "react";
import { Pagination } from "@/components/admin/pagination";
import { PageTitle } from "@/components/admin/parts";
import { messageData } from "@/components/admin/record-data";
import { MessagesTable } from "@/components/admin/record-tables";
import { AddMessage } from "@/components/admin/records";
import { TableSkeleton } from "@/components/admin/skeleton";
import { loadPage, PER_PAGE } from "@/lib/paging";
import { Message } from "@/server/models/request";
import { requireUser } from "@/server/services/auth";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireUser();
  const { page } = await searchParams;
  return (
    <>
      <PageTitle icon="message" title="Messages">
        <AddMessage />
      </PageTitle>
      {/* The key shows the loading rows again on every switch between pages. */}
      <Suspense key={page} fallback={<TableSkeleton />}>
        <MessageList page={page} />
      </Suspense>
    </>
  );
}

async function MessageList({ page }: { page?: string }) {
  const { paging, rows: messages } = await loadPage(
    page,
    () => Message.countDocuments(),
    (skip) => Message.find().sort({ createdAt: -1 }).skip(skip).limit(PER_PAGE).lean(),
  );
  return (
    <>
      <MessagesTable list={`messages:all:${paging.page}`} rows={messages.map(messageData)} />
      <Pagination href="/admin/messages" paging={paging} />
    </>
  );
}
