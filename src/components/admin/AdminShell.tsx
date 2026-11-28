"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgePercent,
  Building2,
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { createClient } from "@/lib/supabase/client";

const navigation = [
  { href: "/admin", label: "نظرة عامة", icon: LayoutDashboard },
  { href: "/admin/programs", label: "البرامج والعروض", icon: BadgePercent },
  { href: "/admin/hotels", label: "الفنادق", icon: Building2 },
  { href: "/admin/bookings", label: "الحجوزات", icon: CalendarCheck },
  { href: "/admin/settings", label: "بيانات الدفع", icon: Settings },
];

type AdminShellProps = {
  userEmail: string;
  children: React.ReactNode;
};

export function AdminShell({ userEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    const supabase = createClient();
    setSigningOut(true);

    if (supabase) {
      await supabase.auth.signOut();
    }

    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-ivory lg:flex">
      <aside
        className={`fixed inset-y-0 right-0 z-50 w-72 transform border-l border-white/10 bg-obsidian transition-transform lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
          <Logo size={40} />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-white/60 lg:hidden"
            aria-label="إغلاق القائمة"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex flex-col gap-1 p-4">
          {navigation.map((item) => {
            const active =
              item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3.5 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-white/10 text-white"
                    : "text-white/55 hover:bg-white/5 hover:text-white"
                }`}
              >
                <item.icon size={17} className={active ? "text-gold" : ""} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute inset-x-0 bottom-0 border-t border-white/10 p-4">
          <p className="truncate px-2 text-[11px] text-white/40">{userEmail}</p>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="mt-3 flex w-full items-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-xs font-semibold text-white/70 transition hover:border-crimson/50 hover:text-white"
          >
            <LogOut size={14} />
            {signingOut ? "جارٍ الخروج…" : "تسجيل الخروج"}
          </button>
        </div>
      </aside>

      {open ? (
        <button
          type="button"
          aria-label="إغلاق"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-obsidian/60 lg:hidden"
        />
      ) : null}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-obsidian/10 bg-ivory/90 px-5 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-obsidian/15"
            aria-label="القائمة"
          >
            <Menu size={18} />
          </button>
          <span className="text-sm font-semibold text-obsidian">لوحة التحكم</span>
          <span className="w-10" />
        </header>

        <div className="p-5 sm:p-8">{children}</div>
      </div>
    </div>
  );
}
