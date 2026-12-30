import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TimePicker } from "@/components/site/time-picker";
import { ActionForm } from "@/components/ui/action-form";
import { Icon, IconLabel, IconList, TERM_ICONS } from "@/components/ui/icon";
import { PhoneText } from "@/components/ui/phone-text";
import { SERVICES, serviceName, telHref } from "@/lib/site";
import { formatDateTime } from "@/lib/time";
import { cancelBooking, moveBooking } from "@/server/actions/public";
import { findManagedBooking } from "@/server/services/bookings";
import { getContent } from "@/server/services/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Your appointment",
  robots: { index: false },
  referrer: "no-referrer",
};

export default async function ManagePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [booking, content] = await Promise.all([findManagedBooking(token), getContent()]);
  if (!booking) notFound();
  const service = SERVICES.find((s) => s.id === booking.service);
  const changeable = booking.status === "confirmed" && booking.start > new Date();

  return (
    <div className="wrap grid gap-12 py-12 lg:grid-cols-2 lg:gap-16 lg:py-20">
      <div>
        <h1>
          {booking.status === "cancelled" ? (
            <PhoneText short="Cancelled">Appointment cancelled</PhoneText>
          ) : (
            "Your appointment"
          )}
        </h1>
        <dl className="mt-8 grid gap-4">
          {[
            ["When", formatDateTime(booking.start)],
            ["Length", booking.hours === 2 ? "2 hours" : "1 hour"],
            ["Service", serviceName(booking.service)],
            ["Where", booking.mode === "online" ? `Online: ${service?.online ?? "we will contact you"}` : content.address],
            ["Reference", booking.reference],
          ].map(([term, value]) => (
            <div key={term} className="border-t border-line pt-3">
              <dt className="flex items-center gap-3 font-semibold">
                <Icon name={TERM_ICONS[term] ?? "info"} className="size-5 text-crimson" />
                {term}
              </dt>
              <dd className="pl-8">{value}</dd>
            </div>
          ))}
        </dl>
        {changeable && service && (
          <>
            <h2 className="mt-10 text-xl sm:text-2xl">
              <IconLabel icon="checklist">What to bring</IconLabel>
            </h2>
            <IconList items={service.bring} className="mt-4" />
          </>
        )}
      </div>
      {changeable ? (
        <div className="grid gap-8 self-start">
          <section className="panel">
            <h2 className="mb-5 text-xl sm:text-2xl">
              <IconLabel icon="calendar">Choose a new time</IconLabel>
            </h2>
            <ActionForm action={moveBooking.bind(null, token)} submitLabel="Move appointment" submitIcon="calendarCheck">
              <TimePicker key={booking.start.getTime()} hours={booking.hours} token={token} />
            </ActionForm>
          </section>
          <section className="panel">
            <h2 className="mb-3 text-xl sm:text-2xl">
              <IconLabel icon="ban">Can&apos;t make it?</IconLabel>
            </h2>
            <p className="mb-5">Cancelling frees your time for someone else. You can book again whenever you like.</p>
            <ActionForm action={cancelBooking.bind(null, token)} submitLabel="Cancel appointment" submitIcon="close" />
          </section>
        </div>
      ) : (
        <div className="self-start rounded-md bg-sand p-7">
          <p>
            This appointment can no longer be changed online. Call{" "}
            <a className="link" href={telHref(content.phone)}>
              {content.phone}
            </a>{" "}
            if you need help.
          </p>
          <Link href="/book" className="btn mt-5">
            <Icon name="calendarCheck" />
            Book a new appointment
          </Link>
        </div>
      )}
    </div>
  );
}
