"use client";

import { unstable_rethrow } from "next/navigation";
import { useId, useRef, useState, useTransition, type KeyboardEvent } from "react";
import { changeStatus } from "@/store/change-status";
import { useAppDispatch } from "@/store/hooks";
import type { StatusKind } from "@/store/records";
import type { FormState } from "@/types/forms";

// Amber needs attention, blue is under way, green is done, red went wrong, gray is off.
const TONES = {
  amber: { pill: "border-amber-300 bg-amber-50 text-amber-900", dot: "bg-amber-500" },
  blue: { pill: "border-sky-300 bg-sky-50 text-sky-900", dot: "bg-sky-600" },
  green: { pill: "border-emerald-300 bg-emerald-50 text-emerald-900", dot: "bg-emerald-600" },
  red: { pill: "border-red-300 bg-red-50 text-red-900", dot: "bg-red-600" },
  gray: { pill: "border-line bg-stone-100 text-slate", dot: "bg-stone-400" },
};

const STATUS_TONES: Record<string, keyof typeof TONES> = {
  pending: "amber",
  requested: "amber",
  new: "amber",
  confirmed: "blue",
  "link-sent": "blue",
  completed: "green",
  paid: "green",
  received: "green",
  answered: "green",
  "no-show": "red",
  cancelled: "gray",
};

const toneOf = (status: string) => TONES[STATUS_TONES[status] ?? "gray"];

/** The same colored status without a menu, for read-only lists. */
export function StatusBadge({ status, text }: { status: string; text: string }) {
  const tone = toneOf(status);
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[15px] font-semibold ${tone.pill}`}>
      <span className={`size-2 shrink-0 rounded-full ${tone.dot}`} />
      {text}
    </span>
  );
}

/** A colored status that opens a menu and saves as soon as a new one is picked. */
export function StatusForm({
  kind,
  id,
  status,
  options,
  label,
}: {
  kind: StatusKind;
  id: string;
  status: string;
  options: Record<string, string>;
  label: string;
}) {
  const dispatch = useAppDispatch();
  const [state, setState] = useState<FormState>({});
  const [pending, startTransition] = useTransition();
  const menuId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const tone = toneOf(status);

  function place() {
    if (!button.current || !menu.current) return;
    const box = button.current.getBoundingClientRect();
    const height = Object.keys(options).length * 44 + 14;
    const below = box.bottom + 6;
    const top = below + height > window.innerHeight ? Math.max(8, box.top - height - 6) : below;
    menu.current.style.top = `${top}px`;
    menu.current.style.left = `${Math.max(8, Math.min(box.left, window.innerWidth - 232))}px`;
  }

  function onOpen() {
    const list = menu.current;
    list?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({ preventScroll: true });
    // The menu does not move with the table, so scrolling closes it.
    window.addEventListener("scroll", () => list?.hidePopover(), { once: true, capture: true });
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>("button")];
    const at = items.indexOf(document.activeElement as HTMLElement);
    items[(at + step + items.length) % items.length].focus();
  }

  function choose(value: string) {
    menu.current?.hidePopover();
    if (value === status || pending) return;
    startTransition(async () => {
      try {
        setState(await dispatch(changeStatus(kind, id, value)));
      } catch (error) {
        // Lets Next.js move to another page, such as the sign in page.
        unstable_rethrow(error);
        setState({ message: "That did not save. Please try again." });
      }
    });
  }

  return (
    <div>
      <button
        ref={button}
        type="button"
        popoverTarget={menuId}
        aria-haspopup="menu"
        aria-label={`${label}: ${options[status] ?? status}`}
        aria-busy={pending}
        className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-[15px] font-semibold whitespace-nowrap transition hover:brightness-95 ${tone.pill} ${pending ? "opacity-60" : ""}`}
      >
        <span className={`size-2 shrink-0 rounded-full ${tone.dot} ${pending ? "animate-pulse" : ""}`} />
        {pending ? "Saving..." : (options[status] ?? status)}
        <svg viewBox="0 0 12 12" className="size-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.500-3.500" />
        </svg>
      </button>

      {/* A popover sits above the page, so the scrolling table cannot cut it off. */}
      <div
        ref={menu}
        id={menuId}
        popover="auto"
        role="menu"
        aria-label={label}
        onBeforeToggle={(event) => event.newState === "open" && place()}
        onToggle={(event) => event.newState === "open" && onOpen()}
        onKeyDown={onKeyDown}
        className="fixed inset-auto m-0 w-56 rounded-lg border border-line bg-white p-1.5 text-base text-ink shadow-xl"
      >
        {Object.entries(options).map(([value, text]) => (
          <button
            key={value}
            type="button"
            role="menuitemradio"
            aria-checked={value === status}
            onClick={() => choose(value)}
            className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left hover:bg-sand focus-visible:bg-sand aria-checked:font-semibold"
          >
            <span className={`size-2.5 shrink-0 rounded-full ${toneOf(value).dot}`} />
            <span className="flex-1">{text}</span>
            {value === status && (
              <svg viewBox="0 0 16 16" className="size-4 text-crimson" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m3 8.500 3.200 3.200L13 5" />
              </svg>
            )}
          </button>
        ))}
      </div>

      <p role="status" className={state.ok ? "sr-only" : "mt-1 text-crimson"}>
        {!pending && state.message}
      </p>
    </div>
  );
}
