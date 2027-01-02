import type { Types } from "mongoose";
import { methodName, serviceName } from "@/lib/site";
import { BOOKING_LABELS, DOCUMENT_LABELS, MESSAGE_LABELS, PAYMENT_LABELS } from "@/lib/statuses";
import { formatDate, formatDateTime, formatTime } from "@/lib/time";
import type { IBooking } from "@/server/models/booking";
import type { IClient } from "@/server/models/client";
import type { IMessage, IPayment } from "@/server/models/request";
import type { DocumentRequestWithFiles } from "@/server/services/documents";

// Turns database records into plain values for the Redux store, the tables and their buttons.

type Saved<T> = T & { _id: Types.ObjectId };
type Details = [term: string, value: string][];

export const dollars = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

const contact = (r: { name: string; email: string; phone: string }): Details => [
  ["Name", r.name],
  ["Email", r.email],
  ["Phone", r.phone],
];

export const bookingData = (b: Saved<IBooking>) => ({
  id: b._id.toString(),
  clientId: b.client.toString(),
  name: b.name,
  email: b.email,
  phone: b.phone,
  service: b.service,
  serviceText: serviceName(b.service),
  mode: b.mode,
  hours: b.hours,
  notes: b.notes,
  status: b.status,
  when: formatDateTime(b.start),
  dateAndTime: `${formatDate(b.start)}, ${formatTime(b.start)}`,
  token: b.manageToken,
  details: [
    ...contact(b),
    ["Date", formatDate(b.start)],
    ["Time", formatTime(b.start)],
    ["Length", b.hours === 2 ? "2 hours" : "1 hour"],
    ["Service", serviceName(b.service)],
    ["Where", b.mode === "online" ? "Online" : "At the office"],
    ["Status", BOOKING_LABELS[b.status]],
    ["Reference", b.reference],
    ["Client's notes", b.notes || "None"],
    ["Came from", b.source],
    ["Booked on", formatDateTime(b.createdAt)],
  ] as Details,
});
export type BookingData = ReturnType<typeof bookingData>;

export const paymentData = (p: Saved<IPayment>) => ({
  id: p._id.toString(),
  clientId: p.client.toString(),
  name: p.name,
  email: p.email,
  phone: p.phone,
  reference: p.reference,
  date: formatDate(p.createdAt),
  paidOn: p.paidAt ? formatDate(p.paidAt) : null,
  amount: p.amountCents / 100,
  amountText: dollars(p.amountCents),
  method: p.method,
  methodText: methodName(p.method),
  status: p.status,
  details: [
    ...contact(p),
    ["Amount", dollars(p.amountCents)],
    ["Method", methodName(p.method)],
    ["Status", PAYMENT_LABELS[p.status]],
    ["Paid on", p.paidAt ? formatDate(p.paidAt) : "Not paid yet"],
    ["Reference", p.reference],
    ["Came from", p.source],
    ["Date", formatDateTime(p.createdAt)],
  ] as Details,
});
export type PaymentData = ReturnType<typeof paymentData>;

export const documentData = (d: DocumentRequestWithFiles) => ({
  id: d._id.toString(),
  clientId: d.client.toString(),
  name: d.name,
  email: d.email,
  phone: d.phone,
  reference: d.reference,
  date: formatDate(d.createdAt),
  service: d.service,
  serviceText: serviceName(d.service),
  status: d.status,
  files: d.files.map((file) => ({ id: file._id.toString(), name: file.name })),
  details: [
    ...contact(d),
    ["Service", serviceName(d.service)],
    ["Status", DOCUMENT_LABELS[d.status]],
    ["Reference", d.reference],
    ["Came from", d.source],
    ["Date", formatDateTime(d.createdAt)],
  ] as Details,
});
export type DocumentData = ReturnType<typeof documentData>;

export const messageData = (m: Saved<IMessage>) => ({
  id: m._id.toString(),
  date: formatDate(m.createdAt),
  name: m.name,
  email: m.email,
  phone: m.phone,
  message: m.message,
  status: m.status,
  details: [
    ...contact(m),
    ["Message", m.message],
    ["Status", MESSAGE_LABELS[m.status]],
    ["Came from", m.source],
    ["Date", formatDateTime(m.createdAt)],
  ] as Details,
});
export type MessageData = ReturnType<typeof messageData>;

export const clientData = (c: Saved<IClient>) => ({
  id: c._id.toString(),
  name: c.name,
  email: c.email,
  phone: c.phone,
  notes: c.notes,
  reference: c.reference,
  source: c.source,
  date: formatDate(c.createdAt),
});
export type ClientData = ReturnType<typeof clientData>;
