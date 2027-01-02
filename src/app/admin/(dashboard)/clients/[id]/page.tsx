import type { Metadata } from "next";
import { isObjectIdOrHexString, Types } from "mongoose";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/parts";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { bookingData, clientData, documentData, paymentData } from "@/components/admin/record-data";
import { ClientBookings, ClientDocuments, ClientPayments } from "@/components/admin/record-tables";
import { AddBooking, AddDocument, AddPayment, ClientInputsFull } from "@/components/admin/records";
import { ActionForm } from "@/components/ui/action-form";
import { IconLabel } from "@/components/ui/icon";
import { deleteClientAndLeave, editClient } from "@/server/actions/records";
import { Booking } from "@/server/models/booking";
import { Client } from "@/server/models/client";
import { Payment } from "@/server/models/request";
import { requireUser } from "@/server/services/auth";
import { findDocumentRequests } from "@/server/services/documents";

export const metadata: Metadata = { title: "Client" };

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  if (!isObjectIdOrHexString(id)) notFound();
  const [client, bookings, payments, documents] = await Promise.all([
    Client.findById(id).lean(),
    Booking.find({ client: id }).sort({ start: -1 }).lean(),
    Payment.find({ client: id }).sort({ createdAt: -1 }).lean(),
    findDocumentRequests({ client: new Types.ObjectId(id) }),
  ]);
  if (!client) notFound();
  const forClient = { id, name: client.name };

  return (
    <>
      <Link href="/admin/clients" className="link mb-4 inline-block">
        All clients
      </Link>
      <PageTitle icon="user" title={client.name}>
        <div className="flex flex-wrap items-center gap-4">
          <p className="font-display text-xl font-semibold">{client.reference}</p>
          <ConfirmButton
            label={`Delete ${client.name}`}
            text="Delete client"
            title="Delete this client?"
            subject={client.name}
            confirmLabel="Yes, delete"
            action={deleteClientAndLeave.bind(null, id)}
          >
            This cannot be undone. Their bookings, payments and documents must be deleted first.
          </ConfirmButton>
        </div>
      </PageTitle>
      <div className="grid items-start gap-8 xl:grid-cols-[1fr_1.5fr]">
        <section className="panel">
          <p className="mb-5 break-all">
            <a href={`mailto:${client.email}`} className="link">
              {client.email}
            </a>
          </p>
          <ActionForm action={editClient} submitLabel="Save client">
            <input type="hidden" name="id" value={id} />
            <ClientInputsFull client={clientData(client)} />
          </ActionForm>
        </section>
        <div className="grid gap-8">
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl sm:text-2xl">
                <IconLabel icon="calendar">Appointments</IconLabel>
              </h2>
              <AddBooking client={forClient} />
            </div>
            <ClientBookings list={`bookings:client:${id}`} rows={bookings.map(bookingData)} />
          </section>
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl sm:text-2xl">
                <IconLabel icon="card">Payments</IconLabel>
              </h2>
              <AddPayment client={forClient} />
            </div>
            <ClientPayments list={`payments:client:${id}`} rows={payments.map(paymentData)} />
          </section>
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl sm:text-2xl">
                <IconLabel icon="file">Documents</IconLabel>
              </h2>
              <AddDocument client={forClient} />
            </div>
            <ClientDocuments list={`documents:client:${id}`} rows={documents.map(documentData)} />
          </section>
        </div>
      </div>
    </>
  );
}
