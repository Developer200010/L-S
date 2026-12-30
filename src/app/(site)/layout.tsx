import { BottomNav } from "@/components/layout/bottom-nav";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ScrollReveal } from "@/components/site/scroll-reveal";
import { SourceTracker } from "@/components/ui/source-field";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getContent } from "@/server/services/content";

// Pages are cached and refreshed straight away when staff save changes.
export const revalidate = 300;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();
  const time = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
  const business = {
    "@context": "https://schema.org",
    "@type": "AccountingService",
    name: SITE_NAME,
    url: SITE_URL,
    image: `${SITE_URL}/images/painting.jpg`,
    telephone: content.phone,
    address: content.address,
    areaServed: "Atlanta, Georgia",
    openingHoursSpecification: content.hours.flatMap(({ open, close }, day) =>
      open === null || close === null
        ? []
        : [
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][day],
              opens: time(open),
              closes: time(close),
            },
          ],
    ),
  };

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4">
        Skip to content
      </a>
      <Header phone={content.phone} address={content.address} />
      <main id="main">{children}</main>
      {/* Room below the footer, so the bottom bar on phones does not cover it. */}
      <div className="bg-ink pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-0">
        <Footer content={content} />
      </div>
      <BottomNav />
      <SourceTracker />
      <ScrollReveal />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(business).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
