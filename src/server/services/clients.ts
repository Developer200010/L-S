import { randomInt } from "node:crypto";
import { indexesReady } from "@/server/db/indexes";
import { Client } from "@/server/models/client";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const newReference = () =>
  `LS-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

const isDuplicate = (error: unknown) => (error as { code?: number })?.code === 11000;

/** Finds the client by email, or creates one with a new reference number. */
export async function findOrCreateClient(details: {
  name: string;
  email: string;
  phone: string;
  source: string;
}) {
  await indexesReady(Client);
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const client = await Client.findOneAndUpdate(
        { email: details.email },
        {
          $setOnInsert: {
            reference: newReference(),
            name: details.name,
            phone: details.phone,
            source: details.source,
          },
        },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
      );
      if (client) return client;
    } catch (error) {
      if (!isDuplicate(error)) throw error;
    }
  }
  throw new Error("Could not create a client record.");
}
