import mongoose from "mongoose";
import { after } from "next/server";
import { createAllIndexes } from "./indexes";

// Reuse one connection across hot reloads and requests. The small pool suits Vercel, which runs several copies.
const globalForMongoose = globalThis as unknown as {
  mongooseConnection?: Promise<typeof mongoose>;
};

/** Checks the indexes once the page has been sent, so the first visitor never waits for it. */
function checkIndexesLater() {
  try {
    after(createAllIndexes);
  } catch {
    // Not inside a request, so nobody is waiting.
    void createAllIndexes();
  }
}

export function connectToDatabase(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Copy .env.example to .env.local, or add it in the Vercel project settings.");
  }

  globalForMongoose.mongooseConnection ??= mongoose
    .connect(uri, { serverSelectionTimeoutMS: 5000, maxPoolSize: 10, autoIndex: false, autoCreate: false })
    .then((connection) => {
      checkIndexesLater();
      return connection;
    })
    .catch((error) => {
      // Allow the next request to retry after a failed connection.
      globalForMongoose.mongooseConnection = undefined;
      throw error;
    });

  return globalForMongoose.mongooseConnection;
}
