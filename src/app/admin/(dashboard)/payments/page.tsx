import type { Metadata } from "next";
import { dollars, PageTitle, PERSON_COLUMNS, PersonCells, Table, Tabs } from "@/components/admin/parts";
import { StatusForm } from "@/components/admin/status-form";
import { methodName } from "@/lib/site";
import { PAYMENT_LABELS } from "@/lib/statuses";
import { formatDate } from "@/lib/time";
import { updatePaymentStatus } from "@/server/actions/admin";
import { Payment } from "@/server/models/request";
import { requireUser } from "@/server/services/auth";

export const metadata: Metadata = { title: "Payments" };

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  await requireUser();
  const waiting = (await searchParams).view === "waiting";
  const payments = await Payment.find(waiting ? { status: "pending" } : {})
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  return (
    <>
      <PageTitle icon="card" title="Payments" />
      <Tabs base="/admin/payments" current={waiting ? "waiting" : "all"} tabs={{ all: "All", waiting: "Waiting only" }} />
      <Table head={["Date", ...PERSON_COLUMNS, "Reference", "Amount", "Method", "Status"]} empty="No payments to show.">
        {payments.map((p) => (
          <tr key={p._id.toString()}>
            <td>{formatDate(p.createdAt)}</td>
            <PersonCells id={p.client.toString()} name={p.name} email={p.email} phone={p.phone} />
            <td>{p.reference}</td>
            <td>{dollars(p.amountCents)}</td>
            <td>{methodName(p.method)}</td>
            <td>
              <StatusForm
                action={updatePaymentStatus}
                id={p._id.toString()}
                status={p.status}
                options={PAYMENT_LABELS}
                label={`Payment status for ${p.name}`}
              />
              {p.paidAt && <span className="mt-1.5 block text-slate">Paid {formatDate(p.paidAt)}</span>}
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
