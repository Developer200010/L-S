import type { ReactNode } from "react";
import type { ServiceId } from "@/lib/site";

// Icon outlines from Lucide (lucide.dev, ISC licence), each on a 24 by 24 grid.
const ICONS = {
  ban: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM4.930 4.930l14.140 14.140",
  bank: "M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l8 5H4z",
  bars: "M3 3v16a2 2 0 0 0 2 2h16M8 17v-4M13 17V8M18 17v-7",
  book: "M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
  briefcase: "M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z",
  building: "M6 2h12a2 2 0 0 1 2 2v18H4V4a2 2 0 0 1 2-2zM9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01",
  calculator: "M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM8 6h8M16 14v4M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M8 18h.01M12 18h.01",
  calendar: "M8 2v4M16 2v4M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3 10h18",
  calendarCheck: "M8 2v4M16 2v4M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3 10h18M9 16l2 2 4-4",
  card: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM2 10h20",
  cash: "M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM6 12h.01M18 12h.01",
  chart: "M3 3v16a2 2 0 0 0 2 2h16M19 9l-5 5-4-4-3 3",
  check: "M20 6L9 17l-5-5",
  checkCircle: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM9 12l2 2 4-4",
  checklist: "M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 14l2 2 4-4",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM12 7v5l3 2",
  close: "M6 6l12 12M18 6L6 18",
  directions: "M3 11l19-9-9 19-2-8z",
  eye: "M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7-10-7-10-7zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  file: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7zM14 2v4a2 2 0 0 0 2 2h4M8 13h8M8 17h8",
  hash: "M4 9h16M4 15h16M10 3L8 21M16 3l-2 18",
  heart: "M20.840 4.610a5.500 5.500 0 0 0-7.780 0L12 5.670l-1.060-1.060a5.500 5.500 0 0 0-7.780 7.780L12 21.230l8.840-8.840a5.500 5.500 0 0 0 0-7.780z",
  history: "M3 12a9 9 0 1 0 9-9 9.750 9.750 0 0 0-6.740 2.740L3 8M3 3v5h5M12 7v5l4 2",
  home: "M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10",
  idCard: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM16 10h2M16 14h2M6.170 15a3 3 0 0 1 5.660 0M7 11a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
  image: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10.500 8.500a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM21 15l-5-5L5 21",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM12 16v-4M12 8h.01",
  layout: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM3 9h18M9 21V9",
  link: "M10 13a5 5 0 0 0 7.540.540l3-3a5 5 0 0 0-7.070-7.070l-1.720 1.710M14 11a5 5 0 0 0-7.540-.540l-3 3a5 5 0 0 0 7.070 7.070l1.710-1.710",
  list: "M3 6h.01M3 12h.01M3 18h.01M8 6h13M8 12h13M8 18h13",
  lock: "M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 10 0v4",
  mail: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 7l-10 6L2 7",
  menu: "M4 7h16M4 12h16M4 17h16",
  message: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM7 8h10M7 12h7",
  messages: "M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2zM18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1",
  mobile: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM12 18h.01",
  overview: "M4 3h5a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM15 3h5a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM15 12h5a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zM4 16h5a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z",
  pencil: "M12 20h9M16.500 3.500a2.120 2.120 0 0 1 3 3L7 19l-4 1 1-4z",
  people: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.870M16 3.130a4 4 0 0 1 0 7.750",
  pause: "M6 4h4v16H6zM14 4h4v16h-4z",
  phone: "M13.800 16.600a1 1 0 0 0 1.200-.3l.4-.5a2 2 0 0 1 1.600-.8h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.600l-.5.4a1 1 0 0 0-.3 1.200 14 14 0 0 0 6.400 6.400z",
  play: "M6 3l14 9-14 9z",
  pin: "M20 10c0 5-5.500 10.200-7.400 11.800a1 1 0 0 1-1.200 0C9.500 20.200 4 15 4 10a8 8 0 0 1 16 0zM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  plus: "M5 12h14M12 5v14",
  question: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM9.090 9a3 3 0 0 1 5.830 1c0 2-3 3-3 3M12 17h.01",
  quote: "M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2zM5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z",
  receipt: "M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1zM8 8h8M8 12h8M8 16h5",
  save: "M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2zM17 21v-8H7v8M7 3v5h8",
  search: "M21 21l-4.340-4.340M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0z",
  send: "M22 2L11 13M22 2l-7 20-4-9-9-4z",
  shield: "M20 13c0 5-3.500 7.500-7.660 8.950a1 1 0 0 1-.670-.01C7.500 20.500 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.500-1.200 6.240-2.720a1.170 1.170 0 0 1 1.520 0C14.510 3.810 17 5 19 5a1 1 0 0 1 1 1zM9 12l2 2 4-4",
  signIn: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3",
  signOut: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  stamp: "M3.850 8.620a4 4 0 0 1 4.780-4.770 4 4 0 0 1 6.740 0 4 4 0 0 1 4.780 4.780 4 4 0 0 1 0 6.740 4 4 0 0 1-4.770 4.780 4 4 0 0 1-6.750 0 4 4 0 0 1-4.780-4.770 4 4 0 0 1 0-6.760zM9 12l2 2 4-4",
  store: "M2 7l4.410-4.410A2 2 0 0 1 7.830 2h8.340a2 2 0 0 1 1.420.590L22 7M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4M2 7h20M22 7v3a2 2 0 0 1-2 2 2.700 2.700 0 0 1-1.590-.630.700.700 0 0 0-.820 0A2.700 2.700 0 0 1 16 12a2.700 2.700 0 0 1-1.590-.630.700.700 0 0 0-.820 0A2.700 2.700 0 0 1 12 12a2.700 2.700 0 0 1-1.590-.630.700.700 0 0 0-.820 0A2.700 2.700 0 0 1 8 12a2.700 2.700 0 0 1-1.590-.630.700.700 0 0 0-.820 0A2.700 2.700 0 0 1 4 12a2 2 0 0 1-2-2V7",
  tag: "M12.590 2.590A2 2 0 0 0 11.170 2H4a2 2 0 0 0-2 2v7.170a2 2 0 0 0 .590 1.420l8.700 8.700a2.430 2.430 0 0 0 3.420 0l6.580-6.580a2.430 2.430 0 0 0 0-3.420zM7.500 7.500h.01",
  trash: "M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6",
  unlock: "M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 9.900-1",
  upload: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",
  uploadFile: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7zM14 2v4a2 2 0 0 0 2 2h4M12 12v6M15 15l-3-3-3 3",
  user: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z",
  video: "M16 13l5.200 3.500a.5.5 0 0 0 .8-.4V7.900a.5.5 0 0 0-.8-.4L16 10.500M4 6h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z",
};

export type IconName = keyof typeof ICONS;

/** A line icon in the colour of the text around it. Decoration only, so screen readers skip it. */
export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

/** A heading's text beside a round icon. Goes inside the h1, h2, h3 or legend. */
export function IconLabel({ icon, onSand, children }: { icon: IconName; onSand?: boolean; children: ReactNode }) {
  return (
    <span className="flex items-center gap-3">
      <span className={`grid size-11 shrink-0 place-items-center rounded-full text-crimson ${onSand ? "bg-white" : "bg-sand"}`}>
        <Icon name={icon} />
      </span>
      <span className="min-w-0 break-words">{children}</span>
    </span>
  );
}

/** A list with a tick, or another icon, in place of each bullet. */
export function IconList({ items, icon = "check", className = "" }: { items: string[]; icon?: IconName; className?: string }) {
  return (
    <ul className={`space-y-2 ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Icon name={icon} className="mt-1.5 size-[1.125rem] text-crimson" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export const SERVICE_ICONS: Record<ServiceId, IconName> = {
  "tax-preparation": "calculator",
  "tax-consultation": "chart",
  "business-formation": "briefcase",
};

/** The icon for each page in the header and footer menus. */
export const LINK_ICONS: Record<string, IconName> = {
  "/services": "briefcase",
  "/tax-season": "calendar",
  "/llc-ein": "building",
  "/necessary-forms": "checklist",
  "/about": "people",
  "/contact": "mail",
  "/upload-documents": "upload",
  "/pay": "card",
  "/cover-letter": "file",
};

/** The icon for a table heading or a line of details, by its text. */
export const TERM_ICONS: Record<string, IconName> = {
  Name: "user",
  Email: "mail",
  Phone: "phone",
  Date: "calendar",
  "Date and time": "calendar",
  When: "calendar",
  Time: "clock",
  Length: "clock",
  Service: "briefcase",
  Where: "pin",
  Reference: "hash",
  Amount: "cash",
  Method: "card",
  Files: "file",
  Message: "message",
  Status: "checkCircle",
  Details: "eye",
  Actions: "pencil",
  "Paid on": "calendarCheck",
  "Came from": "link",
  "First contact": "calendar",
  "Booked on": "calendarCheck",
  "Client's notes": "pencil",
};
