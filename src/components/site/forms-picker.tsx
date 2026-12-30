"use client";

import { useRef, useState } from "react";
import { Icon, IconLabel } from "@/components/ui/icon";
import { FormItem, parseForms, type FormEntry } from "./forms-list";

function Details({ forms }: { forms: FormEntry[] }) {
  return (
    <ul className="space-y-3">
      {forms.map((form) => (
        <li key={form.name}>
          <strong className="block">{form.name}</strong>
          <span className="text-slate">{form.detail}</span>
        </li>
      ))}
    </ul>
  );
}

/** A side panel where people choose what applies to them, and the list of documents that follows from it. */
export function FormsPicker({ list }: { list: string }) {
  const panel = useRef<HTMLDialogElement>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const close = () => panel.current?.close();

  const forms = parseForms(list);
  const groups = [...new Set(forms.flatMap((form) => form.groups))];
  const forEveryone = forms.filter((form) => !form.groups.length);
  // With nothing chosen the whole list shows, so nobody misses a form by skipping this step.
  const needed = forms.map(
    (form) => !chosen.length || !form.groups.length || form.groups.some((group) => chosen.includes(group)),
  );
  const count = needed.filter(Boolean).length;
  const items = `${count} ${count === 1 ? "item" : "items"}`;

  const toggle = (group: string) =>
    setChosen(chosen.includes(group) ? chosen.filter((g) => g !== group) : [...chosen, group]);

  return (
    <>
      {groups.length > 0 && (
        <div className="text-center">
          <p className="mx-auto max-w-[52ch] text-lg text-balance">
            {chosen.length
              ? `Your list is based on: ${chosen.join(", ")}.`
              : "Tell us what applies to you, and we will show only the documents you need."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <button type="button" className="btn" onClick={() => panel.current?.showModal()}>
              <Icon name={chosen.length ? "pencil" : "search"} />
              {chosen.length ? "Change my choices" : "Find my documents"}
            </button>
            {chosen.length > 0 && (
              <button type="button" className="link" onClick={() => setChosen([])}>
                Show the full list
              </button>
            )}
          </div>
        </div>
      )}

      <h3 className="mt-12 mb-5 text-center">{chosen.length ? `You need ${items}` : `Full list: ${items}`}</h3>
      {/* Forms are hidden, not removed, so ticks stay when the choices change. */}
      <ul className="grid gap-x-10 sm:grid-cols-2">
        {forms.map((form, i) => (
          <FormItem key={`${i}-${form.name}`} form={form} hidden={!needed[i]} />
        ))}
      </ul>

      <dialog
        ref={panel}
        aria-label="Find my documents"
        // The content fills the panel, so a click on the dialog itself is a click outside it.
        onClick={(event) => event.target === event.currentTarget && close()}
        className="side-panel my-0 mr-0 ml-auto h-dvh max-h-none w-[min(100%,30rem)] max-w-none bg-white text-ink backdrop:bg-black/50"
      >
        <div className="flex h-full flex-col">
          <div className="flex shrink-0 items-center justify-between gap-4 bg-crimson px-6 py-4 text-white">
            <h3 className="flex items-center gap-3">
              <Icon name="checklist" className="size-6 max-sm:hidden" />
              What applies to you?
            </h3>
            <button
              type="button"
              onClick={close}
              className="flex min-h-11 shrink-0 items-center gap-2 rounded-md px-3 font-semibold hover:bg-crimson-deep"
            >
              <Icon name="close" />
              Close
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5">
            <p>Choose as many as you like. The forms you need appear under each one.</p>
            <ul className="mt-5 space-y-3">
              {groups.map((group) => {
                const on = chosen.includes(group);
                return (
                  <li
                    key={group}
                    className={`rounded-md border transition-colors ${on ? "border-crimson bg-sand" : "border-line hover:border-crimson"}`}
                  >
                    <label className="flex min-h-14 cursor-pointer items-center gap-3 px-4 py-3 font-semibold">
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => toggle(group)}
                        className="size-5 shrink-0 accent-crimson"
                      />
                      {group}
                    </label>
                    {on && (
                      <div className="pop mx-4 border-t border-tan py-4 pl-8">
                        <Details forms={forms.filter((form) => form.groups.includes(group))} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            {forEveryone.length > 0 && (
              <div className="mt-8 border-t border-line pt-6">
                <h3 className="mb-4">
                  <IconLabel icon="people">Everyone needs these</IconLabel>
                </h3>
                <Details forms={forEveryone} />
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-5 border-t border-line px-6 py-4">
            <button type="button" className="btn flex-1" onClick={close}>
              <Icon name="check" />
              <span role="status">{chosen.length ? `Show my ${items}` : "Show the full list"}</span>
            </button>
            {chosen.length > 0 && (
              <button type="button" className="link" onClick={() => setChosen([])}>
                Clear
              </button>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
