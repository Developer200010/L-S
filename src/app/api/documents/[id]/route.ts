import { isValidObjectId } from "mongoose";
import { ClientFile } from "@/server/models/request";
import { getUser } from "@/server/services/auth";

/** Downloads a client's document. Signed-in staff only. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getUser())) return new Response("Please sign in first.", { status: 401 });
  const { id } = await params;
  const file = isValidObjectId(id) ? await ClientFile.findById(id) : null;
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.contentType,
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.name).replace(/['()*]/g, "_")}`,
      "Cache-Control": "private, no-store",
    },
  });
}
