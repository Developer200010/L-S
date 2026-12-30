import Link from "next/link";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { BarChart } from "@/components/admin/charts";
import { PageTitle, PERSON_COLUMNS, PersonCells, Table } from "@/components/admin/parts";
import { Icon, IconLabel, type IconName } from "@/components/ui/icon";
import { serviceName } from "@/lib/site";
import { addDays, easternDay, easternToDate, formatDateTime } from "@/lib/time";
import { Booking } from "@/server/models/booking";
import { DocumentRequest, Message, Payment } from "@/server/models/request";
import { requireUser } from "@/server/services/auth";

const dayLabel = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(new Date(`${day}T00:00:00Z`));

const wholeDollars = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

/** Appointments over the next 14 days and fees received over the last 6 months, in Eastern time. */
async function getChartData(today: string) {
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i));
  const [year, month] = today.split("-").map(Number);
  const months = Array.from({ length: 6 }, (_, i) =>
    new Date(Date.UTC(year, month - 6 + i, 1)).toISOString().slice(0, 7),
  );
  const [bookings, fees] = await Promise.all([
    Booking.find({
      status: { $in: ["confirmed", "completed"] },
      start: { $gte: easternToDate(today, 0), $lt: easternToDate(addDays(today, 14), 0) },
    })
      .select("start")
      .lean(),
    Payment.find({ status: "paid", paidAt: { $gte: easternToDate(`${months[0]}-01`, 0) } })
      .select("amountCents paidAt")
      .lean(),
  ]);
  return {
    appointments: days.map((day) => ({
      key: day,
      name: dayLabel(day, { weekday: "long", month: "short", day: "numeric" }),
      tick: dayLabel(day, { weekday: "narrow" }),
      subtick: String(Number(day.slice(8))),
      value: bookings.filter((b) => easternDay(b.start) === day).length,
    })),
    fees: months.map((key) => ({
      key,
      name: dayLabel(`${key}-01`, { month: "long", year: "numeric" }),
      tick: dayLabel(`${key}-01`, { month: "short" }),
      subtick: key.slice(0, 4),
      value:
        fees
          .filter((p) => p.paidAt && easternDay(p.paidAt).startsWith(key))
          .reduce((sum, p) => sum + p.amountCents, 0) / 100,
    })),
  };
}

export default async function OverviewPage() {
  const user = await requireUser();
  const today = easternDay(new Date());
  const startOfToday = easternToDate(today, 0);
  const [todayCount, documents, payments, messages, upcoming, comingUp, received, paid, answered, charts] = await Promise.all([
    Booking.countDocuments({
      status: "confirmed",
      start: { $gte: startOfToday, $lt: easternToDate(addDays(today, 1), 0) },
    }),
    DocumentRequest.countDocuments({ status: { $ne: "received" } }),
    Payment.countDocuments({ status: "pending" }),
    Message.countDocuments({ status: "new" }),
    Booking.find({ status: "confirmed", start: { $gte: startOfToday } })
      .sort({ start: 1 })
      .limit(8)
      .lean(),
    Booking.countDocuments({ status: "confirmed", start: { $gte: startOfToday } }),
    DocumentRequest.countDocuments({ status: "received" }),
    Payment.countDocuments({ status: "paid" }),
    Message.countDocuments({ status: "answered" }),
    getChartData(today),
  ]);

  const cards: { href: string; icon: IconName; count: number; label: string; more: string }[] = [
    { href: "/admin/bookings", icon: "calendar", count: todayCount, label: "Appointments today", more: `${comingUp} coming up` },
    { href: "/admin/documents?view=open", icon: "file", count: documents, label: "Waiting for documents", more: `${received} received so far` },
    { href: "/admin/payments?view=waiting", icon: "card", count: payments, label: "Payments to confirm", more: `${paid} paid so far` },
    { href: "/admin/messages", icon: "message", count: messages, label: "New messages", more: `${answered} answered so far` },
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
          bars={charts.appointments}
          empty="No appointments in the next 14 days."
        />
        <BarChart
          title="Fees received"
          icon="cash"
          period="Last 6 months"
          bars={charts.fees}
          empty="No fees received in the last 6 months."
          format={wholeDollars}
        />
      </div>
      <h2 className="mb-4 text-xl sm:text-2xl">
          <IconLabel icon="clock">Coming up</IconLabel>
        </h2>
      <Table head={["When", ...PERSON_COLUMNS, "Service", "Where"]} empty="No upcoming appointments yet.">
        {upcoming.map((b) => (
          <tr key={b._id.toString()}>
            <td>{formatDateTime(b.start)}</td>
            <PersonCells id={b.client.toString()} name={b.name} email={b.email} phone={b.phone} />
            <td>{serviceName(b.service)}</td>
            <td>{b.mode === "online" ? "Online" : "Office"}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
