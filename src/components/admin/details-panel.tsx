"use client";

import { useRef, type ReactNode } from "react";
import { Icon, IconLabel } from "@/components/ui/icon";

/** A "See details" button that opens a panel from the right side of the screen. */
export function DetailsPanel({ title, children }: { title: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <>
      <button type="button" className="link inline-flex items-center gap-2" onClick={() => dialog.current?.showModal()}>
        <Icon name="eye" className="size-[1.125rem]" />
        <span>
          See details
          <span className="sr-only"> for {title}</span>
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label={`Details for ${title}`}
        // The content fills the panel, so a click on the dialog itself is a click outside it.
        onClick={(event) => event.target === event.currentTarget && close()}
        className="side-panel my-0 mr-0 ml-auto h-dvh max-h-none w-[min(100%,28rem)] max-w-none bg-white text-base whitespace-normal text-ink backdrop:bg-black/50"
      >
        <div className="flex h-full flex-col">
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-6 py-4">
            <h2 className="min-w-0 text-xl break-words sm:text-2xl">
              <IconLabel icon="user">{title}</IconLabel>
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
          <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        </div>
      </dialog>
    </>
  );
}
