"use client";

import { useSyncExternalStore } from "react";
import { hoursText } from "@/components/site/hours";
import { DAY_NAMES } from "@/lib/site";
import { easternDay, weekday } from "@/lib/time";
import type { DayHours } from "@/server/services/default-content";

// Start the week on Monday, as most people read it.
const WEEK = [1, 2, 3, 4, 5, 6, 0];

/** Checks again when the visitor comes back to the page, in case the day has changed. */
function onReturn(update: () => void) {
  document.addEventListener("visibilitychange", update);
  return () => document.removeEventListener("visibilitychange", update);
}

/** The week's opening hours across the full width of the page, one column a day, with today picked out. Phones list the days instead. */
export function OfficeHours({ hours }: { hours: DayHours[] }) {
  // The page is cached, so the server cannot know which day it will be read. No day is marked until it loads.
  const today = useSyncExternalStore(
    onReturn,
    () => weekday(easternDay(new Date())),
    () => null,
  );

  return (
    <section className="bg-ink text-white">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 px-5 pt-10 pb-6 sm:px-8 lg:px-[5vw] lg:pt-14 lg:pb-8">
        <h2 className="lg:text-[3.2vw]">Office hours</h2>
        <p className="text-white/80">All times are Eastern</p>
      </div>
      <dl className="grid border-t border-white/20 max-lg:divide-y max-lg:divide-white/20 lg:grid-cols-7 lg:divide-x lg:divide-white/20">
        {WEEK.map((day) => {
          const isToday = day === today;
          const closed = hours[day].open === null || hours[day].close === null;
          return (
            <div
              key={day}
              className={`flex items-center justify-between gap-3 px-5 py-3.5 transition-colors sm:px-8 lg:flex-col lg:items-start lg:justify-start lg:px-[1.4vw] lg:pt-7 lg:pb-9 ${isToday ? "bg-tan text-ink" : ""}`}
            >
              <dt className="font-display text-lg lg:text-[1.5vw]">
                {DAY_NAMES[day]}
                {isToday && <span className="ml-2 font-sans text-sm font-semibold lg:hidden">Today</span>}
              </dt>
              <dd className={`whitespace-nowrap tabular-nums lg:text-[clamp(0.875rem,1.1vw,1.25rem)] ${isToday ? "font-semibold" : closed ? "text-white/65" : ""}`}>
                {hoursText(hours[day])}
                {isToday && <span className="mt-2 text-sm max-lg:hidden lg:block">Today</span>}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
