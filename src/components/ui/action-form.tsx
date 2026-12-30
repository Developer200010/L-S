"use client";

import Link from "next/link";
import { startTransition, useActionState, type FormEvent, type ReactNode } from "react";
import type { FormAction, FormState } from "@/types/forms";
import { Icon, IconList, type IconName } from "./icon";
import { SourceField } from "./source-field";

/**
 * Submits to a server action without clearing what the person typed if it fails.
 * `replaceOnSuccess` swaps the form for a confirmation, for public forms.
 */
export function ActionForm({
  action,
  children,
  submitLabel,
  submitIcon = "save",
  className = "grid gap-5",
  replaceOnSuccess = false,
}: {
  action: FormAction;
  children?: ReactNode;
  submitLabel: string;
  submitIcon?: IconName;
  className?: string;
  replaceOnSuccess?: boolean;
}) {
  const [state, dispatch, pending] = useActionState<FormState, FormData>(action, {});

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  }

  if (replaceOnSuccess && state.ok) return <Confirmation state={state} />;

  return (
    <form onSubmit={onSubmit} className={className}>
      {children}
      {replaceOnSuccess && (
        <>
          <SourceField />
          <div className="absolute -left-[9999px]" aria-hidden="true">
            <label>
              Company
              <input name="company" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
        </>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn" disabled={pending}>
          <Icon name={submitIcon} />
          {pending ? "One moment..." : submitLabel}
        </button>
        <p role="status" className={`font-semibold ${state.ok ? "text-ink" : "text-crimson"}`}>
          {!pending && state.message}
        </p>
      </div>
    </form>
  );
}

function Confirmation({ state }: { state: FormState }) {
  return (
    <div role="status" className="pop grid gap-5 rounded-md bg-sand p-6 sm:p-8">
      <h2 className="flex items-center gap-3">
        <Icon name="checkCircle" className="size-9 text-crimson" />
        {state.message}
      </h2>
      {state.reference && (
        <p>
          Your reference number is{" "}
          <strong className="font-display text-xl whitespace-nowrap">{state.reference}</strong>. Please
          save it. It connects your appointments, payments and documents.
        </p>
      )}
      {!!state.lines?.length && <IconList items={state.lines} />}
      {!!state.links?.length && (
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          {state.links.map((link) =>
            link.href.startsWith("/") ? (
              <Link key={link.href} href={link.href} className="link">
                {link.label}
              </Link>
            ) : (
              <a key={link.href} href={link.href} className="btn" rel="noopener noreferrer" target="_blank">
                {link.label}
              </a>
            ),
          )}
        </div>
      )}
    </div>
  );
}
