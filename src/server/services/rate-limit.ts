import { headers } from "next/headers";
import { InputError } from "@/lib/form-data";
import { connectToDatabase } from "@/server/db/mongodb";
import { RateLimit } from "@/server/models/content";

/** Allows `limit` attempts per visitor in each time window. */
export async function rateLimit(action: string, limit: number, minutes: number) {
  await connectToDatabase();
  const forwarded = (await headers()).get("x-forwarded-for");
  const ip = forwarded?.split(",")[0].trim() || "local";
  const windowMs = minutes * 60_000;
  const window = Math.floor(Date.now() / windowMs);
  const entry = await RateLimit.findOneAndUpdate(
    { key: `${action}:${ip}:${window}` },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * windowMs) } },
    { upsert: true, returnDocument: "after" },
  );
  if (entry && entry.count > limit) {
    throw new InputError("Too many attempts. Please wait a while and try again.");
  }
}
