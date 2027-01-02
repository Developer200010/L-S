import { cache } from "react";
import { DocumentRequest, Message, Payment } from "@/server/models/request";

type Kind = "payments" | "documents" | "messages";
type Row = { _id: string; count: number; kind: Kind };

// Sorting first lets the database count from the status index alone.
const byStatus = (kind: Kind) => [
  { $sort: { status: 1 as const } },
  { $group: { _id: "$status", count: { $sum: 1 } } },
  { $addFields: { kind } },
];

/** How many payments, documents and messages have each status. The menu and the overview share one lookup, in one trip to the database. */
export const getStatusCounts = cache(async () => {
  const rows = await Payment.aggregate<Row>([
    ...byStatus("payments"),
    { $unionWith: { coll: DocumentRequest.collection.name, pipeline: byStatus("documents") } },
    { $unionWith: { coll: Message.collection.name, pipeline: byStatus("messages") } },
  ]);
  const counts: Record<Kind, Record<string, number>> = { payments: {}, documents: {}, messages: {} };
  for (const { kind, _id, count } of rows) counts[kind][_id] = count;
  return counts;
});

/** What still needs attention, for the numbers in the menu. */
export async function getWaitingCounts() {
  const { payments, documents, messages } = await getStatusCounts();
  return {
    payments: payments.pending ?? 0,
    documents: (documents.requested ?? 0) + (documents["link-sent"] ?? 0),
    messages: messages.new ?? 0,
  };
}
