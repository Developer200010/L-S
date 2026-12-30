import type { Metadata } from "next";
import { DetailsPanel } from "@/components/admin/details-panel";
import { PageTitle, PERSON_COLUMNS, PersonCells, Table, Tabs } from "@/components/admin/parts";
import { StatusForm } from "@/components/admin/status-form";
import { ActionForm } from "@/components/ui/action-form";
import { Field, Select } from "@/components/ui/fields";
import { Icon, IconLabel, TERM_ICONS } from "@/components/ui/icon";
import { serviceName } from "@/lib/site";
import { BOOKING_LABELS } from "@/lib/statuses";
import { easternDay, easternToDate, formatDate, formatDateTime, formatHour, formatTime } from "@/lib/time";
import { blockTime, unblockTime, updateBookingStatus } from "@/server/actions/admin";
import { Booking, Slot } from "@/server/models/booking";
import { requireUser } from "@/server/services/auth";

export const metadata: Metadata = { title: "Bookings" };

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6);

const TABS = { upcoming: "Upcoming", past: "Past", blocked: "Block time" };

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  await requireUser();
  const { view } = await searchParams;
  const current = view === "past" || view === "blocked" ? view : "upcoming";

  return (
    <>
      <PageTitle icon="calendar" title="Bookings" />
      <Tabs base="/admin/bookings" current={current} tabs={TABS} />
      {current === "blocked" ? <BlockTime /> : <BookingList past={current === "past"} />}
    </>
  );
}

async function BookingList({ past }: { past: boolean }) {
  const startOfToday = easternToDate(easternDay(new Date()), 0);
  const bookings = await Booking.find({
    start: past ? { $lt: startOfToday } : { $gte: startOfToday },
  })
    .sort({ start: past ? -1 : 1 })
    .limit(200)
    .lean();

  return (
    <Table
      head={["Date and time", ...PERSON_COLUMNS, "Service", "Details"]}
      empty="No bookings here yet."
    >
      {bookings.map((b) => (
        <tr key={b._id.toString()}>
          <td>
            <strong>
              {formatDate(b.start)}, {formatTime(b.start)}
            </strong>
          </td>
          <PersonCells id={b.client.toString()} name={b.name} email={b.email} phone={b.phone} />
          <td>{serviceName(b.service)}</td>
          <td>
            <DetailsPanel title={b.name}>
              <div className="mb-6">
                <p className="label">Status</p>
                <StatusForm
                  action={updateBookingStatus}
                  id={b._id.toString()}
                  status={b.status}
                  options={BOOKING_LABELS}
                  label={`Status for ${b.name}`}
                />
              </div>
              <dl className="grid gap-4">
                {[
                  ["Date", formatDate(b.start)],
                  ["Time", formatTime(b.start)],
                  ["Length", b.hours === 2 ? "2 hours" : "1 hour"],
                  ["Service", serviceName(b.service)],
                  ["Where", b.mode === "online" ? "Online" : "At the office"],
                  ["Email", b.email],
                  ["Phone", b.phone],
                  ["Reference", b.reference],
                  ["Client's notes", b.notes || "None"],
                  ["Came from", b.source],
                  ["Booked on", formatDateTime(b.createdAt)],
                ].map(([term, value]) => (
                  <div key={term} className="border-t border-line pt-3">
                    <dt className="flex items-center gap-2.5 font-semibold">
                      <Icon name={TERM_ICONS[term] ?? "info"} className="size-[1.125rem] text-crimson" />
                      {term}
                    </dt>
                    <dd className="pl-7 break-words whitespace-pre-line">{value}</dd>
                  </div>
                ))}
              </dl>
            </DetailsPanel>
          </td>
        </tr>
      ))}
    </Table>
  );
}

async function BlockTime() {
  const today = easternDay(new Date());
  const blocked = await Slot.find({ booking: null, start: { $gte: easternToDate(today, 0) } })
    .sort({ start: 1 })
    .lean();

  return (
    <div className="grid items-start gap-6 xl:grid-cols-2">
      <section className="panel">
        <h2 className="mb-5 text-xl sm:text-2xl">
          <IconLabel icon="ban">Block time</IconLabel>
        </h2>
        <ActionForm action={blockTime} submitLabel="Block these hours" submitIcon="ban">
          <Field label="Date" name="day" type="date" min={today} required />
          <div className="grid gap-5 sm:grid-cols-2">
            <Select label="From" name="from" defaultValue={9}>
              {HOURS.slice(0, -1).map((h) => (
                <option key={h} value={h}>
                  {formatHour(h)}
                </option>
              ))}
            </Select>
            <Select label="To" name="to" defaultValue={10}>
              {HOURS.slice(1).map((h) => (
                <option key={h} value={h}>
                  {formatHour(h)}
                </option>
              ))}
            </Select>
          </div>
          <Field label="Reason (staff only)" name="reason" maxLength={200} />
        </ActionForm>
      </section>
      <section className="panel">
        <h2 className="mb-4 text-xl sm:text-2xl">
          <IconLabel icon="clock">Blocked hours</IconLabel>
        </h2>
        {blocked.length ? (
          <ul className="divide-y divide-line">
            {blocked.map((slot) => (
              <li key={slot._id.toString()} className="flex items-center justify-between gap-4 py-3">
                <span>
                  <strong className="block">{formatDateTime(slot.start)}</strong>
                  {slot.reason}
                </span>
                <form action={unblockTime}>
                  <input type="hidden" name="id" value={slot._id.toString()} />
                  <button className="link">Unblock</button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p>No hours are blocked.</p>
        )}
      </section>
    </div>
  );
}
