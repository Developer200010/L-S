"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { FieldError, FormErrors } from "@/components/ui/form-errors";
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
  const request = useRef<AbortController>(null);
  const { clear } = useContext(FormErrors);

  useEffect(() => {
    const leaving = new AbortController();
    fetch("/api/availability/days", { signal: leaving.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Days unavailable"))))
      .then((body: { days: string[] }) => !leaving.signal.aborted && setDays(body.days))
      .catch(() => !leaving.signal.aborted && setFailed(true));
    return () => {
      leaving.abort();
      request.current?.abort();
    };
  }, []);

  async function choose(next: string) {
    // Only the last day chosen matters, so an earlier request is stopped.
    request.current?.abort();
    const { signal } = (request.current = new AbortController());
    setDay(next);
    setSlots(null);
    setFailed(false);
    clear("day", "hour");
    onPick?.(next);
    try {
      const query = new URLSearchParams({ day: next, hours: String(hours) });
      if (token) query.set("token", token);
      const response = await fetch(`/api/availability?${query}`, { signal });
      if (!response.ok) throw new Error("Times unavailable");
      const body: { hours: number[] } = await response.json();
      if (!signal.aborted) setSlots(body.hours);
    } catch {
      if (!signal.aborted) setFailed(true);
    }
  }

  return (
    <div className="grid gap-5">
      <input type="hidden" name="day" value={day} data-missing="Please choose a date and time." />
      {/* Stands in for the start times until they are on screen. */}
      {day && !slots?.length && <input type="hidden" name="hour" value="" data-missing="Please choose a start time." />}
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
                <input type="radio" name="hour" value={hour} required data-missing="Please choose a start time." className="!mt-0" onChange={() => onPick?.(day, hour)} />
                <span>{formatHour(hour)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <FieldError name="day" />
      <FieldError name="hour" />
    </div>
  );
}
