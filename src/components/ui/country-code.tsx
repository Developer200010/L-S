"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { COUNTRY_CODES } from "@/lib/phone";
import { Icon } from "./icon";

/** Other names people may search for. */
const ALSO: Record<string, string> = {
  "1": "US USA America Puerto Rico Jamaica Bahamas Barbados Trinidad and Tobago Dominican Republic Dominica Grenada Antigua and Barbuda Saint St Lucia Kitts and Nevis Vincent Bermuda Cayman Islands Turks and Caicos Virgin Islands Anguilla Montserrat Sint Maarten Guam American Samoa",
  "7": "Russian Federation",
  "31": "Holland",
  "44": "UK Great Britain England Scotland Wales Northern Ireland",
  "82": "Republic of Korea",
  "90": "Turkiye",
  "95": "Burma",
  "225": "Cote d'Ivoire",
  "238": "Cabo Verde",
  "243": "DRC Democratic Republic of the Congo",
  "268": "Swaziland",
  "420": "Czech Republic",
  "670": "East Timor",
  "971": "UAE Dubai Abu Dhabi",
};

/** Plain lower-case words with a space on each side, so a search can match the start of any word. */
const words = (text: string) =>
  ` ${text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()} `;

const COUNTRIES = COUNTRY_CODES.map((country) => ({
  ...country,
  text: words(`${country.name} ${country.code} ${ALSO[country.code] ?? ""}`),
}));

function search(query: string) {
  const wanted = words(query).trimEnd();
  if (!wanted) return COUNTRIES;
  const found = COUNTRIES.filter((country) => country.text.includes(wanted));
  // Whole words first, so "UK" finds the United Kingdom before Ukraine.
  const whole = (country: (typeof COUNTRIES)[number]) => Number(country.text.includes(`${wanted} `));
  return found.sort((a, b) => whole(b) - whole(a));
}

/** The country code button and its searchable list. The list is as wide as the nearest "relative" box around it. */
export function CountryCode({ code, onPick }: { code: string; onPick: (code: string) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const name = COUNTRY_CODES.find((country) => country.code === code)?.name;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div
      ref={box}
      className="flex shrink-0"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <input type="hidden" name="phoneCode" value={code} />
      <button
        ref={button}
        type="button"
        aria-label={`Country code: ${name} +${code}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-l-md border border-r-0 border-slate/60 bg-sand/50 px-3 text-base font-semibold transition hover:bg-sand"
      >
        <Icon name="phone" className="size-5 text-crimson" />
        +{code}
        <svg viewBox="0 0 12 12" className={`size-3 transition ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </button>
      {open && (
        <CountryList
          code={code}
          onPick={(next) => {
            setOpen(false);
            onPick(next);
          }}
          onClose={() => {
            setOpen(false);
            button.current?.focus();
          }}
        />
      )}
    </div>
  );
}

function CountryList({ code, onPick, onClose }: { code: string; onPick: (code: string) => void; onClose: () => void }) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(() => COUNTRIES.findIndex((country) => country.code === code));
  const found = search(query);

  // Near the bottom of the screen, the page moves up enough to show the whole list.
  // The braces matter: newer browsers return a promise from scrollIntoView, which React does not accept here.
  useEffect(() => {
    panel.current?.scrollIntoView({ block: "nearest" });
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown") setActive(Math.min(active + 1, found.length - 1));
    else if (event.key === "ArrowUp") setActive(Math.max(active - 1, 0));
    else if (event.key === "Escape") onClose();
    else if (event.key === "Enter") {
      if (found[active]) onPick(found[active].code);
    } else return;
    // Enter must not send the form, and the arrows must not move the cursor.
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div
      ref={panel}
      role="dialog"
      aria-label="Choose a country code"
      className="absolute inset-x-0 top-full z-30 mt-1.5 scroll-mb-24 rounded-md border border-line bg-white shadow-xl"
    >
      <div className="relative border-b border-line p-2">
        <Icon name="search" className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-crimson" />
        <input
          autoFocus
          type="text"
          role="combobox"
          aria-label="Search country or code"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-controls={`${id}-list`}
          aria-activedescendant={found[active] && `${id}-${found[active].code}`}
          autoComplete="off"
          placeholder="Search country or code"
          className="input pl-11"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      <ul id={`${id}-list`} role="listbox" aria-label="Countries" className="max-h-64 overflow-y-auto overscroll-contain py-1">
        {found.map((country, i) => (
          <li
            key={country.code}
            id={`${id}-${country.code}`}
            ref={i === active ? (item) => { item?.scrollIntoView({ block: "nearest" }); } : undefined}
            role="option"
            aria-selected={country.code === code}
            // Keeps the cursor in the search box until a country is chosen.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onPick(country.code)}
            className={`flex cursor-pointer justify-between gap-4 px-4 py-2 text-base hover:bg-sand aria-selected:font-semibold aria-selected:text-crimson ${i === active ? "bg-sand" : ""}`}
          >
            <span>{country.name}</span>
            <span className="shrink-0">+{country.code}</span>
          </li>
        ))}
      </ul>
      <p role="status" className={found.length ? "sr-only" : "px-4 pb-4 text-base text-slate"}>
        {found.length ? `${found.length} found` : "No country matches that search."}
      </p>
    </div>
  );
}
