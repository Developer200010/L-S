import { DAY_NAMES } from "@/lib/site";
import { formatHour } from "@/lib/time";
import type { DayHours } from "@/server/services/default-content";

export function Hours({ hours }: { hours: DayHours[] }) {
  // Start the week on Monday, as most people read it.
  return (
    <dl className="grid max-w-sm gap-1.5">
      {[1, 2, 3, 4, 5, 6, 0].map((day) => {
        const { open, close } = hours[day];
        return (
          <div key={day} className="flex justify-between gap-4">
            <dt className="font-semibold">{DAY_NAMES[day]}</dt>
            <dd>
              {open === null || close === null
                ? "Closed, email only"
                : `${formatHour(open)} to ${formatHour(close)}`}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

/** Joins neighbouring days that share the same hours, such as "Tuesday to Thursday". */
export function groupHours(hours: DayHours[]) {
  const text = hours.map(({ open, close }) =>
    open === null || close === null ? "Closed, email only" : `${formatHour(open)} to ${formatHour(close)}`,
  );
  const week = [1, 2, 3, 4, 5, 6, 0];
  // Begin where the hours change, so Sunday and Monday can sit together.
  const start = Math.max(0, week.findIndex((day) => text[day] !== text[(day + 6) % 7]));
  const groups: { days: number[]; text: string }[] = [];
  for (const day of [...week.slice(start), ...week.slice(0, start)]) {
    const last = groups.at(-1);
    if (last?.text === text[day]) last.days.push(day);
    else groups.push({ days: [day], text: text[day] });
  }
  return groups.map(({ days, text }) => {
    const first = DAY_NAMES[days[0]];
    const last = DAY_NAMES[days[days.length - 1]];
    const label =
      days.length === 7 ? "Every day" : days.length === 1 ? first : `${first} ${days.length === 2 ? "and" : "to"} ${last}`;
    return { label, text };
  });
}
