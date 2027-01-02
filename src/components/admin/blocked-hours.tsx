"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { unblockTime } from "@/server/actions/admin";
import { useRecords } from "@/store/hooks";
import { ConfirmButton } from "./confirm-button";

export type BlockedHour = {
  id: string;
  /** The Eastern date, such as "2027-01-02". */
  day: string;
  dayLabel: string;
  label: string;
  reason: string;
  /** Everything a search can match. */
  text: string;
};

const clean = (text: string) => text.toLowerCase().replace(/[\s,]+/g, " ").trim();

/** The blocked hours with a search, a date filter, and a question before any hour is opened again. */
export function BlockedHours({ rows }: { rows: BlockedHour[] }) {
  const blocked = useRecords("blocked", "blocked", rows);
  const [query, setQuery] = useState("");
  const [chosenDay, setDay] = useState("");

  const days = [...new Map(blocked.map((hour) => [hour.day, hour.dayLabel]))];
  // Once the last hour of the chosen date is unblocked, every date shows again.
  const day = days.some(([value]) => value === chosenDay) ? chosenDay : "";
  const wanted = clean(query).split(" ");
  const shown = blocked.filter(
    (hour) => (!day || hour.day === day) && wanted.every((word) => ` ${clean(hour.text)}`.includes(` ${word}`)),
  );

  if (!blocked.length) return <p>No hours are blocked.</p>;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block min-w-0">
          <span className="label">Search</span>
          <span className="relative block">
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-crimson" />
            <input
              type="search"
              className="input pl-11"
              placeholder="Day, time or reason"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </span>
        </label>
        <label className="block min-w-0">
          <span className="label">Date</span>
          <select className="input" value={day} onChange={(event) => setDay(event.target.value)}>
            <option value="">All dates</option>
            {days.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-4 flex min-h-8 flex-wrap items-center justify-between gap-x-4 text-base text-slate">
        <p role="status">{shown.length ? `Showing ${shown.length} of ${blocked.length}` : "No blocked hours match."}</p>
        {(query || day) && (
          <button
            type="button"
            className="link"
            onClick={() => {
              setQuery("");
              setDay("");
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      {!!shown.length && (
        <ul className="mt-2 max-h-[32rem] divide-y divide-line overflow-y-auto border-t border-line pr-2">
          {shown.map((hour) => (
            <li key={hour.id} className="flex items-center justify-between gap-4 py-3">
              <span className="min-w-0 break-words">
                <strong className="block">{hour.label}</strong>
                {hour.reason}
              </span>
              <ConfirmButton
                icon="unlock"
                label={`Unblock ${hour.label}`}
                title="Unblock this hour?"
                subject={hour.label}
                confirmLabel="Yes, unblock"
                cancelLabel="Keep blocked"
                action={() => unblockTime(hour.id)}
              >
                Clients will be able to book this time again if it is within office hours.
              </ConfirmButton>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
