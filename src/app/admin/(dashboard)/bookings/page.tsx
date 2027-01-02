import type { Metadata } from "next";
import { Suspense } from "react";
import { BlockTimeFields } from "@/components/admin/block-time-fields";
import { BlockedHours } from "@/components/admin/blocked-hours";
import { Pagination } from "@/components/admin/pagination";
import { PageTitle, Tabs } from "@/components/admin/parts";
import { bookingData } from "@/components/admin/record-data";
import { BookingsTable } from "@/components/admin/record-tables";
import { AddBooking } from "@/components/admin/records";
import { TableSkeleton } from "@/components/admin/skeleton";
import { ActionForm } from "@/components/ui/action-form";
import { Field } from "@/components/ui/fields";
import { IconLabel } from "@/components/ui/icon";
import { DAY_NAMES } from "@/lib/site";
import { loadPage, PER_PAGE } from "@/lib/paging";
import { easternDay, easternToDate, formatDate, formatDateTime, formatTime, weekday } from "@/lib/time";
import { blockTime } from "@/server/actions/admin";
import { Booking, Slot } from "@/server/models/booking";
import { requireUser } from "@/server/services/auth";
import { getContent } from "@/server/services/content";

export const metadata: Metadata = { title: "Bookings" };

const TABS = { upcoming: "Upcoming", past: "Past", blocked: "Block time" };

const MONTH = new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "America/New_York" });

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; page?: string }>;
}) {
  await requireUser();
  const { view, page } = await searchParams;
  const current = view === "past" || view === "blocked" ? view : "upcoming";

  return (
    <>
      <PageTitle icon="calendar" title="Bookings">
        <AddBooking />
      </PageTitle>
      <Tabs base="/admin/bookings" current={current} tabs={TABS} />
      {/* The key shows the loading rows again on every switch between tabs or pages. */}
      <Suspense key={`${current}:${page}`} fallback={<TableSkeleton />}>
        {current === "blocked" ? <BlockTime /> : <BookingList view={current} page={page} />}
      </Suspense>
    </>
  );
}

async function BookingList({ view, page }: { view: "upcoming" | "past"; page?: string }) {
  const past = view === "past";
  const startOfToday = easternToDate(easternDay(new Date()), 0);
  const match = { start: past ? { $lt: startOfToday } : { $gte: startOfToday } };
  // The id settles the order of bookings at the same time, so none repeats on the next page.
  const order = past ? -1 : 1;
  const { paging, rows: bookings } = await loadPage(
    page,
    () => Booking.countDocuments(match),
    (skip) => Booking.find(match).sort({ start: order, _id: order }).skip(skip).limit(PER_PAGE).lean(),
  );

  return (
    <>
      <BookingsTable list={`bookings:${view}:${paging.page}`} rows={bookings.map(bookingData)} />
      <Pagination href={`/admin/bookings?view=${view}`} paging={paging} />
    </>
  );
}

async function BlockTime() {
  const today = easternDay(new Date());
  const [blocked, { hours }] = await Promise.all([
    Slot.find({ booking: null, start: { $gte: easternToDate(today, 0) } })
      .sort({ start: 1 })
      .lean(),
    getContent(),
  ]);

  return (
    <div className="grid items-start gap-6 xl:grid-cols-2">
      <section className="panel">
        <h2 className="mb-5 text-xl sm:text-2xl">
          <IconLabel icon="ban">Block time</IconLabel>
        </h2>
        <ActionForm action={blockTime} submitLabel="Block these hours" submitIcon="ban">
          <BlockTimeFields hours={hours} today={today} />
          <Field label="Reason (staff only)" name="reason" maxLength={200} />
        </ActionForm>
      </section>
      <section className="panel">
        <h2 className="mb-4 text-xl sm:text-2xl">
          <IconLabel icon="clock">Blocked hours</IconLabel>
        </h2>
        <BlockedHours
          rows={blocked.map(({ _id, start, reason }) => {
            const label = formatDateTime(start);
            const time = formatTime(start);
            return {
              id: _id.toString(),
              day: easternDay(start),
              dayLabel: `${DAY_NAMES[weekday(easternDay(start))]}, ${formatDate(start)}`,
              label,
              reason,
              // Finds "Saturday", "January" and "11:00am" as well as the short forms on screen.
              text: `${label} ${DAY_NAMES[weekday(easternDay(start))]} ${MONTH.format(start)} ${time.replace(/\s/g, "")} ${reason}`,
            };
          })}
        />
      </section>
    </div>
  );
}
