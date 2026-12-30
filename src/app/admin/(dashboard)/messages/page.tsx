import type { Metadata } from "next";
import { PageTitle, PERSON_COLUMNS, PersonCells, Table } from "@/components/admin/parts";
import { StatusForm } from "@/components/admin/status-form";
import { MESSAGE_LABELS } from "@/lib/statuses";
import { formatDate } from "@/lib/time";
import { updateMessageStatus } from "@/server/actions/admin";
import { Message } from "@/server/models/request";
import { requireUser } from "@/server/services/auth";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  await requireUser();
  const messages = await Message.find().sort({ createdAt: -1 }).limit(200).lean();
  return (
    <>
      <PageTitle icon="message" title="Messages" />
      <Table head={["Date", ...PERSON_COLUMNS, "Message", "Status"]} empty="No messages yet.">
        {messages.map((m) => (
          <tr key={m._id.toString()}>
            <td>{formatDate(m.createdAt)}</td>
            <PersonCells name={m.name} email={m.email} phone={m.phone} />
            <td className="max-w-lg min-w-72 break-words whitespace-pre-line">{m.message}</td>
            <td>
              <StatusForm
                action={updateMessageStatus}
                id={m._id.toString()}
                status={m.status}
                options={MESSAGE_LABELS}
                label={`Status for the message from ${m.name}`}
              />
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
