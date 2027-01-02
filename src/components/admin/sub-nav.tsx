"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, IconLabel, type IconName } from "@/components/ui/icon";

export type SubNavSection = { id: string; label: string; icon: IconName; content: ReactNode };
export type SubNavTab = { id: string; label: string; icon: IconName; sections: SubNavSection[] };

/**
 * A bar of named tabs, and under it a smaller bar with the sections of the open tab. One section shows at a time.
 * The others are hidden, not removed, so typing that has not been saved yet survives a switch.
 */
export function SubNav({
  label,
  tabs,
  initial,
  initialSection,
}: {
  label: string;
  tabs: SubNavTab[];
  initial?: string;
  initialSection?: string;
}) {
  const first = tabs.find((tab) => tab.id === initial) ?? tabs[0];
  const [current, setCurrent] = useState(first.id);
  // The section last opened in each tab, so coming back to a tab shows the same one.
  const [opened, setOpened] = useState<Record<string, string | undefined>>({ [first.id]: initialSection });
  const sectionOf = (tab: SubNavTab) => (tab.sections.find((section) => section.id === opened[tab.id]) ?? tab.sections[0]).id;

  const openTab = useRef<HTMLLIElement>(null);
  // Where the crimson highlight sits. Null until it is measured; the open tab colors itself until then.
  const [highlight, setHighlight] = useState<{ x: number; width: number } | null>(null);

  useEffect(() => {
    const item = openTab.current;
    if (!item?.parentElement) return;
    // Runs straight away, and again when the screen or the text changes size.
    const observer = new ResizeObserver(() => setHighlight({ x: item.offsetLeft, width: item.offsetWidth }));
    observer.observe(item);
    observer.observe(item.parentElement);
    return () => observer.disconnect();
  }, [current]);

  function open(tab: SubNavTab, section: string) {
    setCurrent(tab.id);
    setOpened({ ...opened, [tab.id]: section });
    // Keeps the same section open after a refresh.
    window.history.replaceState(null, "", `?view=${tab.id}&section=${section}`);
  }

  return (
    <>
      <nav aria-label={label} className="mb-4 overflow-x-auto rounded-md border border-line bg-white p-1.5">
        <ul className="relative flex gap-1">
          {highlight && (
            <li
              aria-hidden="true"
              role="presentation"
              className="absolute inset-y-0 left-0 rounded bg-crimson shadow-md transition-[transform,width] duration-300 ease-out"
              style={{ width: highlight.width, transform: `translateX(${highlight.x}px)` }}
            />
          )}
          {tabs.map((tab) => (
            <li key={tab.id} ref={tab.id === current ? openTab : undefined} className="relative xl:flex-1">
              <button
                type="button"
                aria-current={tab.id === current ? "true" : undefined}
                onClick={(event) => {
                  open(tab, sectionOf(tab));
                  // On phones the bar scrolls, so a tab at its edge moves into full view.
                  event.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
                }}
                className={`group flex min-h-11 w-full items-center justify-center gap-2 rounded px-3.5 font-semibold whitespace-nowrap transition-colors duration-300 hover:text-crimson aria-[current=true]:text-white ${highlight ? "" : "aria-[current=true]:bg-crimson"}`}
              >
                <Icon
                  name={tab.icon}
                  className="size-[1.125rem] shrink-0 transition-transform duration-300 group-hover:scale-110 group-aria-[current=true]:scale-110"
                />
                {tab.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      {tabs.map((tab) => (
        <div key={tab.id} hidden={tab.id !== current} className="mx-auto max-w-4xl">
          {tab.sections.length > 1 && (
            <nav aria-label={tab.label} className="mx-auto mb-6 max-w-md rounded-full border border-line bg-white p-1 shadow-sm">
              <ul className="relative grid auto-cols-fr grid-flow-col">
                {/* The crimson pill, which slides to the open section. */}
                <li
                  aria-hidden="true"
                  role="presentation"
                  className="absolute inset-y-0 left-0 rounded-full bg-crimson shadow-md transition-transform duration-300 ease-out"
                  style={{
                    width: `${100 / tab.sections.length}%`,
                    transform: `translateX(${tab.sections.findIndex((section) => section.id === sectionOf(tab)) * 100}%)`,
                  }}
                />
                {tab.sections.map((section) => (
                  <li key={section.id} className="relative">
                    <button
                      type="button"
                      aria-current={section.id === sectionOf(tab) ? "true" : undefined}
                      onClick={() => open(tab, section.id)}
                      className="group flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-2 text-[15px] leading-tight font-semibold text-slate transition-colors duration-300 hover:text-crimson aria-[current=true]:text-white sm:text-base"
                    >
                      <Icon
                        name={section.icon}
                        className="size-[1.125rem] shrink-0 transition-transform duration-300 group-hover:scale-110 group-aria-[current=true]:scale-110"
                      />
                      {section.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {tab.sections.map((section) => (
            <section key={section.id} hidden={section.id !== sectionOf(tab)} className="panel animate-[fade_0.35s_ease-out]">
              <h2 className="mb-5 text-xl sm:text-2xl">
                <IconLabel icon={section.icon}>{section.label}</IconLabel>
              </h2>
              {section.content}
            </section>
          ))}
        </div>
      ))}
    </>
  );
}
