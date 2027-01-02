import type { Types } from "mongoose";
import Link from "next/link";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { BarChart } from "@/components/admin/charts";
import { PageTitle } from "@/components/admin/parts";
import { bookingData } from "@/components/admin/record-data";
import { UpcomingTable } from "@/components/admin/record-tables";
import { Icon, IconLabel, type IconName } from "@/components/ui/icon";
import { addDays, easternDay, easternToDate, TIME_ZONE } from "@/lib/time";
import { Booking, type IBooking } from "@/server/models/booking";
import { Payment } from "@/server/models/request";
import { requireUser } from "@/server/services/auth";
import { getStatusCounts, getWaitingCounts } from "@/server/services/counts";

const dayLabel = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(new Date(`${day}T00:00:00Z`));

const wholeDollars = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

type BookingSummary = {
  upcoming: (IBooking & { _id: Types.ObjectId })[];
  comingUp: { count: number }[];
  days: { _id: { day: string; status: string }; count: number }[];
};

/** The next appointments, how many there are, and how many on each of the next 14 days, in one trip to the database. */
async function getBookings(today: string) {
  const [found] = await Booking.aggregate<BookingSummary>([
    { $match: { start: { $gte: easternToDate(today, 0) }, status: { $in: ["confirmed", "completed"] } } },
    {
      $facet: {
        upcoming: [{ $match: { status: "confirmed" } }, { $sort: { start: 1 } }, { $limit: 8 }],
        comingUp: [{ $match: { status: "confirmed" } }, { $count: "count" }],
        days: [
          { $match: { start: { $lt: easternToDate(addDays(today, 14), 0) } } },
          {
            $group: {
              _id: {
                day: { $dateToString: { date: "$start", format: "%Y-%m-%d", timezone: TIME_ZONE } },
                status: "$status",
              },
              count: { $sum: 1 },
            },
          },
        ],
      },
    },
  ]);
  return {
    upcoming: found.upcoming,
    comingUp: found.comingUp[0]?.count ?? 0,
    todayCount: found.days.find(({ _id }) => _id.day === today && _id.status === "confirmed")?.count ?? 0,
    appointments: Array.from({ length: 14 }, (_, i) => addDays(today, i)).map((day) => ({
      key: day,
      name: dayLabel(day, { weekday: "long", month: "short", day: "numeric" }),
      tick: dayLabel(day, { weekday: "narrow" }),
      subtick: String(Number(day.slice(8))),
      value: found.days.filter(({ _id }) => _id.day === day).reduce((sum, { count }) => sum + count, 0),
    })),
  };
}

/** Fees received in each of the last 6 months, in Eastern time. */
async function getFees(today: string) {
  const [year, month] = today.split("-").map(Number);
  const months = Array.from({ length: 6 }, (_, i) =>
    new Date(Date.UTC(year, month - 6 + i, 1)).toISOString().slice(0, 7),
  );
  const totals = await Payment.aggregate<{ _id: string; cents: number }>([
    { $match: { status: "paid", paidAt: { $gte: easternToDate(`${months[0]}-01`, 0) } } },
    {
      $group: {
        _id: { $dateToString: { date: "$paidAt", format: "%Y-%m", timezone: TIME_ZONE } },
        cents: { $sum: "$amountCents" },
      },
    },
  ]);
  return months.map((key) => ({
    key,
    name: dayLabel(`${key}-01`, { month: "long", year: "numeric" }),
    tick: dayLabel(`${key}-01`, { month: "short" }),
    subtick: key.slice(0, 4),
    value: (totals.find((total) => total._id === key)?.cents ?? 0) / 100,
  }));
}

export default async function OverviewPage() {
  const user = await requireUser();
  const today = easternDay(new Date());
  const [waiting, counts, bookings, fees] = await Promise.all([
    getWaitingCounts(),
    getStatusCounts(),
    getBookings(today),
    getFees(today),
  ]);

  const cards: { href: string; icon: IconName; count: number; label: string; more: string }[] = [
    { href: "/admin/bookings", icon: "calendar", count: bookings.todayCount, label: "Appointments today", more: `${bookings.comingUp} coming up` },
    { href: "/admin/documents?view=open", icon: "file", count: waiting.documents, label: "Waiting for documents", more: `${counts.documents.received ?? 0} received so far` },
    { href: "/admin/payments?view=waiting", icon: "card", count: waiting.payments, label: "Payments to confirm", more: `${counts.payments.paid ?? 0} paid so far` },
    { href: "/admin/messages", icon: "message", count: waiting.messages, label: "New messages", more: `${counts.messages.answered ?? 0} answered so far` },
  ];

  return (
    <>
      <AutoRefresh />
      <PageTitle icon="overview" title={`Welcome, ${user.name.split(" ")[0]}`}>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/bookings?view=blocked" className="btn btn-line text-crimson">
            <Icon name="ban" />
            Block time
          </Link>
          <Link href="/book" className="btn">
            <Icon name="plus" />
            New booking
          </Link>
        </div>
      </PageTitle>
      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((item) => (
          <Link key={item.href} href={item.href} className="panel transition hover:border-crimson">
            <span className="mb-1 flex items-start justify-between gap-3">
              <strong className="font-display text-4xl leading-tight text-crimson">{item.count}</strong>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sand text-crimson">
                <Icon name={item.icon} />
              </span>
            </span>
            <span className="block font-semibold">{item.label}</span>
            <span className="mt-1 block text-slate">{item.more}</span>
          </Link>
        ))}
      </div>
      <div className="mb-10 grid gap-4 xl:grid-cols-2">
        <BarChart
          title="Appointments"
          icon="calendar"
          period="Next 14 days"
          bars={bookings.appointments}
          empty="No appointments in the next 14 days."
        />
        <BarChart
          title="Fees received"
          icon="cash"
          period="Last 6 months"
          bars={fees}
          empty="No fees received in the last 6 months."
          format={wholeDollars}
        />
      </div>
      <h2 className="mb-4 text-xl sm:text-2xl">
          <IconLabel icon="clock">Coming up</IconLabel>
        </h2>
      <UpcomingTable list="bookings:overview" rows={bookings.upcoming.map(bookingData)} />
    </>
  );
}
