"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, IconLabel, TERM_ICONS, type IconName } from "@/components/ui/icon";

export const ICON_BUTTON =
  "grid size-10 shrink-0 place-items-center rounded-md border border-line bg-white text-crimson transition hover:border-crimson hover:bg-sand";

/** A button that opens a panel from the right side of the screen. The content is only made once it opens, so long lists stay fast. */
export function PanelButton({
  icon,
  label,
  title,
  text,
  children,
}: {
  icon: IconName;
  /** What the button does, such as "Edit Jane Doe". */
  label: string;
  title: string;
  /** Shows a full button with this text in place of the small icon. */
  text?: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={text ? undefined : label}
        title={text ? undefined : label}
        onClick={() => setOpen(true)}
        className={text ? "btn" : ICON_BUTTON}
      >
        <Icon name={icon} />
        {text}
      </button>
      {open && (
        <Panel icon={icon} title={title} onClose={() => setOpen(false)}>
          {children}
        </Panel>
      )}
    </>
  );
}

function Panel({
  icon,
  title,
  onClose,
  children,
}: {
  icon: IconName;
  title: string;
  onClose: () => void;
  children: (close: () => void) => ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onClose={onClose}
      className="side-panel my-0 mr-0 ml-auto h-dvh max-h-none w-[min(100%,34rem)] max-w-none bg-white text-left text-base whitespace-normal text-ink backdrop:bg-black/50"
    >
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <h2 className="min-w-0 text-xl break-words sm:text-2xl">
            <IconLabel icon={icon}>{title}</IconLabel>
          </h2>
          <button
            type="button"
            onClick={close}
            className="flex min-h-11 shrink-0 items-center gap-2 rounded-md px-3 font-semibold text-crimson hover:bg-sand"
          >
            <Icon name="close" />
            Close
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children(close)}</div>
      </div>
    </dialog>
  );
}

/** Every detail of a record, one under the other. */
export function Details({ items }: { items: [term: string, value: string][] }) {
  return (
    <dl className="grid gap-4">
      {items.map(([term, value]) => (
        <div key={term} className="border-t border-line pt-3 first:border-t-0 first:pt-0">
          <dt className="flex items-center gap-2.5 font-semibold">
            <Icon name={TERM_ICONS[term] ?? "info"} className="size-[1.125rem] text-crimson" />
            {term}
          </dt>
          <dd className="pl-7 break-words whitespace-pre-line">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
