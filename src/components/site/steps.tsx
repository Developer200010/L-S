import type { IconName } from "@/components/ui/icon";
import { IconTile } from "@/components/ui/icon-tile";

const STEPS: { title: string; icon: IconName }[] = [
  {
    title: "Book a time",
    icon: "calendarCheck",
  },
  {
    title: "Send your documents",
    icon: "uploadFile",
  },
  {
    title: "Go over it together",
    icon: "messages",
  },
  {
    title: "File or launch",
    icon: "stamp",
  },
];

/** The four steps from booking to filing, each with a raised icon tile. */
export function Steps() {
  return (
    <ol className="reveal-group mt-12 grid gap-x-8 gap-y-12 text-center sm:grid-cols-2 lg:grid-cols-4">
      {STEPS.map((step, i) => (
        <li key={step.title} className="relative">
          {/* A line to the next step, on wide screens where the steps share one row. */}
          {i < STEPS.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute top-10 left-[calc(50%+3.75rem)] hidden w-[calc(100%-5.5rem)] border-t-2 border-dashed border-tan lg:block"
            />
          )}
          <span className="flex justify-center">
            <IconTile icon={step.icon} size="large" />
          </span>
          <h3 className="mt-7">{step.title}</h3>
        </li>
      ))}
    </ol>
  );
}
