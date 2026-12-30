"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { InputError, oneOf, required, text } from "@/lib/form-data";
import { PHOTO_IDS } from "@/lib/site";
import { connectToDatabase } from "@/server/db/mongodb";
import { BOOKING_STATUSES, Slot } from "@/server/models/booking";
import { Client } from "@/server/models/client";
import { StoredFile } from "@/server/models/content";
import {
  DOCUMENT_STATUSES,
  DocumentRequest,
  Message,
  MESSAGE_STATUSES,
  Payment,
  PAYMENT_STATUSES,
} from "@/server/models/request";
import { Session, User } from "@/server/models/user";
import {
  endSession,
  hashPassword,
  requireUser,
  startSession,
  verifyPassword,
} from "@/server/services/auth";
import { blockHours, setStatus } from "@/server/services/bookings";
import { getContent, updateContent } from "@/server/services/content";
import type { SiteContent } from "@/server/services/default-content";
import { rateLimit } from "@/server/services/rate-limit";
import type { FormState } from "@/types/forms";

const MAX_UPLOAD = 4 * 1024 * 1024;

function failure(error: unknown): FormState {
  if (error instanceof InputError) return { message: error.message };
  console.error("Dashboard action failed:", error);
  return { message: "That did not save. Please try again." };
}

export async function login(_: FormState, data: FormData): Promise<FormState> {
  try {
    await rateLimit("login", 10, 15);
    const email = required(data, "email", "your email address").toLowerCase();
    const password = text(data, "password", 200);
    const user = await User.findOne({ email });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return { message: "That email and password do not match." };
    }
    await startSession(user._id.toString());
  } catch (error) {
    if (error instanceof InputError) return { message: error.message };
    console.error("Login failed:", error);
    return { message: "Could not sign in. Please try again." };
  }
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function changePassword(_: FormState, data: FormData): Promise<FormState> {
  const current = await requireUser();
  try {
    const user = await User.findById(current.id);
    if (!user || !(await verifyPassword(text(data, "current"), user.passwordHash))) {
      throw new InputError("Your current password is not right.");
    }
    const password = text(data, "password");
    if (password.length < 12) throw new InputError("Use at least 12 characters.");
    user.passwordHash = await hashPassword(password);
    await user.save();
    await Session.deleteMany({ user: user._id });
    await startSession(user._id.toString());
    return { ok: true, message: "Password changed. Other devices are signed out." };
  } catch (error) {
    return failure(error);
  }
}

export async function updateBookingStatus(_: FormState, data: FormData): Promise<FormState> {
  await requireUser();
  try {
    await setStatus(text(data, "id"), oneOf(text(data, "status"), BOOKING_STATUSES, "a status"));
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Saved" };
  } catch (error) {
    return failure(error);
  }
}

export async function blockTime(_: FormState, data: FormData): Promise<FormState> {
  await requireUser();
  try {
    await blockHours(
      required(data, "day", "a date"),
      Number(text(data, "from")),
      Number(text(data, "to")),
      text(data, "reason") || "Blocked",
    );
    revalidatePath("/admin/bookings");
    return { ok: true, message: "Those hours are now blocked on the website." };
  } catch (error) {
    if (error instanceof InputError && error.message.startsWith("That time")) {
      return { message: "Some of those hours are already booked or blocked." };
    }
    return failure(error);
  }
}

export async function unblockTime(data: FormData) {
  await requireUser();
  await connectToDatabase();
  const slot = await Slot.findById(text(data, "id"));
  if (slot && !slot.booking) await slot.deleteOne();
  revalidatePath("/admin/bookings");
}

export async function updatePaymentStatus(_: FormState, data: FormData): Promise<FormState> {
  await requireUser();
  try {
    await connectToDatabase();
    const status = oneOf(text(data, "status"), PAYMENT_STATUSES, "a status");
    const payment = await Payment.findById(text(data, "id"));
    if (!payment) throw new InputError("That payment no longer exists.");
    if (status !== payment.status) payment.paidAt = status === "paid" ? new Date() : null;
    payment.status = status;
    await payment.save();
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Saved" };
  } catch (error) {
    return failure(error);
  }
}

export async function updateDocumentStatus(_: FormState, data: FormData): Promise<FormState> {
  await requireUser();
  try {
    await connectToDatabase();
    const status = oneOf(text(data, "status"), DOCUMENT_STATUSES, "a status");
    await DocumentRequest.findByIdAndUpdate(text(data, "id"), { $set: { status } });
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Saved" };
  } catch (error) {
    return failure(error);
  }
}

export async function updateMessageStatus(_: FormState, data: FormData): Promise<FormState> {
  await requireUser();
  try {
    await connectToDatabase();
    const status = oneOf(text(data, "status"), MESSAGE_STATUSES, "a status");
    await Message.findByIdAndUpdate(text(data, "id"), { $set: { status } });
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Saved" };
  } catch (error) {
    return failure(error);
  }
}

export async function saveClient(_: FormState, data: FormData): Promise<FormState> {
  await requireUser();
  try {
    await connectToDatabase();
    await Client.findByIdAndUpdate(text(data, "id"), {
      $set: {
        name: required(data, "name", "a name"),
        phone: required(data, "phone", "a phone number"),
        notes: text(data, "notes", 5000),
      },
    });
    revalidatePath("/admin/clients", "layout");
    return { ok: true, message: "Client saved." };
  } catch (error) {
    return failure(error);
  }
}

async function saveContent(changes: Partial<SiteContent>): Promise<FormState> {
  await updateContent(changes);
  revalidatePath("/", "layout");
  return { ok: true, message: "Saved. The website is up to date." };
}

function price(data: FormData, name: string) {
  const value = Number(required(data, name, "every price"));
  if (!Number.isFinite(value) || value < 0) throw new InputError("Prices must be numbers.");
  return Math.round(value * 100) / 100;
}

/** Shared by the "Edit website" cards. Each card saves only its own fields. */
async function saveFields(read: () => Partial<SiteContent>): Promise<FormState> {
  await requireUser();
  try {
    return await saveContent(read());
  } catch (error) {
    return failure(error);
  }
}

export async function saveContact(_: FormState, data: FormData): Promise<FormState> {
  return saveFields(() => ({
    phone: required(data, "phone", "the business phone"),
    contactEmail: text(data, "contactEmail"),
    address: required(data, "address", "the address"),
  }));
}

export async function savePrices(_: FormState, data: FormData): Promise<FormState> {
  return saveFields(() => ({
    consultationPrice: price(data, "consultationPrice"),
    businessPrice: price(data, "businessPrice"),
    processingFee: price(data, "processingFee"),
  }));
}

export async function savePaymentAccounts(_: FormState, data: FormData): Promise<FormState> {
  return saveFields(() => ({
    zelle: text(data, "zelle"),
    venmo: text(data, "venmo"),
    cashapp: text(data, "cashapp"),
    paypal: text(data, "paypal"),
  }));
}

export async function saveShareFile(_: FormState, data: FormData): Promise<FormState> {
  return saveFields(() => {
    const shareFileUrl = text(data, "shareFileUrl", 500);
    if (shareFileUrl && !URL.canParse(shareFileUrl)) {
      throw new InputError("The ShareFile link is not a valid web address.");
    }
    if (shareFileUrl && new URL(shareFileUrl).protocol !== "https:") {
      throw new InputError("The ShareFile link must start with https://");
    }
    return { shareFileUrl };
  });
}

export async function saveHours(_: FormState, data: FormData): Promise<FormState> {
  await requireUser();
  try {
    const hours = Array.from({ length: 7 }, (_, day) => {
      const open = text(data, `open-${day}`);
      const close = text(data, `close-${day}`);
      if (!open || !close) return { open: null, close: null };
      if (Number(open) >= Number(close)) {
        throw new InputError("Each closing time must be after the opening time.");
      }
      return { open: Number(open), close: Number(close) };
    });
    return await saveContent({ hours });
  } catch (error) {
    return failure(error);
  }
}

export async function saveHomeText(_: FormState, data: FormData): Promise<FormState> {
  return saveFields(() => ({
    heroTitle: required(data, "heroTitle", "a home page headline"),
    heroText: required(data, "heroText", "a home page introduction", 500),
  }));
}

export async function saveAboutText(_: FormState, data: FormData): Promise<FormState> {
  return saveFields(() => ({
    aboutStory: required(data, "aboutStory", "the About story", 10_000),
    gratitude: required(data, "gratitude", "the note of gratitude", 5000),
  }));
}

export async function saveFormsList(_: FormState, data: FormData): Promise<FormState> {
  return saveFields(() => ({
    formsList: required(data, "formsList", "the forms list", 10_000),
  }));
}

export async function saveLetterText(_: FormState, data: FormData): Promise<FormState> {
  return saveFields(() => ({
    letterTitle: required(data, "letterTitle", "the letter title"),
    letterBody: required(data, "letterBody", "the letter", 50_000),
  }));
}

async function storeUpload(data: FormData, types: Record<string, string>, prefix: string) {
  const file = data.get("file");
  if (!(file instanceof File) || !file.size) throw new InputError("Please choose a file.");
  if (file.size > MAX_UPLOAD) throw new InputError("Please choose a file under 4 MB.");
  if (!types[file.type]) {
    throw new InputError(`Please choose one of these: ${Object.values(types).join(", ")}.`);
  }
  await connectToDatabase();
  const key = `${prefix}-${randomBytes(6).toString("hex")}`;
  await StoredFile.create({
    key,
    contentType: file.type,
    data: Buffer.from(await file.arrayBuffer()),
  });
  return `/api/files/${key}`;
}

/** Removes a replaced upload. Built-in files in /public are left alone. */
async function removeUpload(path: string | undefined) {
  if (path?.startsWith("/api/files/")) {
    await StoredFile.deleteOne({ key: path.replace("/api/files/", "") });
  }
}

export async function uploadPhoto(_: FormState, data: FormData): Promise<FormState> {
  await requireUser();
  try {
    const id = oneOf(text(data, "photo"), PHOTO_IDS, "which photo to replace");
    const path = await storeUpload(
      data,
      { "image/jpeg": "JPG", "image/png": "PNG", "image/webp": "WebP" },
      id,
    );
    const { photos } = await getContent();
    const result = await saveContent({ photos: { ...photos, [id]: path } });
    await removeUpload(photos[id]);
    return result;
  } catch (error) {
    return failure(error);
  }
}

export async function uploadLetter(_: FormState, data: FormData): Promise<FormState> {
  await requireUser();
  try {
    const path = await storeUpload(data, { "application/pdf": "PDF" }, "letter");
    const { letterPdf } = await getContent();
    const result = await saveContent({ letterPdf: path });
    await removeUpload(letterPdf);
    return result;
  } catch (error) {
    return failure(error);
  }
}
