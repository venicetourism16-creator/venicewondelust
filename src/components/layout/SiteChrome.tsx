"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

type SiteChromeProps = {
  governorates: { name_ar: string; slug: string }[];
  children: React.ReactNode;
};

export function SiteChrome({ governorates, children }: SiteChromeProps) {
  const pathname = usePathname();
  const isAdminArea = pathname.startsWith("/admin");

  if (isAdminArea) {
    return <main className="min-h-screen flex-1">{children}</main>;
  }

  return (
    <>
      <Navbar governorates={governorates} />
      <main className="flex-1">{children}</main>
      <Footer governorates={governorates} />
    </>
  );
}
