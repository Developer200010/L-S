import type { ComponentProps, ReactNode } from "react";
import { Icon, type IconName } from "./icon";

export function Field({
  label,
  hint,
  icon,
  ...input
}: { label: string; hint?: string; icon?: IconName; name: string } & ComponentProps<"input">) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <span className="relative block">
        {icon && <Icon name={icon} className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-crimson" />}
        <input className={icon ? "input pl-11" : "input"} {...input} />
      </span>
      {hint && <span className="mt-1.5 block text-base text-slate">{hint}</span>}
    </label>
  );
}

export function TextArea({
  label,
  hint,
  ...input
}: { label: string; hint?: string; name: string } & ComponentProps<"textarea">) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <textarea className="input" rows={4} {...input} />
      {hint && <span className="mt-1.5 block text-base text-slate">{hint}</span>}
    </label>
  );
}

export function Select({
  label,
  children,
  ...input
}: { label: string; name: string; children: ReactNode } & ComponentProps<"select">) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select className="input" {...input}>
        {children}
      </select>
    </label>
  );
}

export function PersonFields() {
  return (
    <>
      <Field label="Full name" name="name" icon="user" autoComplete="name" required maxLength={120} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Email" name="email" icon="mail" type="email" autoComplete="email" required />
        <Field label="Phone" name="phone" icon="phone" type="tel" autoComplete="tel" required maxLength={30} />
      </div>
    </>
  );
}
