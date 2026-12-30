// Creates a dashboard login, or resets its password: npm run create-user
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";
import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set in the env file");

const prompt = createInterface({ input: process.stdin, output: process.stdout });
const name = (await prompt.question("Name: ")).trim();
const email = (await prompt.question("Email: ")).trim().toLowerCase();
const role = (await prompt.question("Role (owner or secretary): ")).trim().toLowerCase();
const password = (await prompt.question("Password (12 characters or more): ")).trim();
prompt.close();

if (!name || !email.includes("@")) throw new Error("A name and a valid email are required.");
if (!["owner", "secretary"].includes(role)) throw new Error("Role must be owner or secretary.");
if (password.length < 12) throw new Error("The password must be at least 12 characters.");

// The format "salt:hash" must match src/server/services/auth.ts.
const salt = randomBytes(16).toString("hex");
const passwordHash = `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;

await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
const now = new Date();
const users = mongoose.connection.collection("users");
await users.createIndex({ email: 1 }, { unique: true });
await users.updateOne(
  { email },
  { $set: { name, role, passwordHash, updatedAt: now }, $setOnInsert: { createdAt: now } },
  { upsert: true },
);
await mongoose.disconnect();
console.log(`Saved. Sign in at /admin/login as ${email}`);
