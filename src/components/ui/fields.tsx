"use client";

import { useContext, useId, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { splitPhone } from "@/lib/phone";
import { CountryCode } from "./country-code";
import { FieldError, FormErrors, useFieldError } from "./form-errors";
import { Icon, type IconName } from "./icon";

/** Marks a field that must be filled in. Screen readers already hear "required" from the field itself. */
export function Star() {
  return (
    <span aria-hidden="true" className="text-crimson">
      {" "}
      *
    </span>
  );
}

type Shared = {
  label: string;
  name: string;
  /** Shown when a required field is empty. */
  missing?: string;
};

/** The label, hint and error around any control. The error stays outside the label, so it is not read as part of it. */
function Frame({
  label,
  name,
  required,
  hint,
  errorId,
  action,
  children,
}: {
  label: string;
  name: string;
  required?: boolean;
  hint?: string;
  errorId: string;
  /** A button level with the label. It stays outside the label, so it is not read as part of it. */
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="relative min-w-0">
      <label className="block">
        <span className="label">
          {label}
          {required && <Star />}
        </span>
        {children}
        {hint && <span className="mt-1.5 block text-base text-slate">{hint}</span>}
      </label>
      {action}
      <FieldError name={name} id={errorId} />
    </div>
  );
}

function useErrorProps(name: string, label: string, missing?: string) {
  const errorId = useId();
  const invalid = !!useFieldError(name);
  return {
    errorId,
    props: {
      name,
      "data-missing": missing ?? `${label} is required.`,
      "aria-invalid": invalid || undefined,
      "aria-describedby": invalid ? errorId : undefined,
    },
  };
}

export function Field({
  label,
  name,
  missing,
  hint,
  icon,
  check,
  ...input
}: Shared & { hint?: string; icon?: IconName; check?: "email" } & ComponentProps<"input">) {
  const [shown, setShown] = useState(false);
  const password = input.type === "password";
  const { errorId, props } = useErrorProps(name, label, missing);
  return (
    <Frame
      label={label}
      name={name}
      required={input.required}
      hint={hint}
      errorId={errorId}
      action={
        password && (
          <button
            type="button"
            aria-label={`${shown ? "Hide" : "Show"} ${label.toLowerCase()}`}
            onClick={() => setShown(!shown)}
            className="absolute top-0 right-0 flex items-center gap-1.5 rounded-sm text-base font-semibold text-crimson transition hover:text-crimson-deep"
          >
            <Icon name="eye" className="size-[1.125rem]" />
            {shown ? "Hide" : "Show"}
          </button>
        )
      }
    >
      <span className="relative block">
        {icon && <Icon name={icon} className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-crimson" />}
        <input
          className={icon ? "input pl-11" : "input"}
          data-check={check}
          {...input}
          {...props}
          type={password && shown ? "text" : input.type}
        />
      </span>
    </Frame>
  );
}

/**
 * A country code menu joined to a phone number. Sends "phoneCode" and "phone", which phoneNumber() reads on the server.
 * Typing or pasting a number that starts with + picks the country by itself.
 */
export function PhoneField({ label, missing, defaultValue = "" }: { label: string; missing?: string; defaultValue?: string }) {
  const id = useId();
  const { errorId, props } = useErrorProps("phone", label, missing);
  const { clear } = useContext(FormErrors);
  const [initial] = useState(() => splitPhone(defaultValue));
  const [code, setCode] = useState(initial.code);
  const number = useRef<HTMLInputElement>(null);

  function onInput({ currentTarget: input }: FormEvent<HTMLInputElement>) {
    // Letters never make it into the number, whether typed or pasted.
    let value = input.value.replace(/[^\d\s()+.-]/g, "").replace(/(?!^)\+/g, "");
    if (value.startsWith("+")) {
      const found = splitPhone(value);
      // Until the code is complete, the number still starts with +.
      if (!found.local.startsWith("+")) {
        value = found.local;
        setCode(found.code);
        // The form may check this field before the new code is drawn.
        input.dataset.code = found.code;
      }
    }
    if (value !== input.value) input.value = value;
  }

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="label">
        {label}
        <Star />
      </label>
      <div className="relative flex">
        <CountryCode
          code={code}
          onPick={(next) => {
            setCode(next);
            clear("phone");
            number.current?.focus();
          }}
        />
        <input
          ref={number}
          id={id}
          className="input min-w-0 rounded-l-none"
          type="tel"
          autoComplete="tel-national"
          maxLength={30}
          required
          data-check="phone"
          data-code={code}
          defaultValue={initial.local}
          onInput={onInput}
          {...props}
        />
      </div>
      <FieldError name="phone" id={errorId} />
    </div>
  );
}

export function TextArea({
  label,
  name,
  missing,
  hint,
  ...input
}: Shared & { hint?: string } & ComponentProps<"textarea">) {
  const { errorId, props } = useErrorProps(name, label, missing);
  return (
    <Frame label={label} name={name} required={input.required} hint={hint} errorId={errorId}>
      <textarea className="input" rows={4} {...input} {...props} />
    </Frame>
  );
}

export function Select({
  label,
  name,
  missing,
  children,
  ...input
}: Shared & { children: ReactNode } & ComponentProps<"select">) {
  const { errorId, props } = useErrorProps(name, label, missing);
  return (
    <Frame label={label} name={name} required={input.required} errorId={errorId}>
      <select className="input" {...input} {...props}>
        {children}
      </select>
    </Frame>
  );
}

export function PersonFields() {
  return (
    <>
      <Field label="Full name" name="name" icon="user" autoComplete="name" required maxLength={120} missing="Please enter your full name." />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Email" name="email" icon="mail" type="email" check="email" autoComplete="email" required maxLength={200} missing="Please enter your email address." />
        <PhoneField label="Phone" missing="Please enter your phone number." />
      </div>
    </>
  );
}
