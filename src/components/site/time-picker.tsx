"use client";

import { useEffect, useRef, useState } from "react";
import { formatHour } from "@/lib/time";

const PAGE = 10;

const dayLabel = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(
    new Date(`${day}T00:00:00Z`),
  );

/** Give this a key of the appointment length so it resets when that changes. */
export function TimePicker({
  hours,
  token,
  onPick,
}: {
  hours: number;
  token?: string;
  /** Called when a day is chosen, and again with the hour once a start time is chosen. */
  onPick?: (day: string, hour?: number) => void;
}) {
  const [days, setDays] = useState<string[] | null>(null);
  const [shown, setShown] = useState(PAGE);
  const [day, setDay] = useState("");
  const [slots, setSlots] = useState<number[] | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef("");

  useEffect(() => {
    let active = true;
    fetch("/api/availability/days")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Days unavailable"))))
      .then((body: { days: string[] }) => active && setDays(body.days))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  async function choose(next: string) {
    latest.current = next;
    setDay(next);
    setSlots(null);
    setFailed(false);
    onPick?.(next);
    try {
      const query = new URLSearchParams({ day: next, hours: String(hours) });
      if (token) query.set("token", token);
      const response = await fetch(`/api/availability?${query}`);
      if (!response.ok) throw new Error("Times unavailable");
      const body: { hours: number[] } = await response.json();
      if (latest.current === next) setSlots(body.hours);
    } catch {
      if (latest.current === next) setFailed(true);
    }
  }

  return (
    <div className="grid gap-5">
      <input type="hidden" name="day" value={day} />
      {!days && !failed && <p>Loading dates...</p>}
      {days && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {days.slice(0, shown).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={d === day}
              onClick={() => choose(d)}
              className="rounded-md border border-line bg-white px-2 py-3 text-center transition hover:border-crimson aria-pressed:border-crimson aria-pressed:bg-crimson aria-pressed:text-white"
            >
              <span className="block text-base">{dayLabel(d, { weekday: "short" })}</span>
              <strong>{dayLabel(d, { month: "short", day: "numeric" })}</strong>
            </button>
          ))}
        </div>
      )}
      {days && shown < days.length && (
        <button type="button" className="link justify-self-start" onClick={() => setShown(shown + PAGE)}>
          Show later dates
        </button>
      )}
      <div aria-live="polite">
        {failed && (
          <p className="font-semibold text-crimson">
            We could not load the calendar. Please try again, or call us to book.
          </p>
        )}
        {day && !slots && !failed && <p>Loading times...</p>}
        {slots?.length === 0 && <p>No times are left on this day. Please choose another.</p>}
      </div>
      {!!slots?.length && (
        <fieldset key={day} className="pop">
          <legend className="label">Start time (Eastern)</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {slots.map((hour) => (
              <label key={hour} className="choice items-center p-3">
                <input type="radio" name="hour" value={hour} required className="!mt-0" onChange={() => onPick?.(day, hour)} />
                <span>{formatHour(hour)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}
