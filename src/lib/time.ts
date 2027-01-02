// Office times are always Eastern, whatever time zone the server or visitor is in.
export const TIME_ZONE = "America/New_York";
const HOUR_MS = 3_600_000;

// Made once and reused, because creating a formatter is slow and lists need hundreds of dates.
const formatter = (locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { timeZone: TIME_ZONE, ...options });

const PARTS = formatter("en-US", {
  hourCycle: "h23",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
});
const DAY = formatter("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" });
const DATE_TIME = formatter("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});
const DATE = formatter("en-US", { month: "short", day: "numeric", year: "numeric" });
const TIME = formatter("en-US", { hour: "numeric", minute: "2-digit" });

function zoneOffset(date: Date): number {
  const parts = PARTS.formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return (
    Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second")) -
    Math.floor(date.getTime() / 1000) * 1000
  );
}

/** Converts an Eastern calendar date and hour to the exact moment in time. */
export function easternToDate(day: string, hour: number): Date {
  const [y, m, d] = day.split("-").map(Number);
  const wall = Date.UTC(y, m - 1, d, hour);
  const guess = wall - zoneOffset(new Date(wall));
  return new Date(wall - zoneOffset(new Date(guess)));
}

export const easternDay = (date: Date): string => DAY.format(date);

export function isDay(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function addDays(day: string, count: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

export const weekday = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay();

export const addHours = (date: Date, hours: number) =>
  new Date(date.getTime() + hours * HOUR_MS);

export const formatDateTime = (date: Date) => DATE_TIME.format(date);
export const formatDate = (date: Date) => DATE.format(date);
export const formatTime = (date: Date) => TIME.format(date);

export function formatHour(hour: number): string {
  const suffix = hour % 24 < 12 ? "AM" : "PM";
  return `${hour % 12 || 12}:00 ${suffix}`;
}

export const BOOKING_WINDOW_DAYS = 60;
