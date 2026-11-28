import type { Metadata } from "next";
import "./globals.css";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { getGovernorates } from "@/lib/data";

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
    <html lang="ar" dir="rtl">
      <body className="flex min-h-screen flex-col font-sans">
        <SiteChrome governorates={governorates.map(({ name_ar, slug }) => ({ name_ar, slug }))}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
