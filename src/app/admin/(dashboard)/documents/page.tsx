import type { Metadata } from "next";
import { PageTitle, PERSON_COLUMNS, PersonCells, Table, Tabs } from "@/components/admin/parts";
import { StatusForm } from "@/components/admin/status-form";
import { serviceName } from "@/lib/site";
import { DOCUMENT_LABELS } from "@/lib/statuses";
import { formatDate } from "@/lib/time";
import { updateDocumentStatus } from "@/server/actions/admin";
import { ClientFile, DocumentRequest } from "@/server/models/request";
import { requireUser } from "@/server/services/auth";

export const metadata: Metadata = { title: "Documents" };

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  await requireUser();
  const open = (await searchParams).view === "open";
  const requests = await DocumentRequest.find(open ? { status: { $ne: "received" } } : {})
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  const files = await ClientFile.find({ request: { $in: requests.map((r) => r._id) } })
    .select("request name")
    .lean();
  return (
    <>
      <PageTitle icon="file" title="Documents" />
      <Tabs base="/admin/documents" current={open ? "open" : "all"} tabs={{ all: "All", open: "Still open only" }} />
      <Table head={["Date", ...PERSON_COLUMNS, "Reference", "Service", "Files", "Status"]} empty="No upload requests to show.">
        {requests.map((r) => (
          <tr key={r._id.toString()}>
            <td>{formatDate(r.createdAt)}</td>
            <PersonCells id={r.client.toString()} name={r.name} email={r.email} phone={r.phone} />
            <td>{r.reference}</td>
            <td>{serviceName(r.service)}</td>
            <td>
              <ul className="space-y-1">
                {files
                  .filter((file) => file.request.equals(r._id))
                  .map((file) => (
                    <li key={file._id.toString()}>
                      <a
                        href={`/api/documents/${file._id}`}
                        download
                        title={file.name}
                        className="link inline-block max-w-56 truncate align-bottom"
                      >
                        {file.name}
                      </a>
                    </li>
                  ))}
              </ul>
            </td>
            <td>
              <StatusForm
                action={updateDocumentStatus}
                id={r._id.toString()}
                status={r.status}
                options={DOCUMENT_LABELS}
                label={`Document status for ${r.name}`}
              />
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
