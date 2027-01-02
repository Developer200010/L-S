"use client";

import { useState, type ReactNode } from "react";
import { ActionForm } from "@/components/ui/action-form";
import { PersonFields, Star, TextArea } from "@/components/ui/fields";
import { FieldError } from "@/components/ui/form-errors";
import { Icon, SERVICE_ICONS, type IconName } from "@/components/ui/icon";
import { SERVICES, type ServiceId } from "@/lib/site";
import { formatHour } from "@/lib/time";
import { submitBooking } from "@/server/actions/public";
import { TimePicker } from "./time-picker";

type Mode = "in-person" | "online";

/**
 * The booking steps beside a crimson panel that fills in as choices are made.
 * The panel stays in view on large screens; on phones and tablets it sits just above the booking button.
 */
export function BookingForm({ initial, address }: { initial?: ServiceId; address: string }) {
  const [service, setService] = useState<ServiceId | undefined>(initial);
  const [hours, setHours] = useState(1);
  const [mode, setMode] = useState<Mode>();
  const [time, setTime] = useState<{ day: string; hour?: number }>();
  const chosen = SERVICES.find((s) => s.id === service);

  const day =
    time &&
    new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" }).format(
      new Date(`${time.day}T00:00:00Z`),
    );
  const rows: Row[] = [
    { icon: "briefcase", label: "Service", value: chosen?.shortName },
    { icon: "clock", label: "Length", value: hours === 2 ? "2 hours" : "1 hour" },
    { icon: "pin", label: "Where", value: mode && (mode === "online" ? "Online" : "At the office") },
    { icon: "calendar", label: "Date", value: day },
    { icon: "calendarCheck", label: "Start time", value: time?.hour === undefined ? undefined : `${formatHour(time.hour)} Eastern` },
  ];

  return (
    <section className="lg:grid lg:grid-cols-[1fr_1.7fr]">
      <div className="bg-crimson text-white max-lg:hidden">
        <div className="sticky top-14 py-16 pr-[3vw] pl-[5vw]">
          <Summary rows={rows} />
        </div>
      </div>
      <div className="bg-white px-5 py-12 sm:px-8 lg:px-[5vw] lg:py-16">
        <ActionForm
          action={submitBooking}
          submitLabel="Book appointment"
          submitIcon="calendarCheck"
          className="relative grid gap-10 lg:gap-14"
          confirm
          onReset={() => setTime(undefined)}
        >
          <Step number={1} title="What do you need?" required>
            <div className="grid gap-3">
              {SERVICES.map((s) => (
                <label key={s.id} className="choice sm:p-5">
                  <input
                    type="radio"
                    name="service"
                    value={s.id}
                    required
                    data-missing="Please choose a service."
                    checked={service === s.id}
                    onChange={() => setService(s.id)}
                  />
                  <span>
                    <strong className="block font-display text-lg sm:text-xl">{s.name}</strong>
                    <span className="text-slate">{s.short}</span>
                  </span>
                  <Icon name={SERVICE_ICONS[s.id]} className="mt-0.5 ml-auto size-7 shrink-0 text-crimson" />
                </label>
              ))}
            </div>
            <FieldError name="service" />
          </Step>

          <Step number={2} title="How long?" required>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { value: 1, title: "1 hour", detail: "Right for most appointments" },
                { value: 2, title: "2 hours", detail: "Extra paperwork or past filings" },
              ].map((option) => (
                <label key={option.value} className="choice sm:p-5">
                  <input
                    type="radio"
                    name="hours"
                    value={option.value}
                    checked={hours === option.value}
                    onChange={() => {
                      setHours(option.value);
                      // The free times depend on the length, so the time is chosen again.
                      setTime(undefined);
                    }}
                  />
                  <span>
                    <strong className="block font-display text-lg sm:text-xl">{option.title}</strong>
                    <span className="text-slate">{option.detail}</span>
                  </span>
                </label>
              ))}
            </div>
          </Step>

          <Step number={3} title="Where should we meet?" required>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  { value: "in-person", title: "At the office", detail: address, icon: "building" },
                  { value: "online", title: "Online", detail: chosen?.online ?? "Phone, text or Zoom", icon: "video" },
                ] as const
              ).map((option) => (
                <label key={option.value} className="choice sm:p-5">
                  <input
                    type="radio"
                    name="mode"
                    value={option.value}
                    required
                    data-missing="Please choose where to meet."
                    checked={mode === option.value}
                    onChange={() => setMode(option.value)}
                  />
                  <span>
                    <strong className="block font-display text-lg sm:text-xl">{option.title}</strong>
                    <span className="text-slate">{option.detail}</span>
                  </span>
                  <Icon name={option.icon} className="mt-0.5 ml-auto size-7 shrink-0 text-crimson" />
                </label>
              ))}
            </div>
            <FieldError name="mode" />
          </Step>

          <Step number={4} title="Pick a date and time" required>
            <TimePicker key={hours} hours={hours} onPick={(day, hour) => setTime({ day, hour })} />
          </Step>

          <Step number={5} title="Your details">
            <div className="grid gap-5">
              <PersonFields />
              <TextArea
                label="Anything we should know? (optional)"
                name="notes"
                maxLength={1000}
                hint="Please do not include Social Security or bank account numbers."
              />
            </div>
          </Step>

          <div className="-mx-5 bg-crimson px-5 py-9 text-white sm:-mx-8 sm:px-8 lg:hidden">
            <Summary rows={rows} />
          </div>
        </ActionForm>
      </div>
    </section>
  );
}

function Step({ number, title, required, children }: { number: number; title: string; required?: boolean; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="flex w-full items-center gap-4 border-t border-ink/30 pt-5 pb-5 font-display text-[1.375rem] font-semibold sm:text-3xl lg:gap-6">
        <span className="text-5xl leading-none font-normal text-crimson sm:text-6xl" aria-hidden="true">
          {number}
        </span>
        <span>
          {title}
          {required && <Star />}
        </span>
      </legend>
      {children}
    </fieldset>
  );
}

type Row = { icon: IconName; label: string; value?: string };

function Summary({ rows }: { rows: Row[] }) {
  return (
    <>
      <h2 className="text-2xl whitespace-nowrap sm:text-3xl lg:text-[2.2vw]">Your appointment</h2>
      <dl className="mt-6 border-b border-white/30 lg:mt-8">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-4 border-t border-white/30 py-4">
            <Icon name={row.icon} className="size-6 shrink-0 text-tan" />
            <div className="min-w-0">
              <dt className="text-base text-white/80">{row.label}</dt>
              <dd className={row.value ? "font-display text-lg font-semibold xl:text-xl" : "text-white/70"}>
                {row.value ?? "Not chosen yet"}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </>
  );
}
