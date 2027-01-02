import { Booking, Slot } from "@/server/models/booking";
import { Client } from "@/server/models/client";
import { Content, RateLimit, StoredFile } from "@/server/models/content";
import { ClientFile, DocumentRequest, Message, Payment } from "@/server/models/request";
import { Session, User } from "@/server/models/user";

type Indexed = { modelName: string; createIndexes: () => Promise<unknown> };

const MODELS: Indexed[] = [
  Slot, Client, Booking, Payment, DocumentRequest, ClientFile, Message, Session, User, RateLimit, Content, StoredFile,
];

const ready = new Map<string, Promise<unknown>>();

/** Waits until a collection has its indexes. Needed before relying on a unique one. Checks once per server. */
export function indexesReady(model: Indexed): Promise<unknown> {
  let work = ready.get(model.modelName);
  if (!work) {
    work = model.createIndexes().catch((error) => {
      // Allow another try after a failure.
      ready.delete(model.modelName);
      throw error;
    });
    ready.set(model.modelName, work);
  }
  return work;
}

/** One collection at a time, so this never takes the connections that pages need. */
export async function createAllIndexes() {
  for (const model of MODELS) {
    try {
      await indexesReady(model);
    } catch (error) {
      console.error(`Could not create the indexes for ${model.modelName}:`, error);
    }
  }
}
