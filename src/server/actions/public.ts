"use server";

import { revalidatePath } from "next/cache";
import { InputError, oneOf, person, required, text } from "@/lib/form-data";
import { PAYMENT_METHODS, SERVICE_IDS, SERVICES, serviceName } from "@/lib/site";
import { formatDateTime } from "@/lib/time";
import { ClientFile, DocumentRequest, Message, Payment } from "@/server/models/request";
import { cancelByToken, createBooking, moveByToken } from "@/server/services/bookings";
import { readClientFiles } from "@/server/services/client-files";
import { findOrCreateClient } from "@/server/services/clients";
import { getContent } from "@/server/services/content";
import { rateLimit } from "@/server/services/rate-limit";
import type { FormState } from "@/types/forms";

async function handle(
  name: string,
  data: FormData,
  run: () => Promise<FormState>,
): Promise<FormState> {
  // Hidden field that people never see. Bots fill it in.
  if (text(data, "company")) return { ok: true, message: "Thank you." };
  try {
    await rateLimit(name, 30, 60);
    return await run();
  } catch (error) {
    if (error instanceof InputError) return { message: error.message };
    console.error(`${name} failed:`, error);
    return { message: "Something went wrong on our side. Please try again or call us." };
  }
}

const sourceOf = (data: FormData) => text(data, "source", 80) || "Direct";

export async function submitBooking(_: FormState, data: FormData): Promise<FormState> {
  return handle("booking", data, async () => {
    const service = oneOf(text(data, "service"), SERVICE_IDS, "a service");
    const mode = oneOf(text(data, "mode"), ["in-person", "online"] as const, "how to meet");
    const hour = Number(required(data, "hour", "a time"));
    const booking = await createBooking({
      ...person(data),
      service,
      mode,
      hours: text(data, "hours") === "2" ? 2 : 1,
      day: required(data, "day", "a date"),
      hour,
      notes: text(data, "notes", 1000),
      source: sourceOf(data),
    });
    return {
      ok: true,
      title: "Appointment booked",
      message: `You are booked for ${formatDateTime(booking.start)}.`,
      reference: booking.reference,
      lines: SERVICES.find((s) => s.id === service)?.bring,
      links: [
        { label: "Change or cancel this appointment", href: `/book/manage/${booking.manageToken}` },
        { label: "Send your documents", href: "/upload-documents" },
        ...(service === "tax-preparation"
          ? [{ label: "Pay the processing fee", href: "/pay" }]
          : []),
      ],
    };
  });
}

export async function moveBooking(
  token: string,
  _: FormState,
  data: FormData,
): Promise<FormState> {
  return handle("move-booking", data, async () => {
    const booking = await moveByToken(
      token,
      required(data, "day", "a date"),
      Number(required(data, "hour", "a time")),
    );
    revalidatePath(`/book/manage/${token}`);
    return { ok: true, message: `Your new time is ${formatDateTime(booking.start)}.` };
  });
}

export async function cancelBooking(
  token: string,
  _: FormState,
  data: FormData,
): Promise<FormState> {
  return handle("cancel-booking", data, async () => {
    await cancelByToken(token);
    revalidatePath(`/book/manage/${token}`);
    return { ok: true, message: "Your appointment is cancelled." };
  });
}

export async function submitPayment(_: FormState, data: FormData): Promise<FormState> {
  return handle("payment", data, async () => {
    const details = { ...person(data), source: sourceOf(data) };
    const method = oneOf(
      text(data, "method"),
      PAYMENT_METHODS.map((m) => m.id),
      "a payment method",
    );
    const content = await getContent();
    const client = await findOrCreateClient(details);
    await Payment.create({
      ...details,
      client: client._id,
      reference: client.reference,
      amountCents: Math.round(content.processingFee * 100),
      method,
    });
    const amount = `$${content.processingFee}`;
    const instructions: Record<typeof method, string> = {
      zelle: `Send ${amount} by Zelle to ${content.zelle}.`,
      venmo: `Send ${amount} on Venmo to ${content.venmo}.`,
      cashapp: `Send ${amount} on Cash App to ${content.cashapp}.`,
      paypal: content.paypal
        ? `Send ${amount} by PayPal to ${content.paypal}.`
        : `Call ${content.phone} and we will give you our PayPal details.`,
      "navy-federal": `Call ${content.phone} for the member-to-member transfer details.`,
      cash: `Bring ${amount} in cash to our office. Please do not mail cash.`,
      check: `Make your check or money order for ${amount} payable to Lamon & Son.`,
      invoice: `We will email you an invoice for ${amount}.`,
    };
    return {
      ok: true,
      title: "How to pay",
      message: instructions[method],
      reference: client.reference,
      lines: [
        "Include your reference number with your payment",
        "We mark your fee as paid once we have received it",
      ],
    };
  });
}

export async function submitDocuments(_: FormState, data: FormData): Promise<FormState> {
  return handle("documents", data, async () => {
    const details = { ...person(data), source: sourceOf(data) };
    const service = oneOf(text(data, "service"), SERVICE_IDS, "a service");
    const { shareFileUrl, phone } = await getContent();
    // Until the ShareFile link is set, documents are saved in our own database.
    const files = shareFileUrl ? [] : await readClientFiles(data);
    const client = await findOrCreateClient(details);
    const request = await DocumentRequest.create({
      ...details,
      client: client._id,
      reference: client.reference,
      service,
      status: shareFileUrl ? "link-sent" : "received",
    });
    try {
      await ClientFile.insertMany(files.map((file) => ({ ...file, request: request._id })));
    } catch (error) {
      // Leave nothing half saved, so trying again starts clean.
      await ClientFile.deleteMany({ request: request._id });
      await request.deleteOne();
      throw error;
    }
    return {
      ok: true,
      title: shareFileUrl ? "Ready to upload" : "Documents sent",
      message: shareFileUrl
        ? "You are ready to upload. Your documents go straight to our secure ShareFile account."
        : `We have your ${files.length === 1 ? "document" : `${files.length} documents`} for your ${serviceName(service).toLowerCase()}. Questions? Call ${phone}.`,
      reference: client.reference,
      lines: files.map((file) => file.name),
      links: shareFileUrl ? [{ label: "Open secure upload", href: shareFileUrl }] : [],
    };
  });
}

export async function submitContact(_: FormState, data: FormData): Promise<FormState> {
  return handle("contact", data, async () => {
    await Message.create({
      ...person(data),
      message: required(data, "message", "your message", 3000),
      source: sourceOf(data),
    });
    return { ok: true, title: "Message sent", message: "Yes, your message has been sent. We will be in touch soon." };
  });
}
