import { addDays, BOOKING_WINDOW_DAYS, easternDay, weekday } from "@/lib/time";
import { getContent } from "@/server/services/content";

/** Days the office is open within the booking window. */
export async function GET() {
  const { hours } = await getContent();
  const today = easternDay(new Date());
  const days = Array.from({ length: BOOKING_WINDOW_DAYS + 1 }, (_, i) => addDays(today, i)).filter(
    (day) => hours[weekday(day)].open !== null,
  );
  // The same for everyone. A minute is short, and booking checks the day again anyway.
  return Response.json({ days }, { headers: { "Cache-Control": "public, max-age=60, s-maxage=60" } });
}
