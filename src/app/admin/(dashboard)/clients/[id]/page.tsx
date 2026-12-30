import type { Metadata } from "next";
import { isValidObjectId } from "mongoose";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dollars, PageTitle, Table } from "@/components/admin/parts";
import { StatusBadge } from "@/components/admin/status-form";
import { ActionForm } from "@/components/ui/action-form";
import { Field, TextArea } from "@/components/ui/fields";
import { IconLabel } from "@/components/ui/icon";
import { methodName, serviceName } from "@/lib/site";
import { BOOKING_LABELS, DOCUMENT_LABELS, PAYMENT_LABELS } from "@/lib/statuses";
import { formatDate, formatDateTime } from "@/lib/time";
import { saveClient } from "@/server/actions/admin";
import { Booking } from "@/server/models/booking";
import { Client } from "@/server/models/client";
import { DocumentRequest, Payment } from "@/server/models/request";
import { requireUser } from "@/server/services/auth";

export const metadata: Metadata = { title: "Client" };

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const client = await Client.findById(id).lean();
  if (!client) notFound();
  const [bookings, payments, documents] = await Promise.all([
    Booking.find({ client: client._id }).sort({ start: -1 }).lean(),
    Payment.find({ client: client._id }).sort({ createdAt: -1 }).lean(),
    DocumentRequest.find({ client: client._id }).sort({ createdAt: -1 }).lean(),
  ]);

  return (
    <>
      <Link href="/admin/clients" className="link mb-4 inline-block">
        All clients
      </Link>
      <PageTitle icon="user" title={client.name}>
        <p className="font-display text-xl font-semibold">{client.reference}</p>
      </PageTitle>
      <div className="grid items-start gap-8 xl:grid-cols-[1fr_1.5fr]">
        <section className="panel">
          <p className="mb-5 break-all">
            <a href={`mailto:${client.email}`} className="link">
              {client.email}
            </a>
          </p>
          <ActionForm action={saveClient} submitLabel="Save client">
            <input type="hidden" name="id" value={id} />
            <Field label="Name" name="name" icon="user" defaultValue={client.name} required />
            <Field label="Phone" name="phone" icon="phone" defaultValue={client.phone} required />
            <TextArea
              label="Private notes"
              name="notes"
              defaultValue={client.notes}
              rows={6}
              hint="Do not store Social Security or bank account numbers here."
            />
          </ActionForm>
        </section>
        <div className="grid gap-8">
          <section>
            <h2 className="mb-3 text-xl sm:text-2xl">
          <IconLabel icon="calendar">Appointments</IconLabel>
        </h2>
            <Table head={["When", "Service", "Status"]} empty="No appointments yet.">
              {bookings.map((b) => (
                <tr key={b._id.toString()}>
                  <td>{formatDateTime(b.start)}</td>
                  <td>{serviceName(b.service)}</td>
                  <td><StatusBadge status={b.status} text={BOOKING_LABELS[b.status]} /></td>
                </tr>
              ))}
            </Table>
          </section>
          <section>
            <h2 className="mb-3 text-xl sm:text-2xl">
          <IconLabel icon="card">Payments</IconLabel>
        </h2>
            <Table head={["Date", "Amount", "Method", "Status"]} empty="No payments yet.">
              {payments.map((p) => (
                <tr key={p._id.toString()}>
                  <td>{formatDate(p.createdAt)}</td>
                  <td>{dollars(p.amountCents)}</td>
                  <td>{methodName(p.method)}</td>
                  <td><StatusBadge status={p.status} text={PAYMENT_LABELS[p.status]} /></td>
                </tr>
              ))}
            </Table>
          </section>
          <section>
            <h2 className="mb-3 text-xl sm:text-2xl">
          <IconLabel icon="file">Documents</IconLabel>
        </h2>
            <Table head={["Date", "Service", "Status"]} empty="No upload requests yet.">
              {documents.map((d) => (
                <tr key={d._id.toString()}>
                  <td>{formatDate(d.createdAt)}</td>
                  <td>{serviceName(d.service)}</td>
                  <td><StatusBadge status={d.status} text={DOCUMENT_LABELS[d.status]} /></td>
                </tr>
              ))}
            </Table>
          </section>
        </div>
      </div>
    </>
  );
}
