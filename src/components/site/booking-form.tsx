"use client";

import { useState } from "react";
import { ActionForm } from "@/components/ui/action-form";
import { PersonFields, TextArea } from "@/components/ui/fields";
import { Icon, IconLabel, SERVICE_ICONS } from "@/components/ui/icon";
import { SERVICES, type ServiceId } from "@/lib/site";
import { submitBooking } from "@/server/actions/public";
import { TimePicker } from "./time-picker";

export function BookingForm({ initial, address }: { initial?: ServiceId; address: string }) {
  const [service, setService] = useState<ServiceId | undefined>(initial);
  const [hours, setHours] = useState(1);
  const chosen = SERVICES.find((s) => s.id === service);

  return (
    <ActionForm
      action={submitBooking}
      submitLabel="Book appointment"
      submitIcon="calendarCheck"
      className="relative grid gap-10"
      replaceOnSuccess
    >
      <fieldset>
        <legend className="mb-4 font-display text-xl font-semibold sm:text-2xl">
          <IconLabel icon="briefcase">What do you need?</IconLabel>
        </legend>
        <div className="grid gap-3">
          {SERVICES.map((s) => (
            <label key={s.id} className="choice">
              <input
                type="radio"
                name="service"
                value={s.id}
                required
                checked={service === s.id}
                onChange={() => setService(s.id)}
              />
              <span>
                <strong className="block">{s.name}</strong>
                <span className="text-slate">{s.short}</span>
              </span>
              <Icon name={SERVICE_ICONS[s.id]} className="mt-0.5 ml-auto size-6 text-crimson" />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-4 font-display text-xl font-semibold sm:text-2xl">
          <IconLabel icon="clock">How long?</IconLabel>
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { value: 1, title: "1 hour", detail: "Right for most appointments" },
            { value: 2, title: "2 hours", detail: "Extra paperwork, past filings or more to discuss" },
          ].map((option) => (
            <label key={option.value} className="choice">
              <input
                type="radio"
                name="hours"
                value={option.value}
                checked={hours === option.value}
                onChange={() => setHours(option.value)}
              />
              <span>
                <strong className="block">{option.title}</strong>
                <span className="text-slate">{option.detail}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-4 font-display text-xl font-semibold sm:text-2xl">
          <IconLabel icon="pin">Where should we meet?</IconLabel>
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="choice">
            <input type="radio" name="mode" value="in-person" required />
            <span>
              <strong className="block">At the office</strong>
              <span className="text-slate">{address}</span>
            </span>
            <Icon name="building" className="mt-0.5 ml-auto size-6 text-crimson" />
          </label>
          <label className="choice">
            <input type="radio" name="mode" value="online" />
            <span>
              <strong className="block">Online</strong>
              <span className="text-slate">{chosen?.online ?? "Phone, text or Zoom"}</span>
            </span>
            <Icon name="video" className="mt-0.5 ml-auto size-6 text-crimson" />
          </label>
        </div>
      </fieldset>

      <section>
        <h2 className="mb-4 text-xl sm:text-2xl">
          <IconLabel icon="calendar">Pick a date and time</IconLabel>
        </h2>
        <TimePicker key={hours} hours={hours} />
      </section>

      <fieldset className="grid gap-5">
        <legend className="mb-4 font-display text-xl font-semibold sm:text-2xl">
          <IconLabel icon="user">Your details</IconLabel>
        </legend>
        <PersonFields />
        <TextArea
          label="Anything we should know? (optional)"
          name="notes"
          maxLength={1000}
          hint="Please do not include Social Security or bank account numbers."
        />
      </fieldset>
    </ActionForm>
  );
}
