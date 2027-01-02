export const SITE_NAME = "Lamon & Son, Inc.";
// The real domain once it is set. Until then, the address Vercel gives the project, or this computer.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")
).replace(/\/$/, "");

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export type ServiceId = "tax-consultation" | "tax-preparation" | "business-formation";

export const SERVICES: {
  id: ServiceId;
  name: string;
  /** Fits on one line on a phone. */
  shortName: string;
  short: string;
  online: string;
  bring: string[];
}[] = [
  {
    id: "tax-consultation",
    name: "Tax and financial consultation",
    shortName: "Tax consultation",
    short: "Sit down with someone who will explain where you stand and what to do next.",
    online: "Phone call or text",
    bring: [
      "Your most recent tax return",
      "Any IRS or state letters",
      "Recent pay stubs or income records",
      "Your questions, written down",
    ],
  },
  {
    id: "tax-preparation",
    name: "Tax preparation",
    shortName: "Tax preparation",
    short: "Your return prepared, checked with you and filed, including back taxes.",
    online: "Figures sent to you, then a phone call or text",
    bring: [
      "Updated driver's license",
      "W-2s from every job",
      "All 1099, 1098, 1095-A and SSA-1099 forms you received",
      "Names, birth dates and Social Security cards for dependents",
      "Routing and account number for your refund",
    ],
  },
  {
    id: "business-formation",
    name: "Business formation and strategy",
    shortName: "Business formation",
    short: "Choose a structure, set up your LLC and EIN, and plan your first moves.",
    online: "Zoom call",
    bring: [
      "Two or three business name ideas",
      "Your driver's license",
      "A business mailing address",
      "Last year's 1099s, if you are already working for yourself",
    ],
  },
];

export const SERVICE_IDS = SERVICES.map((s) => s.id);
export const serviceName = (id: string) =>
  SERVICES.find((s) => s.id === id)?.name ?? id;

export const PAYMENT_METHODS = [
  { id: "zelle", name: "Zelle (preferred)" },
  { id: "venmo", name: "Venmo" },
  { id: "cashapp", name: "Cash App" },
  { id: "paypal", name: "PayPal" },
  { id: "navy-federal", name: "Navy Federal member transfer" },
  { id: "cash", name: "Cash" },
  { id: "check", name: "Check or money order" },
  { id: "invoice", name: "Emailed invoice" },
] as const;

export const methodName = (id: string) =>
  PAYMENT_METHODS.find((m) => m.id === id)?.name ?? id;

export const PHOTOS = {
  "services-hero": { src: "/images/hero-services-folder.jpg", alt: "A smiling adviser in a cream blazer holding a green folder" },
  "tax-season-hero": { src: "/images/hero-tax-season-man.jpg", alt: "A man in glasses going over his paperwork at a bright desk with a calculator and laptop" },
  "forms-hero": { src: "/images/hero-forms-handover.jpg", alt: "A man at a desk reaching out to take a document" },
  seniors: { src: "/images/letter-desk.jpg", alt: "Envelopes, a fountain pen, ink and an open notebook on a desk" },
  driver: { src: "/images/driver.jpg", alt: "A smiling driver behind the wheel of his car" },
  caterers: { src: "/images/caterers.jpg", alt: "Caterers in striped aprons serving a guest at a buffet" },
  "cafe-owners": { src: "/images/cafe-owners.jpg", alt: "Two business owners at the counter of their cafe" },
  "llc-hero": { src: "/images/hero-llc-laptop.jpg", alt: "A smiling woman in white glasses working on her laptop at home" },
  "llc-basics": { src: "/images/llc-shopfront-close.jpg", alt: "The blue front of a small shop with its door open" },
  "ein-basics": { src: "/images/ein-clipboard.jpg", alt: "IRS forms and a pen on a clipboard on a black desk" },
  "llc-steps": { src: "/images/llc-steps.jpg", alt: "A shopkeeper arranging crates of fruit outside his store" },
  entrepreneur: { src: "/images/service-business.jpg", alt: "A smiling shop owner in an apron standing at his door" },
  "home-hero": { src: "/images/home-hero-still.jpg", alt: "A man in a suit working through paperwork with a calculator and laptop" },
  forms: { src: "/images/forms-desk.jpg", alt: "Forms 1040, W-9 and W-4 on a wooden desk with a calculator and a magnifying glass" },
  paperwork: { src: "/images/upload-folders.jpg", alt: "A woman in an office carrying a stack of document folders" },
  "contact-hero": { src: "/images/hero-contact.jpg", alt: "A woman at an office desk talking on the phone" },
  "contact-help": { src: "/images/contact-help.jpg", alt: "A smiling woman with a headset helping a caller" },
  handshake: { src: "/images/hero-book.jpg", alt: "A smiling woman at a bright desk writing down a note beside her laptop" },
  "tax-documents": { src: "/images/tax-documents.jpg", alt: "A client handing tax paperwork to a preparer" },
  "consultation": { src: "/images/consultation.jpg", alt: "An adviser going over figures with two clients" },
  "atlanta-street": { src: "/images/atlanta-street.jpg", alt: "A street leading into downtown Atlanta" },
  "tax-return": { src: "/images/service-tax-preparation.jpg", alt: "A tax preparer in a black suit working through forms with a calculator and laptop" },
  "client-meeting": { src: "/images/service-consultation.jpg", alt: "An adviser in a blue suit shaking hands with his clients across a table" },
  "tax-changes": { src: "/images/tax-changes.jpg", alt: "A tax adviser in a blue suit reading through a document" },
  "tax-deadline": { src: "/images/tax-steps.jpg", alt: "A man at his desk at home going through his paperwork" },
  "tax-checklist": { src: "/images/tax-checklist.jpg", alt: "A man in a shirt and tie filling in forms beside his laptop" },
  "online-payment": { src: "/images/online-payment.jpg", alt: "A woman paying online with her card and laptop" },
  // "How it works" on the home page, one per step. Not used anywhere else.
  "step-book": { src: "/images/home-hero-office.jpg", alt: "A smiling man in a shirt and tie writing at his desk in a bright office" },
  "step-documents": { src: "/images/paperwork.jpg", alt: "Hands passing tax forms across a desk beside a calculator" },
  "step-review": { src: "/images/couple.jpg", alt: "A couple going over their figures with an adviser" },
  "step-file": { src: "/images/handshake.jpg", alt: "A smiling man in a suit shaking hands outside an office building" },
  "work-driver": { src: "/images/work-driver.jpg", alt: "A truck driver in a safety vest at the wheel" },
  "work-barber": { src: "/images/work-barber.jpg", alt: "A barber cutting a client's hair in his shop" },
  "work-construction": { src: "/images/work-construction.jpg", alt: "A construction worker in a safety vest holding a hard hat" },
  "work-baker": { src: "/images/work-baker.jpg", alt: "A baker packing cupcakes into boxes" },
  "work-photographer": { src: "/images/work-photographer.jpg", alt: "A photographer checking a camera" },
  "work-designer": { src: "/images/work-designer.jpg", alt: "A web designer working on a laptop at a desk" },
  "work-rideshare": { src: "/images/work-rideshare.jpg", alt: "A smiling driver at the wheel" },
  "work-security": { src: "/images/work-security.jpg", alt: "Two security workers guarding a glass entrance at night" },
  "work-hairstylist": { src: "/images/work-hairstylist.jpg", alt: "A hairstylist working on a client's hair" },
  "work-medical-coder": { src: "/images/work-medical-coder.jpg", alt: "A medical worker typing on a laptop" },
  "work-caterer": { src: "/images/work-caterer.jpg", alt: "A chef finishing a plate of food" },
  "work-delivery": { src: "/images/work-delivery.jpg", alt: "A delivery driver with a food bag knocking on a door" },
  "work-cleaner": { src: "/images/work-cleaner.jpg", alt: "A house cleaner washing a sink" },
  "work-trainer": { src: "/images/work-trainer.jpg", alt: "A fitness trainer helping a client up" },
  "work-makeup": { src: "/images/work-makeup.jpg", alt: "A makeup artist working on a client" },
  "work-freelancer": { src: "/images/work-freelancer.jpg", alt: "A freelancer working on a laptop outside a cafe" },
  "about-preparation": { src: "/images/about-preparation.jpg", alt: "A man in a suit typing on his laptop at a desk covered in paperwork" },
  "about-consultation": { src: "/images/about-consultation.jpg", alt: "An adviser in a suit going over papers with a client" },
  "about-business": { src: "/images/about-business.jpg", alt: "Two business owners smiling at the window of their restaurant" },
  "painting-father-son": {
    src: "/images/painting-father-son.jpg",
    alt: "Painting of a father pointing to paperwork as his young son looks on",
  },
  painting: {
    src: "/images/painting.jpg",
    alt: "Family painting of a father and son working at a desk, with three graduates in caps and gowns behind them",
  },
} as const;

export type PhotoId = keyof typeof PHOTOS;
export const PHOTO_IDS = Object.keys(PHOTOS) as PhotoId[];

export const NAV = [
  { href: "/services", label: "Services" },
  { href: "/tax-season", label: "Tax season" },
  { href: "/llc-ein", label: "LLC and EIN" },
  { href: "/necessary-forms", label: "What to bring" },
  { href: "/contact", label: "Contact" },
  { href: "/about", label: "About" },
];

export { telHref } from "./phone";
