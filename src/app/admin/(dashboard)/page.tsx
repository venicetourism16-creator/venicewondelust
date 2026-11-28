import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  BadgePercent,
  Building2,
  CalendarCheck,
  Clock3,
  Compass,
} from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { createServerSupabase } from "@/lib/supabase/server";
import { formatDate, formatEGP } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "نظرة عامة",
};

export default async function AdminHomePage() {
  const supabase = await createServerSupabase();

  if (!supabase) {
    redirect("/admin/login");
  }

  const [
    pendingBookings,
    confirmedBookings,
    hotelsCount,
    programsCount,
    offerHotels,
    offerPrograms,
    recentBookings,
  ] = await Promise.all([
    supabase
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending_verification"),
    supabase
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .eq("status", "deposit_confirmed"),
    supabase.from("hotels").select("*", { count: "exact", head: true }),
    supabase.from("programs").select("*", { count: "exact", head: true }),
    supabase.from("hotels").select("*", { count: "exact", head: true }).eq("is_offer", true),
    supabase.from("programs").select("*", { count: "exact", head: true }).eq("is_offer", true),
    supabase.from("bookings").select("*").order("created_at", { ascending: false }).limit(6),
  ]);

  const stats = [
    {
      label: "حجوزات قيد مراجعة العربون",
      value: pendingBookings.count ?? 0,
      icon: Clock3,
      href: "/admin/bookings",
      accent: "text-gold",
    },
    {
      label: "حجوزات مؤكدة",
      value: confirmedBookings.count ?? 0,
      icon: CalendarCheck,
      href: "/admin/bookings",
      accent: "text-emerald-600",
    },
    {
      label: "الفنادق المسجلة",
      value: hotelsCount.count ?? 0,
      icon: Building2,
      href: "/admin/hotels",
      accent: "text-obsidian",
    },
    {
      label: "البرامج السياحية",
      value: programsCount.count ?? 0,
      icon: Compass,
      href: "/admin/programs",
      accent: "text-obsidian",
    },
  ];

  const activeOffers = (offerHotels.count ?? 0) + (offerPrograms.count ?? 0);
  const bookings = recentBookings.data ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">لوحة التحكم</p>
          <h1 className="mt-2 text-2xl font-bold text-obsidian">ملخص المنصة</h1>
          <p className="mt-2 text-sm text-obsidian/50">
            متابعة الحجوزات الواردة وحالة العروض المنشورة.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/admin/programs" className="btn-dark">
            إضافة برنامج
          </Link>
          <Link href="/admin/hotels" className="btn-outline">
            إضافة فندق
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group rounded-xl border border-obsidian/10 bg-white p-5 shadow-card transition hover:border-gold/50"
          >
            <div className="flex items-start justify-between">
              <stat.icon size={20} className={stat.accent} />
              <ArrowLeft
                size={15}
                className="text-obsidian/20 transition group-hover:-translate-x-0.5 group-hover:text-gold"
              />
            </div>
            <p className="price-figure mt-4 text-3xl font-bold text-obsidian">{stat.value}</p>
            <p className="mt-1 text-xs leading-6 text-obsidian/50">{stat.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-xl border border-obsidian/10 bg-white shadow-card">
          <div className="flex items-center justify-between border-b border-obsidian/10 px-5 py-4">
            <h2 className="text-sm font-semibold text-obsidian">أحدث الحجوزات</h2>
            <Link href="/admin/bookings" className="text-xs font-semibold text-crimson hover:text-crimson-dark">
              عرض الكل
            </Link>
          </div>

          {bookings.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-obsidian/45">
              لا توجد حجوزات واردة حتى الآن.
            </p>
          ) : (
            <div className="divide-y divide-obsidian/5">
              {bookings.map((booking) => (
                <div key={booking.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div>
                    <p className="price-figure text-sm font-semibold text-obsidian">
                      {booking.booking_code}
                    </p>
                    <p className="mt-0.5 text-xs text-obsidian/50">
                      {booking.customer_name} · {formatDate(booking.travel_date)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="price-figure text-xs font-semibold text-obsidian/70">
                      {formatEGP(booking.deposit_amount)}
                    </span>
                    <StatusBadge status={booking.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-gold/30 bg-charcoal p-6 text-white">
            <BadgePercent size={20} className="text-gold" />
            <p className="price-figure mt-4 text-3xl font-bold">{activeOffers}</p>
            <p className="mt-1 text-xs text-white/55">عرض مفعل حالياً في صفحة العروض</p>
            <Link href="/offers" className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-gold">
              معاينة صفحة العروض
              <ArrowLeft size={13} />
            </Link>
          </div>

          <div className="rounded-xl border border-obsidian/10 bg-white p-6 shadow-card">
            <h2 className="text-sm font-semibold text-obsidian">بيانات الدفع الحالية</h2>
            <p className="mt-2 text-xs leading-6 text-obsidian/50">
              تُعرض بيانات InstaPay و Vodafone Cash للعملاء مباشرة من الإعدادات المحفوظة.
            </p>
            <Link href="/admin/settings" className="btn-outline mt-5 w-full">
              تعديل بيانات الدفع
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
