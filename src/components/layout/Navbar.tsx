"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, PhoneCall, X } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

type NavGovernorate = {
  name_ar: string;
  slug: string;
};

type NavbarProps = {
  governorates: NavGovernorate[];
};

const primaryLinks = [
  { href: "/", label: "الرئيسية" },
  { href: "/offers", label: "العروض" },
  { href: "/track", label: "تتبع الحجز" },
];

export function Navbar({ governorates }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [destinationsOpen, setDestinationsOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname.startsWith(href);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-obsidian/95 backdrop-blur">
      <div className="page-shell flex h-16 items-center justify-between gap-4 lg:h-20 lg:gap-6">
        <Logo size={40} />

        <nav className="hidden items-center gap-8 lg:flex">
          {primaryLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative py-2 text-sm font-medium transition ${
                isActive(link.href) ? "text-white" : "text-white/65 hover:text-white"
              }`}
            >
              {link.label}
              {isActive(link.href) ? (
                <span className="absolute -bottom-0.5 right-0 h-px w-full bg-gold" />
              ) : null}
            </Link>
          ))}

          <div
            className="relative"
            onMouseEnter={() => setDestinationsOpen(true)}
            onMouseLeave={() => setDestinationsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setDestinationsOpen((current) => !current)}
              className="flex items-center gap-1.5 py-2 text-sm font-medium text-white/65 transition hover:text-white"
              aria-expanded={destinationsOpen}
            >
              المحافظات
              <ChevronDown size={15} className={destinationsOpen ? "rotate-180 transition" : "transition"} />
            </button>

            {destinationsOpen ? (
              <div className="absolute right-0 top-full w-64 overflow-hidden rounded-xl border border-white/10 bg-charcoal p-2 shadow-panel">
                {governorates.length === 0 ? (
                  <p className="px-3 py-2 text-xs text-white/50">لا توجد محافظات منشورة بعد.</p>
                ) : (
                  governorates.map((governorate) => (
                    <Link
                      key={governorate.slug}
                      href={`/governorates/${governorate.slug}`}
                      onClick={() => setDestinationsOpen(false)}
                      className="block rounded-lg px-3 py-2.5 text-sm text-white/75 transition hover:bg-white/5 hover:text-white"
                    >
                      {governorate.name_ar}
                    </Link>
                  ))
                )}
              </div>
            ) : null}
          </div>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/track"
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-semibold text-white/80 transition hover:border-gold hover:text-gold"
          >
            <PhoneCall size={14} />
            استعلام عن حجز
          </Link>
          <Link href="/offers" className="btn-primary">
            احجز الآن
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((current) => !current)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-white lg:hidden"
          aria-label="القائمة"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-white/10 bg-obsidian lg:hidden">
          <div className="page-shell flex flex-col gap-1 py-4">
            {primaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-3 text-sm text-white/80 transition hover:bg-white/5"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-white/10 pt-3">
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">
                المحافظات
              </p>
              <div className="grid grid-cols-2 gap-1">
                {governorates.map((governorate) => (
                  <Link
                    key={governorate.slug}
                    href={`/governorates/${governorate.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm text-white/70 transition hover:bg-white/5"
                  >
                    {governorate.name_ar}
                  </Link>
                ))}
              </div>
            </div>
            <Link href="/offers" onClick={() => setMobileOpen(false)} className="btn-primary mt-3">
              احجز الآن
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
