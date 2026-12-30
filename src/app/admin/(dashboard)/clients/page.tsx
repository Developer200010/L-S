import type { Metadata } from "next";
import { PageTitle, PERSON_COLUMNS, PersonCells, Table } from "@/components/admin/parts";
import { formatDate } from "@/lib/time";
import { Client } from "@/server/models/client";
import { requireUser } from "@/server/services/auth";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage() {
  await requireUser();
  const clients = await Client.find().sort({ createdAt: -1 }).limit(200).lean();

  return (
    <>
      <PageTitle icon="people" title="Clients" />
      <Table
        head={[...PERSON_COLUMNS, "Reference", "Came from", "First contact"]}
        empty="Clients appear here after their first booking, payment or upload request."
      >
        {clients.map((c) => (
          <tr key={c._id.toString()}>
            <PersonCells id={c._id.toString()} name={c.name} email={c.email} phone={c.phone} />
            <td>{c.reference}</td>
            <td className="break-all">{c.source}</td>
            <td>{formatDate(c.createdAt)}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
