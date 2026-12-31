import type { CSSProperties } from "react";
import { Icon, type IconName } from "@/components/ui/icon";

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

/** The four steps from booking to filing, as icons on a timeline: left to right on large screens, top to bottom on smaller ones. An arrow draws the line from icon to icon, and each one stays lit until the lap ends. */
export function Steps() {
  return (
    <ol className="steps mx-auto w-fit px-5 lg:grid lg:w-full lg:max-w-[100rem] lg:grid-cols-4 lg:px-10">
      {STEPS.map((step, i) => (
        <li
          key={step.title}
          style={{ "--i": i } as CSSProperties}
          className="step group relative flex items-center gap-6 not-last:pb-16 lg:flex-col lg:gap-7 lg:px-3 lg:text-center lg:not-last:pb-0"
        >
          <Icon name={step.icon} className="step-icon size-11 shrink-0 lg:size-20" />
          <h3 className="font-sans text-xl leading-snug transition-colors duration-300 group-hover:text-tan lg:text-2xl">{step.title}</h3>
          {i < STEPS.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute top-[3.375rem] bottom-2.5 left-[1.375rem] w-0.5 -translate-x-1/2 bg-white/25 lg:top-10 lg:right-[calc(-50%+4rem)] lg:bottom-auto lg:left-[calc(50%+4rem)] lg:h-0.5 lg:w-auto lg:translate-x-0 lg:-translate-y-1/2"
            >
              <span className="step-line absolute inset-0 origin-top bg-tan lg:origin-left" />
              <span className="step-arrow absolute inset-0">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="absolute top-0 left-1/2 size-6 -translate-1/2 rotate-90 text-tan lg:top-1/2 lg:left-0 lg:size-9 lg:rotate-0"
                >
                  <path d="M5 5l7 7-7 7" />
                </svg>
              </span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
