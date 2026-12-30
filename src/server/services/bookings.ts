import { randomBytes } from "node:crypto";
import { Types } from "mongoose";
import { InputError } from "@/lib/form-data";
import {
  addDays,
  addHours,
  BOOKING_WINDOW_DAYS,
  easternDay,
  easternToDate,
  isDay,
  weekday,
} from "@/lib/time";
import { connectToDatabase } from "@/server/db/mongodb";
import { Booking, Slot, type IBooking } from "@/server/models/booking";
import { getContent } from "./content";
import { findOrCreateClient } from "./clients";

const NOTICE_HOURS = 2;
const TAKEN = "That time was just taken. Please choose another.";

const hourStarts = (start: Date, hours: number) =>
  Array.from({ length: hours }, (_, i) => addHours(start, i));

const isDuplicate = (error: unknown) => (error as { code?: number })?.code === 11000;

/** Eastern start hours still open on a day. Pass a booking to treat its own time as free. */
export async function openHours(
  day: string,
  hours: number,
  ownBooking?: Types.ObjectId,
): Promise<number[]> {
  const today = easternDay(new Date());
  if (!isDay(day) || day < today || day > addDays(today, BOOKING_WINDOW_DAYS)) return [];

  const { open, close } = (await getContent()).hours[weekday(day)];
  if (open === null || close === null) return [];

  await connectToDatabase();
  const taken = await Slot.find({
    start: { $gte: easternToDate(day, open), $lt: easternToDate(day, close) },
  }).lean();
  const blocked = new Set(
    taken
      .filter((slot) => !ownBooking || !slot.booking?.equals(ownBooking))
      .map((slot) => slot.start.getTime()),
  );

  const earliest = addHours(new Date(), NOTICE_HOURS);
  const result: number[] = [];
  for (let hour = open; hour + hours <= close; hour++) {
    const start = easternToDate(day, hour);
    if (start < earliest) continue;
    if (hourStarts(start, hours).every((s) => !blocked.has(s.getTime()))) result.push(hour);
  }
  return result;
}

async function takeSlots(starts: Date[], booking: Types.ObjectId | null, reason = "") {
  await Slot.init();
  const added: Types.ObjectId[] = [];
  try {
    for (const start of starts) {
      const slot = await Slot.create({ start, booking, reason });
      added.push(slot._id);
    }
  } catch (error) {
    await Slot.deleteMany({ _id: { $in: added } });
    if (isDuplicate(error)) throw new InputError(TAKEN);
    throw error;
  }
  return added;
}

export async function createBooking(
  input: Pick<
    IBooking,
    "name" | "email" | "phone" | "service" | "mode" | "hours" | "notes" | "source"
  > & { day: string; hour: number },
) {
  await connectToDatabase();
  const { day, hour, ...details } = input;
  if (!(await openHours(day, details.hours)).includes(hour)) throw new InputError(TAKEN);

  const client = await findOrCreateClient(details);
  const id = new Types.ObjectId();
  const start = easternToDate(day, hour);
  const slots = await takeSlots(hourStarts(start, details.hours), id);
  try {
    return await Booking.create({
      ...details,
      _id: id,
      client: client._id,
      reference: client.reference,
      start,
      manageToken: randomBytes(24).toString("base64url"),
    });
  } catch (error) {
    await Slot.deleteMany({ _id: { $in: slots } });
    throw error;
  }
}

export async function findManagedBooking(token: string) {
  if (!/^[\w-]{32}$/.test(token)) return null;
  await connectToDatabase();
  return Booking.findOne({ manageToken: token });
}

async function findChangeable(token: string) {
  const booking = await findManagedBooking(token);
  if (!booking || booking.status !== "confirmed" || booking.start <= new Date()) {
    throw new InputError("This appointment can no longer be changed online. Please call us.");
  }
  return booking;
}

export async function cancelByToken(token: string) {
  const booking = await findChangeable(token);
  await setStatus(booking._id.toString(), "cancelled");
}

export async function moveByToken(token: string, day: string, hour: number) {
  const booking = await findChangeable(token);
  if (!(await openHours(day, booking.hours, booking._id)).includes(hour)) {
    throw new InputError(TAKEN);
  }
  const start = easternToDate(day, hour);
  const wanted = hourStarts(start, booking.hours);
  const current = await Slot.find({ booking: booking._id }).lean();
  const has = (list: Date[], date: Date) => list.some((d) => d.getTime() === date.getTime());

  // Hold the new hours first so a failed move never loses the original time.
  await takeSlots(
    wanted.filter((date) => !has(current.map((slot) => slot.start), date)),
    booking._id,
  );
  booking.start = start;
  await booking.save();
  await Slot.deleteMany({ booking: booking._id, start: { $nin: wanted } });
  return booking;
}

export async function setStatus(id: string, status: IBooking["status"]) {
  await connectToDatabase();
  const booking = await Booking.findById(id);
  if (!booking || booking.status === status) return;
  if (booking.status === "cancelled") {
    // Reopening needs the original time to still be free.
    await takeSlots(hourStarts(booking.start, booking.hours), booking._id);
  }
  booking.status = status;
  await booking.save();
  if (status === "cancelled") await Slot.deleteMany({ booking: booking._id });
}

export async function blockHours(day: string, from: number, to: number, reason: string) {
  if (!isDay(day)) throw new InputError("Please choose a date.");
  if (!(from < to)) throw new InputError("The end time must be after the start time.");
  await connectToDatabase();
  const starts = Array.from({ length: to - from }, (_, i) => easternToDate(day, from + i));
  await takeSlots(starts, null, reason);
}
