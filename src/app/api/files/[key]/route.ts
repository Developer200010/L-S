import { connectToDatabase } from "@/server/db/mongodb";
import { StoredFile } from "@/server/models/content";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  await connectToDatabase();
  const file = await StoredFile.findOne({ key });
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.contentType,
      // Every upload gets a new key, so a file never changes once published.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
