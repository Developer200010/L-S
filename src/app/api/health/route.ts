import { connectToDatabase } from "@/server/db/mongodb";

export async function GET() {
  try {
    await connectToDatabase();
    return Response.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Health check failed:", error);
    return Response.json(
      { status: "error", database: "disconnected" },
      { status: 503 },
    );
  }
}
