"use server";

import { isObjectIdOrHexString } from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkAll, InputError, oneOf, person, required, text } from "@/lib/form-data";
import { PAYMENT_METHODS, SERVICE_IDS } from "@/lib/site";
import { connectToDatabase } from "@/server/db/mongodb";
import { Booking, BOOKING_STATUSES, Slot } from "@/server/models/booking";
import { Client } from "@/server/models/client";
import {
  ClientFile,
  DOCUMENT_STATUSES,
  DocumentRequest,
  Message,
  MESSAGE_STATUSES,
  Payment,
  PAYMENT_STATUSES,
} from "@/server/models/request";
import { requireUser } from "@/server/services/auth";
import { createBooking, updateBooking } from "@/server/services/bookings";
import { readClientFiles } from "@/server/services/client-files";
import { findOrCreateClient } from "@/server/services/clients";
import { failure } from "@/server/services/failure";
import type { FormState } from "@/types/forms";

/** Shown as "Came from", so the reports can tell these from website visitors. */
const SOURCE = "Added by staff";

async function run(work: () => Promise<string>): Promise<FormState> {
  await requireUser();
  try {
    await connectToDatabase();
    const message = await work();
    revalidatePath("/admin", "layout");
    return { ok: true, message };
  } catch (error) {
    return failure(error);
  }
}

/** Ids come from the browser, so anything that is not one is refused. */
function checkId(value: unknown): string {
  if (typeof value !== "string" || !isObjectIdOrHexString(value)) {
    throw new InputError("That record no longer exists.");
  }
  return value;
}

function found<T>(record: T): NonNullable<T> {
  if (!record) throw new InputError("That record no longer exists.");
  return record;
}

/** The chosen client, or the person typed in. An email we already know always means that client. */
async function contactFor(id: string, typed: ReturnType<typeof person> | null) {
  const client = id ? found(await Client.findById(checkId(id)).lean()) : await Client.findOne({ email: typed?.email }).lean();
  const { name, email, phone } = client ?? typed!;
  return { name, email, phone, source: SOURCE };
}

/** Name, email and phone are only on the form when no client is chosen yet. */
const typedPerson = (data: FormData) => (text(data, "client") ? null : person(data));

const service = (data: FormData) => oneOf(text(data, "service"), SERVICE_IDS, "a service");

const hasFiles = (data: FormData) => data.getAll("files").some((file) => file instanceof File && file.size > 0);

// Bookings

const bookingFields = (data: FormData) => ({
  service: () => service(data),
  mode: () => oneOf(text(data, "mode"), ["in-person", "online"] as const, "where to meet"),
});

export async function addBooking(_: FormState, data: FormData): Promise<FormState> {
  return run(async () => {
    const { typed, day, hour, ...fields } = checkAll({
      typed: () => typedPerson(data),
      ...bookingFields(data),
      day: () => required(data, "day", "a date"),
      hour: () => Number(required(data, "hour", "a start time")),
    });
    await createBooking({
      ...(await contactFor(text(data, "client"), typed)),
      ...fields,
      hours: text(data, "hours") === "2" ? 2 : 1,
      notes: text(data, "notes", 1000),
      day,
      hour,
    });
    return "Booking added.";
  });
}

export async function editBooking(_: FormState, data: FormData): Promise<FormState> {
  return run(async () => {
    const { status, ...fields } = checkAll({
      ...bookingFields(data),
      status: () => oneOf(text(data, "status"), BOOKING_STATUSES, "a status"),
    });
    // The date and time are only sent when they are being changed.
    const time = data.has("day")
      ? checkAll({
          day: () => required(data, "day", "a date"),
          hour: () => Number(required(data, "hour", "a start time")),
        })
      : null;
    await updateBooking(
      checkId(text(data, "id")),
      { ...fields, status, hours: text(data, "hours") === "2" ? 2 : 1, notes: text(data, "notes", 1000) },
      time,
    );
    return "Booking saved.";
  });
}

export async function deleteBooking(id: string): Promise<FormState> {
  return run(async () => {
    const booking = found(await Booking.findByIdAndDelete(checkId(id)));
    await Slot.deleteMany({ booking: booking._id });
    return "Booking deleted.";
  });
}

// Payments

const paymentFields = (data: FormData) => ({
  amountCents: () => {
    const amount = Number(required(data, "amount", "an amount"));
    if (!Number.isFinite(amount) || amount < 0) throw new InputError("The amount must be a number, such as 30.");
    return Math.round(amount * 100);
  },
  method: () => oneOf(text(data, "method"), PAYMENT_METHODS.map((m) => m.id), "a payment method"),
  status: () => oneOf(text(data, "status"), PAYMENT_STATUSES, "a status"),
});

export async function addPayment(_: FormState, data: FormData): Promise<FormState> {
  return run(async () => {
    const { typed, ...fields } = checkAll({ typed: () => typedPerson(data), ...paymentFields(data) });
    const contact = await contactFor(text(data, "client"), typed);
    const client = await findOrCreateClient(contact);
    await Payment.create({
      ...contact,
      ...fields,
      client: client._id,
      reference: client.reference,
      paidAt: fields.status === "paid" ? new Date() : null,
    });
    return "Payment added.";
  });
}

export async function editPayment(_: FormState, data: FormData): Promise<FormState> {
  return run(async () => {
    const fields = checkAll(paymentFields(data));
    const payment = found(await Payment.findById(checkId(text(data, "id"))));
    // The day it was paid stays the same unless the status changes.
    if (fields.status !== payment.status) payment.paidAt = fields.status === "paid" ? new Date() : null;
    payment.set(fields);
    await payment.save();
    return "Payment saved.";
  });
}

export async function deletePayment(id: string): Promise<FormState> {
  return run(async () => {
    found(await Payment.findByIdAndDelete(checkId(id)));
    return "Payment deleted.";
  });
}

// Documents

const documentFields = (data: FormData) => ({
  service: () => service(data),
  status: () => oneOf(text(data, "status"), DOCUMENT_STATUSES, "a status"),
});

export async function addDocument(_: FormState, data: FormData): Promise<FormState> {
  return run(async () => {
    const { typed, ...fields } = checkAll({ typed: () => typedPerson(data), ...documentFields(data) });
    const files = hasFiles(data) ? await readClientFiles(data) : [];
    const contact = await contactFor(text(data, "client"), typed);
    const client = await findOrCreateClient(contact);
    const request = await DocumentRequest.create({
      ...contact,
      ...fields,
      client: client._id,
      reference: client.reference,
    });
    try {
      await ClientFile.insertMany(files.map((file) => ({ ...file, request: request._id })));
    } catch (error) {
      // Leave nothing half saved, so trying again starts clean.
      await ClientFile.deleteMany({ request: request._id });
      await request.deleteOne();
      throw error;
    }
    return "Document request added.";
  });
}

export async function editDocument(_: FormState, data: FormData): Promise<FormState> {
  return run(async () => {
    const fields = checkAll(documentFields(data));
    const files = hasFiles(data) ? await readClientFiles(data) : [];
    const request = found(await DocumentRequest.findById(checkId(text(data, "id"))));
    await ClientFile.insertMany(files.map((file) => ({ ...file, request: request._id })));
    request.set(fields);
    await request.save();
    return "Document request saved.";
  });
}

export async function deleteDocument(id: string): Promise<FormState> {
  return run(async () => {
    const request = found(await DocumentRequest.findById(checkId(id)));
    // The files go first, so a failure never leaves private files with nothing pointing to them.
    await ClientFile.deleteMany({ request: request._id });
    await request.deleteOne();
    return "Document request deleted.";
  });
}

export async function deleteFile(id: string): Promise<FormState> {
  return run(async () => {
    found(await ClientFile.findByIdAndDelete(checkId(id)).select("_id"));
    return "File deleted.";
  });
}

// Messages

const messageFields = (data: FormData) => ({
  contact: () => person(data),
  message: () => required(data, "message", "the message", 3000),
  status: () => oneOf(text(data, "status"), MESSAGE_STATUSES, "a status"),
});

export async function addMessage(_: FormState, data: FormData): Promise<FormState> {
  return run(async () => {
    const { contact, ...fields } = checkAll(messageFields(data));
    await Message.create({ ...contact, ...fields, source: SOURCE });
    return "Message added.";
  });
}

export async function editMessage(_: FormState, data: FormData): Promise<FormState> {
  return run(async () => {
    const { contact, ...fields } = checkAll(messageFields(data));
    found(await Message.findByIdAndUpdate(checkId(text(data, "id")), { $set: { ...contact, ...fields } }));
    return "Message saved.";
  });
}

export async function deleteMessage(id: string): Promise<FormState> {
  return run(async () => {
    found(await Message.findByIdAndDelete(checkId(id)));
    return "Message deleted.";
  });
}

// Clients

const EMAIL_TAKEN = "Another client already uses this email.";

export async function addClient(_: FormState, data: FormData): Promise<FormState> {
  return run(async () => {
    const contact = person(data);
    if (await Client.exists({ email: contact.email })) throw new InputError(EMAIL_TAKEN, { email: EMAIL_TAKEN });
    const client = await findOrCreateClient({ ...contact, source: SOURCE });
    const notes = text(data, "notes", 5000);
    if (notes) await Client.updateOne({ _id: client._id }, { $set: { notes } });
    return "Client added.";
  });
}

export async function editClient(_: FormState, data: FormData): Promise<FormState> {
  return run(async () => {
    const id = checkId(text(data, "id"));
    const contact = person(data);
    if (await Client.exists({ email: contact.email, _id: { $ne: id } })) {
      throw new InputError(EMAIL_TAKEN, { email: EMAIL_TAKEN });
    }
    found(await Client.findByIdAndUpdate(id, { $set: { ...contact, notes: text(data, "notes", 5000) } }));
    // Each record keeps its own copy of the contact details, for fast lists.
    await Promise.all([
      Booking.updateMany({ client: id }, { $set: contact }),
      Payment.updateMany({ client: id }, { $set: contact }),
      DocumentRequest.updateMany({ client: id }, { $set: contact }),
    ]);
    return "Client saved.";
  });
}

export async function deleteClient(id: string): Promise<FormState> {
  return run(async () => {
    const client = checkId(id);
    const counts = await Promise.all([
      Booking.countDocuments({ client }),
      Payment.countDocuments({ client }),
      DocumentRequest.countDocuments({ client }),
    ]);
    const left = ["booking", "payment", "document request"].flatMap((name, i) =>
      counts[i] ? [`${counts[i]} ${name}${counts[i] === 1 ? "" : "s"}`] : [],
    );
    if (left.length) {
      throw new InputError(`This client still has ${new Intl.ListFormat("en-US").format(left)}. Delete those first.`);
    }
    found(await Client.findByIdAndDelete(client));
    return "Client deleted.";
  });
}

/** For the client's own page, which is gone afterwards. */
export async function deleteClientAndLeave(id: string): Promise<FormState> {
  const result = await deleteClient(id);
  if (result.ok) redirect("/admin/clients");
  return result;
}
