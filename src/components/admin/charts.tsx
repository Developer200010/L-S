import type { ReactNode } from "react";
import { Icon, IconLabel, type IconName } from "@/components/ui/icon";

type Bar = { key: string; name: string; tick: string; subtick: string; value: number };

/** The smallest round step that lets two steps reach the highest bar. */
function roundStep(highest: number) {
  for (let size = 1; ; size *= 10) {
    for (const n of [1, 2, 3, 4, 5]) if (n * size * 2 >= highest) return n * size;
  }
}

/** Upright bars for amounts over time. Hover, tap or tab to a bar for its value. */
export function BarChart({
  title,
  icon,
  period,
  bars,
  empty,
  format = String,
}: {
  title: string;
  icon: IconName;
  period: string;
  bars: Bar[];
  empty: string;
  format?: (value: number) => string;
}) {
  const highest = Math.max(...bars.map((bar) => bar.value));
  const total = bars.reduce((sum, bar) => sum + bar.value, 0);
  const step = roundStep(highest);
  const top = step * 2;

  return (
    <section className="panel flex h-full min-w-0 flex-col">
      <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sand text-crimson">
            <Icon name={icon} />
          </span>
          <div>
            <h2 className="text-xl sm:text-xl">{title}</h2>
            <p className="mt-1 text-slate">{period}</p>
          </div>
        </div>
        <p className="text-right">
          <strong className="block font-display text-3xl leading-none text-crimson">{format(total)}</strong>
          <span className="mt-1 block text-slate">in total</span>
        </p>
      </div>
      {highest === 0 ? (
        <p className="grid min-h-64 flex-1 place-items-center text-center text-slate">{empty}</p>
      ) : (
        <div className="mt-10 grid grid-cols-[2.5rem_1fr] gap-x-3 text-sm text-slate">
          <div className="flex h-44 flex-col justify-between text-right leading-none" aria-hidden="true">
            {[top, step, 0].map((tick) => (
              <span key={tick} className="-my-[0.5em]">
                {format(tick)}
              </span>
            ))}
          </div>
          <div className="relative h-44">
            <div className="absolute inset-0 flex flex-col justify-between" aria-hidden="true">
              <span className="border-t border-line/60" />
              <span className="border-t border-line/60" />
              <span className="border-t border-slate/50" />
            </div>
            <ul className="relative flex h-full">
              {bars.map((bar, i) => (
                <li
                  key={bar.key}
                  tabIndex={0}
                  aria-label={`${bar.name}: ${format(bar.value)}`}
                  className="group relative flex h-full min-w-0 flex-1 items-end justify-center rounded-t-sm hover:bg-sand/60 focus-visible:bg-sand/60"
                >
                  {bar.value > 0 && (
                    <span
                      className="chart-bar relative w-3/5 max-w-6 rounded-t bg-crimson transition-colors group-hover:bg-crimson-deep"
                      style={{ height: `${(bar.value / top) * 100}%` }}
                    >
                      {bar.value === highest && (
                        <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 font-semibold whitespace-nowrap text-ink">
                          {format(bar.value)}
                        </span>
                      )}
                    </span>
                  )}
                  <span
                    className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-md bg-ink px-3 py-1.5 whitespace-nowrap text-white shadow-lg group-hover:block group-focus:block ${
                      i < bars.length / 2 ? "left-0" : "right-0"
                    }`}
                  >
                    <strong>{format(bar.value)}</strong> {bar.name}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-start-2 mt-2 flex" aria-hidden="true">
            {bars.map((bar) => (
              <span key={bar.key} className="min-w-0 flex-1 text-center leading-tight">
                {bar.tick}
                <span className="block">{bar.subtick}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/** Sideways bars for comparing named things, longest first. */
export function BarList({
  title,
  icon,
  rows,
  empty,
}: {
  title: ReactNode;
  icon: IconName;
  rows: [string, number][];
  empty: string;
}) {
  const highest = Math.max(1, ...rows.map(([, value]) => value));
  return (
    <section className="panel min-w-0">
      <h2 className="mb-5 text-xl sm:text-2xl">
        <IconLabel icon={icon}>{title}</IconLabel>
      </h2>
      {rows.length ? (
        <ul className="space-y-4">
          {rows.map(([name, value]) => (
            <li key={name}>
              <div className="flex justify-between gap-4">
                <span className="min-w-0 break-words">{name}</span>
                <strong>{value}</strong>
              </div>
              <div className="mt-1.5 h-3" aria-hidden="true">
                <div className="h-full rounded-r bg-crimson" style={{ width: `${(value / highest) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-slate">{empty}</p>
      )}
    </section>
  );
}
