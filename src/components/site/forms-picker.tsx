"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { parseForms } from "./forms-list";

/** Two full-height sides: what applies to the visitor on the left, and the checklist that follows from it on the right. */
export function FormsPicker({ title, list }: { title: string; list: string }) {
  const panel = useRef<HTMLDialogElement>(null);
  const close = () => panel.current?.close();
  const [chosen, setChosen] = useState<string[]>([]);

  const forms = parseForms(list);
  const groups = [...new Set(forms.flatMap((form) => form.groups))];
  // With nothing chosen the whole list shows, so nobody misses a form by skipping this step.
  const needed = forms.map(
    (form) => !chosen.length || !form.groups.length || form.groups.some((group) => chosen.includes(group)),
  );
  const count = needed.filter(Boolean).length;

  const toggle = (group: string) =>
    setChosen(chosen.includes(group) ? chosen.filter((g) => g !== group) : [...chosen, group]);

  // Shown beside the checklist on large screens, and in a side panel on phones and tablets.
  const choices = (
    <div className="border-t border-white/30">
      {groups.map((group) => {
        const on = chosen.includes(group);
        return (
          <label
            key={group}
            className={`group relative flex min-h-12 cursor-pointer items-center justify-between gap-4 border-b border-white/30 py-2.5 transition-[color,padding] duration-300 hover:text-tan has-focus-visible:outline-3 has-focus-visible:outline-tan xl:text-lg ${on ? "pl-3 font-semibold text-tan" : ""}`}
          >
            <input type="checkbox" checked={on} onChange={() => toggle(group)} className="sr-only" />
            {group}
            <span
              className={`grid size-7 shrink-0 place-items-center rounded-full border transition-colors ${on ? "border-tan bg-tan text-crimson-deep" : "border-white/60 group-hover:border-tan"}`}
            >
              <Icon name={on ? "check" : "plus"} className="size-4" />
            </span>
          </label>
        );
      })}
    </div>
  );

  return (
    <section className="lg:grid lg:grid-cols-[2fr_3fr]">
      <div className="bg-crimson px-5 py-12 text-white sm:px-8 lg:py-20 lg:pr-[4vw] lg:pl-[5vw]">
        {/* Stays in view beside the longer list, where the screen is tall enough for all of it. */}
        <div className="lg:[@media(min-height:56rem)]:sticky lg:[@media(min-height:56rem)]:top-28">
          <h2 className="text-[8vw] leading-[1.08] whitespace-nowrap sm:text-5xl lg:text-[2.8vw]">{title}</h2>
          {groups.length > 0 && (
            <fieldset className="mt-8 max-lg:hidden">
              <legend className="text-lg xl:text-xl">Choose everything that applies to you</legend>
              <div className="mt-5">{choices}</div>
            </fieldset>
          )}
          {groups.length > 0 && (
            <div className="mt-5 lg:hidden">
              <p className="text-lg">
                {chosen.length ? `Your list is based on: ${chosen.join(", ")}.` : "Choose what applies to you, and see only the documents you need."}
              </p>
              <button type="button" className="btn btn-light mt-6 max-sm:w-full" onClick={() => panel.current?.showModal()}>
                <Icon name={chosen.length ? "pencil" : "checklist"} />
                {chosen.length ? "Change my choices" : "Choose what applies to you"}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white px-5 py-12 sm:px-8 lg:py-20 lg:pr-[5vw] lg:pl-[4vw]">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b-4 border-crimson pb-4">
          <p role="status" className="flex items-end gap-3 font-display lg:gap-4">
            <span className="text-7xl leading-[0.85] text-crimson lg:text-[6.5vw]">{count}</span>{" "}
            <span className="text-xl leading-tight lg:text-2xl">
              {count === 1 ? "item" : "items"} {chosen.length ? "you need" : "in the full list"}
            </span>
          </p>
          {chosen.length > 0 && (
            <button type="button" className="link min-h-11" onClick={() => setChosen([])}>
              Show the full list
            </button>
          )}
        </div>
        {/* Forms are hidden, not removed, so ticks stay when the choices change. */}
        <ul className="grid gap-x-10 xl:grid-cols-2">
          {forms.map((form, i) => (
            <li key={`${i}-${form.name}`} hidden={!needed[i]} className="border-b border-line">
              <label className="group flex h-full cursor-pointer items-start gap-4 py-4 transition-colors hover:text-crimson">
                <input type="checkbox" className="mt-1 size-6 shrink-0 accent-crimson" />
                <span>
                  <strong className="block font-display text-lg leading-snug group-has-checked:line-through xl:text-xl">{form.name}</strong>
                  <span className="text-slate">{form.detail}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={panel}
        aria-label="What applies to you?"
        // The content fills the panel, so a click on the dialog itself is a click outside it.
        onClick={(event) => event.target === event.currentTarget && close()}
        className="side-panel my-0 mr-0 ml-auto h-dvh max-h-none w-[min(88%,28rem)] max-w-none bg-crimson text-white backdrop:bg-black/50 lg:hidden"
      >
        <div className="flex h-full flex-col">
          <div className="flex shrink-0 items-center justify-between gap-4 px-5 py-4">
            <h3 className="text-xl">What applies to you?</h3>
            <button type="button" onClick={close} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-crimson-deep">
              <Icon name="close" className="size-6" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 pb-6">{choices}</div>
          <div className="shrink-0 border-t border-white/30 px-5 py-4">
            <button type="button" className="btn btn-light w-full" onClick={close}>
              <Icon name="check" />
              {chosen.length ? `Show my ${count} ${count === 1 ? "item" : "items"}` : "Show the full list"}
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
