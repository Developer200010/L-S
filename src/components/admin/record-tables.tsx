"use client";

import { memo } from "react";
import { BOOKING_LABELS, DOCUMENT_LABELS, MESSAGE_LABELS, PAYMENT_LABELS } from "@/lib/statuses";
import { useRecords } from "@/store/hooks";
import { PERSON_COLUMNS, PersonCells, Table } from "./parts";
import type { BookingData, ClientData, DocumentData, MessageData, PaymentData } from "./record-data";
import * as records from "./records";
import { StatusBadge, StatusForm as Status } from "./status-form";

// Each table keeps its rows in the Redux store under the name given in `list`.

// Changing one row leaves the buttons and dialogs of the others alone.
const StatusForm = memo(Status);
const BookingActions = memo(records.BookingActions);
const PaymentActions = memo(records.PaymentActions);
const DocumentActions = memo(records.DocumentActions);
const MessageActions = memo(records.MessageActions);
const ClientActions = memo(records.ClientActions);

type Props<T> = { list: string; rows: T[] };

export function BookingsTable({ list, rows }: Props<BookingData>) {
  const bookings = useRecords("bookings", list, rows);
  return (
    <Table head={["Date and time", ...PERSON_COLUMNS, "Service", "Status", "Actions"]} empty="No bookings here yet.">
      {bookings.map((b) => (
        <tr key={b.id}>
          <td>
            <strong>{b.dateAndTime}</strong>
          </td>
          <PersonCells id={b.clientId} name={b.name} email={b.email} phone={b.phone} />
          <td>{b.serviceText}</td>
          <td>
            <StatusForm kind="bookings" id={b.id} status={b.status} options={BOOKING_LABELS} label={`Status for ${b.name}`} />
          </td>
          <td>
            <BookingActions booking={b} />
          </td>
        </tr>
      ))}
    </Table>
  );
}

export function UpcomingTable({ list, rows }: Props<BookingData>) {
  const bookings = useRecords("bookings", list, rows);
  return (
    <Table head={["When", ...PERSON_COLUMNS, "Service", "Where"]} empty="No upcoming appointments yet.">
      {bookings.map((b) => (
        <tr key={b.id}>
          <td>{b.when}</td>
          <PersonCells id={b.clientId} name={b.name} email={b.email} phone={b.phone} />
          <td>{b.serviceText}</td>
          <td>{b.mode === "online" ? "Online" : "Office"}</td>
        </tr>
      ))}
    </Table>
  );
}

export function PaymentsTable({ list, rows }: Props<PaymentData>) {
  const payments = useRecords("payments", list, rows);
  return (
    <Table head={["Date", ...PERSON_COLUMNS, "Reference", "Amount", "Method", "Status", "Actions"]} empty="No payments to show.">
      {payments.map((p) => (
        <tr key={p.id}>
          <td>{p.date}</td>
          <PersonCells id={p.clientId} name={p.name} email={p.email} phone={p.phone} />
          <td>{p.reference}</td>
          <td>{p.amountText}</td>
          <td>{p.methodText}</td>
          <td>
            <StatusForm kind="payments" id={p.id} status={p.status} options={PAYMENT_LABELS} label={`Payment status for ${p.name}`} />
            {p.status === "paid" && p.paidOn && <span className="mt-1.5 block text-slate">Paid {p.paidOn}</span>}
          </td>
          <td>
            <PaymentActions payment={p} />
          </td>
        </tr>
      ))}
    </Table>
  );
}

export function DocumentsTable({ list, rows }: Props<DocumentData>) {
  const requests = useRecords("documents", list, rows);
  return (
    <Table head={["Date", ...PERSON_COLUMNS, "Reference", "Service", "Files", "Status", "Actions"]} empty="No upload requests to show.">
      {requests.map((r) => (
        <tr key={r.id}>
          <td>{r.date}</td>
          <PersonCells id={r.clientId} name={r.name} email={r.email} phone={r.phone} />
          <td>{r.reference}</td>
          <td>{r.serviceText}</td>
          <td>
            <ul className="space-y-1">
              {r.files.map((file) => (
                <li key={file.id}>
                  <a
                    href={`/api/documents/${file.id}`}
                    download
                    title={file.name}
                    className="link inline-block max-w-56 truncate align-bottom"
                  >
                    {file.name}
                  </a>
                </li>
              ))}
            </ul>
          </td>
          <td>
            <StatusForm kind="documents" id={r.id} status={r.status} options={DOCUMENT_LABELS} label={`Document status for ${r.name}`} />
          </td>
          <td>
            <DocumentActions request={r} />
          </td>
        </tr>
      ))}
    </Table>
  );
}

export function MessagesTable({ list, rows }: Props<MessageData>) {
  const messages = useRecords("messages", list, rows);
  return (
    <Table head={["Date", ...PERSON_COLUMNS, "Message", "Status", "Actions"]} empty="No messages yet.">
      {messages.map((m) => (
        <tr key={m.id}>
          <td>{m.date}</td>
          <PersonCells name={m.name} email={m.email} phone={m.phone} />
          <td className="max-w-lg min-w-72 break-words whitespace-pre-line">{m.message}</td>
          <td>
            <StatusForm kind="messages" id={m.id} status={m.status} options={MESSAGE_LABELS} label={`Status for the message from ${m.name}`} />
          </td>
          <td>
            <MessageActions message={m} />
          </td>
        </tr>
      ))}
    </Table>
  );
}

export function ClientsTable({ list, rows }: Props<ClientData>) {
  const clients = useRecords("clients", list, rows);
  return (
    <Table
      head={[...PERSON_COLUMNS, "Reference", "Came from", "First contact", "Actions"]}
      empty="Clients appear here after their first booking, payment or upload request."
    >
      {clients.map((c) => (
        <tr key={c.id}>
          <PersonCells id={c.id} name={c.name} email={c.email} phone={c.phone} />
          <td>{c.reference}</td>
          <td className="break-all">{c.source}</td>
          <td>{c.date}</td>
          <td>
            <ClientActions client={c} />
          </td>
        </tr>
      ))}
    </Table>
  );
}

// The shorter tables on one client's page.

export function ClientBookings({ list, rows }: Props<BookingData>) {
  const bookings = useRecords("bookings", list, rows);
  return (
    <Table head={["When", "Service", "Status", "Actions"]} empty="No appointments yet.">
      {bookings.map((b) => (
        <tr key={b.id}>
          <td>{b.when}</td>
          <td>{b.serviceText}</td>
          <td><StatusBadge status={b.status} text={BOOKING_LABELS[b.status]} /></td>
          <td><BookingActions booking={b} /></td>
        </tr>
      ))}
    </Table>
  );
}

export function ClientPayments({ list, rows }: Props<PaymentData>) {
  const payments = useRecords("payments", list, rows);
  return (
    <Table head={["Date", "Amount", "Method", "Status", "Actions"]} empty="No payments yet.">
      {payments.map((p) => (
        <tr key={p.id}>
          <td>{p.date}</td>
          <td>{p.amountText}</td>
          <td>{p.methodText}</td>
          <td><StatusBadge status={p.status} text={PAYMENT_LABELS[p.status]} /></td>
          <td><PaymentActions payment={p} /></td>
        </tr>
      ))}
    </Table>
  );
}

export function ClientDocuments({ list, rows }: Props<DocumentData>) {
  const documents = useRecords("documents", list, rows);
  return (
    <Table head={["Date", "Service", "Status", "Actions"]} empty="No upload requests yet.">
      {documents.map((d) => (
        <tr key={d.id}>
          <td>{d.date}</td>
          <td>{d.serviceText}</td>
          <td><StatusBadge status={d.status} text={DOCUMENT_LABELS[d.status]} /></td>
          <td><DocumentActions request={d} /></td>
        </tr>
      ))}
    </Table>
  );
}
