import type { Metadata } from "next";
import { Suspense } from "react";
import { Pagination } from "@/components/admin/pagination";
import { PageTitle, Tabs } from "@/components/admin/parts";
import { paymentData } from "@/components/admin/record-data";
import { PaymentsTable } from "@/components/admin/record-tables";
import { AddPayment } from "@/components/admin/records";
import { TableSkeleton } from "@/components/admin/skeleton";
import { loadPage, PER_PAGE } from "@/lib/paging";
import { Payment } from "@/server/models/request";
import { requireUser } from "@/server/services/auth";

export const metadata: Metadata = { title: "Payments" };

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; page?: string }>;
}) {
  await requireUser();
  const { view, page } = await searchParams;
  const waiting = view === "waiting";
  const current = waiting ? "waiting" : "all";
  return (
    <>
      <PageTitle icon="card" title="Payments">
        <AddPayment />
      </PageTitle>
      <Tabs base="/admin/payments" current={current} tabs={{ all: "All", waiting: "Waiting only" }} />
      {/* The key shows the loading rows again on every switch between tabs or pages. */}
      <Suspense key={`${current}:${page}`} fallback={<TableSkeleton />}>
        <PaymentList current={current} page={page} />
      </Suspense>
    </>
  );
}

async function PaymentList({ current, page }: { current: "all" | "waiting"; page?: string }) {
  const match = current === "waiting" ? { status: "pending" as const } : {};
  const { paging, rows: payments } = await loadPage(
    page,
    () => Payment.countDocuments(match),
    (skip) => Payment.find(match).sort({ createdAt: -1 }).skip(skip).limit(PER_PAGE).lean(),
  );
  return (
    <>
      <PaymentsTable list={`payments:${current}:${paging.page}`} rows={payments.map(paymentData)} />
      <Pagination href={`/admin/payments?view=${current}`} paging={paging} />
    </>
  );
}
