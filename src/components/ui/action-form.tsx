"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { FormAction, FormState } from "@/types/forms";
import { checkForm, FormErrors, type Errors } from "./form-errors";
import { Icon, IconList, type IconName } from "./icon";
import { SourceField } from "./source-field";

type Props = {
  action: FormAction;
  children?: ReactNode;
  submitLabel: string;
  submitIcon?: IconName;
  className?: string;
  /** Shows a dialog once the form is sent, for public forms. */
  confirm?: boolean;
  /** Called when the form is emptied, to clear anything kept outside it. */
  onReset?: () => void;
};

/** Checks every field, then submits to a server action without clearing what the person typed if it fails. */
export function ActionForm({ onReset, ...props }: Props) {
  // A new key gives an empty form.
  const [round, setRound] = useState(0);
  return (
    <FormRound
      key={round}
      {...props}
      onReset={() => {
        setRound(round + 1);
        onReset?.();
      }}
    />
  );
}

function FormRound({
  action,
  children,
  submitLabel,
  submitIcon = "save",
  className = "grid gap-5",
  confirm = false,
  onReset,
}: Props & { onReset: () => void }) {
  const [state, dispatch, pending] = useActionState<FormState, FormData>(action, {});
  const [open, setOpen] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [shownState, setShownState] = useState(state);
  const sent = confirm && !!state.ok;

  // Each new answer from the server replaces the problems on screen.
  if (state !== shownState) {
    setShownState(state);
    setErrors(state.errors ?? {});
  }

  const context = useMemo(
    () => ({
      errors,
      clear: (...names: string[]) =>
        setErrors((old) => Object.fromEntries(Object.entries(old).filter(([name]) => !names.includes(name)))),
    }),
    [errors],
  );
  const problems = Object.keys(errors).length;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { errors: found, first } = checkForm(event.currentTarget);
    setErrors(found);
    if (first) {
      // A hidden field cannot take focus, so go to the buttons that fill it in.
      const target = first.type === "hidden" ? first.parentElement?.querySelector("button") : first;
      target?.focus();
      return;
    }
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  }

  /** Updates a message that is already showing while the person fixes that field. */
  function onChange(event: FormEvent<HTMLFormElement>) {
    const { name } = event.target as HTMLInputElement;
    if (!errors[name]) return;
    const problem = checkForm(event.currentTarget).errors[name];
    if (problem) setErrors({ ...errors, [name]: problem });
    else context.clear(name);
  }

  // The reference and links are shown nowhere else, so they can be opened again.
  if (sent && !open)
    return (
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn" onClick={() => setOpen(true)}>
          <Icon name="checkCircle" />
          See my confirmation
        </button>
        <button type="button" className="btn btn-line" onClick={onReset}>
          Start again
        </button>
      </div>
    );

  return (
    <>
      {/* noValidate: the browser would show one problem at a time. We show them all. */}
      <form onSubmit={onSubmit} onChange={onChange} noValidate className={className}>
        {confirm && (
          <p className="text-base text-slate">
            Fields marked <span className="font-semibold text-crimson">*</span> are required.
          </p>
        )}
        <FormErrors value={context}>{children}</FormErrors>
        {confirm && (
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
          <button type="submit" className="btn" disabled={pending || sent}>
            <Icon name={submitIcon} />
            {pending ? "One moment..." : submitLabel}
          </button>
          <p role="status" className={`font-semibold ${state.ok && !problems ? "text-ink" : "text-crimson"}`}>
            {problems > 0
              ? `Please fix the ${problems === 1 ? "field" : `${problems} fields`} marked above.`
              : !pending && !sent && !state.errors && state.message}
          </p>
        </div>
      </form>
      {sent && <Confirmation state={state} onClose={() => (state.reference ? setOpen(false) : onReset())} />}
    </>
  );
}

function Confirmation({ state, onClose }: { state: FormState; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-message`}
      onClose={onClose}
      className="pop m-auto max-h-[calc(100dvh-2rem)] w-[min(100%-2rem,34rem)] max-w-none overflow-y-auto overscroll-contain rounded-md bg-white text-ink shadow-2xl backdrop:bg-black/60"
    >
      <div className="flex items-center gap-4 bg-crimson px-6 py-6 text-white sm:px-8">
        <Icon name="checkCircle" className="size-10 shrink-0 text-tan" />
        <h2 id={`${id}-title`} className="text-2xl sm:text-3xl">
          {state.title ?? "Thank you"}
        </h2>
      </div>
      <div className="grid gap-5 px-6 py-7 sm:px-8">
        <p id={`${id}-message`} className="text-lg">
          {state.message}
        </p>
        {state.reference && (
          <p className="border-y border-line py-4">
            Your reference number, please save it:
            <strong className="block font-display text-2xl text-crimson">{state.reference}</strong>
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
        <button type="button" className="btn w-full" onClick={() => dialog.current?.close()}>
          Done
        </button>
      </div>
    </dialog>
  );
}
