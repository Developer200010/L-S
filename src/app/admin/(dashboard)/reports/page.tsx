import type { Metadata } from "next";
import { BarList } from "@/components/admin/charts";
import { dollars, PageTitle } from "@/components/admin/parts";
import { Icon, type IconName } from "@/components/ui/icon";
import { PhoneText } from "@/components/ui/phone-text";
import { serviceName } from "@/lib/site";
import { easternDay, easternToDate } from "@/lib/time";
import { Booking } from "@/server/models/booking";
import { DocumentRequest, Message, Payment } from "@/server/models/request";
import { requireUser } from "@/server/services/auth";

export const metadata: Metadata = { title: "Reports" };

function tally(values: string[]) {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string | string[] }>;
}) {
  await requireUser();
  const { month: requested } = await searchParams;
  const thisMonth = easternDay(new Date()).slice(0, 7);
  const month =
    typeof requested === "string" && /^20\d{2}-(0[1-9]|1[0-2])$/.test(requested) ? requested : thisMonth;
  const [year, index] = month.split("-").map(Number);
  const next = index === 12 ? `${year + 1}-01` : `${year}-${String(index + 1).padStart(2, "0")}`;
  const range = { $gte: easternToDate(`${month}-01`, 0), $lt: easternToDate(`${next}-01`, 0) };

  const [bookings, paid, documents, messages] = await Promise.all([
    Booking.find({ createdAt: range }).select("source service").lean(),
    Payment.find({ status: "paid", paidAt: range }).select("amountCents").lean(),
    DocumentRequest.find({ createdAt: range }).select("source").lean(),
    Message.find({ createdAt: range }).select("source").lean(),
  ]);
  const sources = tally([...bookings, ...documents, ...messages].map((item) => item.source));
  const services = tally(bookings.map((b) => serviceName(b.service)));

  const totals: [string, string | number, IconName][] = [
    ["Bookings made", bookings.length, "calendarCheck"],
    ["Fees received", dollars(paid.reduce((sum, p) => sum + p.amountCents, 0)), "cash"],
    ["Upload requests", documents.length, "uploadFile"],
    ["Messages", messages.length, "message"],
  ];

  return (
    <>
      <PageTitle icon="bars" title="Monthly report">
        <form className="flex gap-2">
          <input className="input" type="month" name="month" aria-label="Month" defaultValue={month} max={thisMonth} />
          <button className="btn">
            <Icon name="eye" />
            Show
          </button>
        </form>
      </PageTitle>
      <dl className="mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {totals.map(([label, value, icon]) => (
          <div key={label} className="panel flex flex-col-reverse">
            <dt>{label}</dt>
            <dd className="mb-1 flex items-start justify-between gap-3 font-display text-4xl font-semibold text-crimson">
              {value}
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sand">
                <Icon name={icon} />
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <BarList icon="link" title={<PhoneText short="Client sources">Where people came from</PhoneText>} rows={sources} empty="Nothing recorded this month." />
        <BarList icon="briefcase" title="What they booked" rows={services} empty="No bookings this month." />
      </div>
    </>
  );
}
