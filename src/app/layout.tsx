import type { Metadata } from "next";
import { Besley, Figtree } from "next/font/google";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const besley = Besley({ variable: "--font-besley", subsets: ["latin"] });
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Keeps a preview out of Google until the real domain is set in NEXT_PUBLIC_SITE_URL.
  ...(process.env.NEXT_PUBLIC_SITE_URL ? {} : { robots: { index: false, follow: false } }),
  title: {
    default: `Tax preparation and LLC formation in Atlanta | ${SITE_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Tax preparation, financial consultations, LLC and EIN setup in Atlanta, Georgia. Book in person or online with Lamon & Son, Inc.",
  openGraph: { siteName: SITE_NAME, type: "website", images: ["/images/painting.jpg"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${besley.variable} ${figtree.variable}`}>
      {/* Browser extensions such as Grammarly add attributes to the body before React loads. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
