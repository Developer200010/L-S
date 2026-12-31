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

/** The four steps from booking to filing, as columns across the full width of the screen. Two by two on phones and tablets. */
export function Steps() {
  return (
    <ol className="reveal-group grid grid-cols-2 border-t border-white/25 lg:grid-cols-4">
      {STEPS.map((step, i) => (
        <li
          key={step.title}
          className="border-white/25 px-4 pt-7 pb-8 transition-colors duration-300 odd:border-r nth-[-n+2]:border-b hover:bg-crimson-deep sm:px-8 sm:py-10 lg:px-10 lg:pt-12 lg:pb-16 lg:not-last:border-r lg:border-b-0"
        >
          <div className="flex items-start justify-between">
            <span aria-hidden="true" className="font-display text-7xl leading-[0.85] text-tan sm:text-8xl lg:text-[clamp(6rem,9vw,9rem)]">
              {i + 1}
            </span>
            <Icon name={step.icon} className="size-7 sm:size-8 lg:size-9" />
          </div>
          <div className="mt-7 sm:mt-10 lg:mt-14">
            <h3 className="text-lg leading-snug sm:text-2xl">{step.title}</h3>
          </div>
        </li>
      ))}
    </ol>
  );
}
