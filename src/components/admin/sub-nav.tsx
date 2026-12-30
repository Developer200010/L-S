"use client";

import { useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/icon";

export type SubNavTab = { id: string; label: string; icon: IconName; content: ReactNode };

/**
 * A bar of named tabs. Tabs that are not open are hidden, not removed,
 * so typing that has not been saved yet survives a switch.
 */
export function SubNav({ label, tabs, initial }: { label: string; tabs: SubNavTab[]; initial?: string }) {
  const [current, setCurrent] = useState(tabs.some((tab) => tab.id === initial) ? initial : tabs[0].id);

  return (
    <>
      <nav aria-label={label} className="mb-6 overflow-x-auto rounded-md border border-line bg-white p-1.5">
        <ul className="flex gap-1">
          {tabs.map((tab) => (
            <li key={tab.id} className="xl:flex-1">
              <button
                type="button"
                aria-current={tab.id === current ? "true" : undefined}
                onClick={() => {
                  setCurrent(tab.id);
                  // Keeps the same tab open after a refresh.
                  window.history.replaceState(null, "", `?view=${tab.id}`);
                }}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded px-3.5 font-semibold whitespace-nowrap transition-colors hover:bg-sand aria-[current=true]:bg-crimson aria-[current=true]:text-white"
              >
                <Icon name={tab.icon} className="size-[1.125rem]" />
                {tab.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      {tabs.map((tab) => (
        <div key={tab.id} hidden={tab.id !== current}>
          {tab.content}
        </div>
      ))}
    </>
  );
}
