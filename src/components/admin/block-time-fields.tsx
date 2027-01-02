"use client";

import { useState } from "react";
import { Field, Select } from "@/components/ui/fields";
import { DAY_NAMES } from "@/lib/site";
import { addDays, formatHour, isDay, weekday } from "@/lib/time";
import type { DayHours } from "@/server/services/default-content";

/** The date and hours to block. Only offers hours the office is open, because the rest cannot be booked anyway. */
export function BlockTimeFields({ hours, today }: { hours: DayHours[]; today: string }) {
  // Starts on the next day the office is open.
  const [day, setDay] = useState(
    () => Array.from({ length: 7 }, (_, i) => addDays(today, i)).find((d) => hours[weekday(d)].open !== null) ?? today,
  );
  const [from, setFrom] = useState<number>();
  const [to, setTo] = useState<number>();
  const [wholeDay, setWholeDay] = useState(false);

  const { open, close } = isDay(day) ? hours[weekday(day)] : { open: null, close: null };
  const isOpen = open !== null && close !== null;
  const starts = isOpen ? Array.from({ length: close - open }, (_, i) => open + i) : [];
  // A choice that does not fit the day, or the other choice, falls back to the nearest that does.
  const start = from !== undefined && starts.includes(from) ? from : (open ?? 0);
  const ends = starts.filter((hour) => hour >= start).map((hour) => hour + 1);
  const end = to !== undefined && ends.includes(to) ? to : start + 1;

  return (
    <>
      <Field
        label="Date"
        name="day"
        type="date"
        min={today}
        value={day}
        onChange={(event) => setDay(event.target.value)}
        missing="Please choose a date."
        required
      />
      {isOpen && (
        <label className="choice">
          <input type="checkbox" name="wholeDay" checked={wholeDay} onChange={(event) => setWholeDay(event.target.checked)} />
          <span>
            <strong className="block">Block the whole day</strong>
            Appointments already booked are kept.
          </span>
        </label>
      )}
      {isOpen && !wholeDay && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Select label="From" name="from" value={start} onChange={(event) => setFrom(Number(event.target.value))}>
            {starts.map((hour) => (
              <option key={hour} value={hour}>
                {formatHour(hour)}
              </option>
            ))}
          </Select>
          <Select label="To" name="to" value={end} onChange={(event) => setTo(Number(event.target.value))}>
            {ends.map((hour) => (
              <option key={hour} value={hour}>
                {formatHour(hour)}
              </option>
            ))}
          </Select>
        </div>
      )}
      {isOpen && (
        <p className="text-base text-slate">
          The office is open {formatHour(open)} to {formatHour(close)} on {DAY_NAMES[weekday(day)]}s. Other hours are already closed to bookings.
        </p>
      )}
      {!isOpen && isDay(day) && (
        <p className="text-base text-slate">
          The office is closed on {DAY_NAMES[weekday(day)]}s, so there is nothing to block.
        </p>
      )}
    </>
  );
}
