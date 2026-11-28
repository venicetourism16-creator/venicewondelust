import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { getGovernorates } from "@/lib/data";

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "venicewondelust | رحلات وفنادق مصر",
    template: "%s | venicewondelust",
  },
  description:
    "احجز الفنادق والبرامج السياحية في القاهرة والإسكندرية والأقصر وأسوان والغردقة وجنوب سيناء، مع تأكيد الحجز بدفع العربون عبر InstaPay أو Vodafone Cash.",
  applicationName: "venicewondelust",
  keywords: ["سياحة مصر", "حجز فنادق", "برامج سياحية", "الغردقة", "شرم الشيخ", "الأقصر", "أسوان"],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const governorates = await getGovernorates();

  return (
    <html lang="ar" dir="rtl" className={ibmPlexSansArabic.variable}>
      <body className="flex min-h-screen flex-col bg-ivory font-sans">
        <SiteChrome governorates={governorates.map(({ name_ar, slug }) => ({ name_ar, slug }))}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
