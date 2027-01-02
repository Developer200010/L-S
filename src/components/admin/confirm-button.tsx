"use client";

import { unstable_rethrow } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import type { FormState } from "@/types/forms";
import { ICON_BUTTON } from "./panel-button";

type Question = {
  title: string;
  /** The record it is about, in bold. */
  subject: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  action: () => Promise<FormState>;
};

/** A button that asks before it does something that cannot be undone. */
export function ConfirmButton({
  icon = "trash",
  label,
  text,
  ...question
}: Question & {
  icon?: IconName;
  label: string;
  /** Shows a full button with this text in place of the small icon. */
  text?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={text ? undefined : label}
        title={text ? undefined : label}
        onClick={() => setOpen(true)}
        className={text ? "btn btn-line text-crimson" : ICON_BUTTON}
      >
        <Icon name={icon} />
        {text}
      </button>
      {open && <ConfirmDialog {...question} icon={icon} onClose={() => setOpen(false)} />}
    </>
  );
}

function ConfirmDialog({
  icon,
  title,
  subject,
  children,
  confirmLabel,
  cancelLabel = "Cancel",
  action,
  onClose,
}: Question & { icon: IconName; onClose: () => void }) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [problem, setProblem] = useState("");
  const [pending, startTransition] = useTransition();
  const close = () => dialog.current?.close();

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  function confirm() {
    setProblem("");
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) close();
        else setProblem(result.message ?? "That did not work. Please try again.");
      } catch (error) {
        // Lets Next.js move to another page, such as the sign in page.
        unstable_rethrow(error);
        setProblem("That did not work. Please try again.");
      }
    });
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onClose={onClose}
      // The content fills the box, so a click on the dialog itself is a click outside it.
      onClick={(event) => event.target === event.currentTarget && close()}
      className="pop m-auto w-[min(100%-2rem,28rem)] max-w-none rounded-md bg-white text-base whitespace-normal text-ink shadow-2xl backdrop:bg-black/50"
    >
      <div className="p-6 text-center sm:p-8">
        <h3 id={`${id}-title`} className="text-2xl">
          {title}
        </h3>
        <div id={`${id}-text`} className="mt-4">
          <strong className="block break-words">{subject}</strong>
          <p className="mt-1">{children}</p>
        </div>
        {problem && (
          <p role="alert" className="mt-4 font-semibold text-crimson">
            {problem}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn btn-line" onClick={close}>
            {cancelLabel}
          </button>
          <button type="button" className="btn" disabled={pending} onClick={confirm}>
            <Icon name={icon} />
            {pending ? "One moment..." : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
