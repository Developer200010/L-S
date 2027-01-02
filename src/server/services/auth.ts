import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Types } from "mongoose";
import { promisify } from "node:util";
import { connectToDatabase } from "@/server/db/mongodb";
import { Session, User, type IUser } from "@/server/models/user";

const COOKIE = "ls_session";
const SESSION_DAYS = 7;
const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: string,
  length: number,
) => Promise<Buffer>;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

// The format "salt:hash" must match scripts/create-user.mjs.
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await scryptAsync(password, salt, 64)).toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  const actual = await scryptAsync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await Session.create({ tokenHash: hashToken(token), user: userId, expiresAt });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function endSession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) {
    await connectToDatabase();
    await Session.deleteOne({ tokenHash: hashToken(token) });
  }
  store.delete(COOKIE);
}

export const getUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  await connectToDatabase();
  // The session and its user in one trip to the database, because every dashboard page waits for this.
  const [user] = await Session.aggregate<Pick<IUser, "name" | "email" | "role"> & { _id: Types.ObjectId }>([
    { $match: { tokenHash: hashToken(token), expiresAt: { $gt: new Date() } } },
    { $limit: 1 },
    { $lookup: { from: User.collection.name, localField: "user", foreignField: "_id", as: "user" } },
    { $unwind: "$user" },
    { $replaceRoot: { newRoot: "$user" } },
    { $project: { name: 1, email: 1, role: 1 } },
  ]);
  if (!user) return null;
  return { id: user._id.toString(), name: user.name, email: user.email, role: user.role };
});

/** Call at the top of every dashboard page and action. */
export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/admin/login");
  return user;
}
