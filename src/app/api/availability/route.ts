import type { NextRequest } from "next/server";
import { findManagedBooking, openHours } from "@/server/services/bookings";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const day = params.get("day") ?? "";
  try {
    const booking = params.has("token")
      ? await findManagedBooking(params.get("token") ?? "")
      : null;
    const hours = booking?.hours ?? (params.get("hours") === "2" ? 2 : 1);
    return Response.json(
      { hours: await openHours(day, hours, booking?._id) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Availability failed:", error);
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
