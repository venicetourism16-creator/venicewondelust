"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Phone,
  Search,
  XCircle,
} from "lucide-react";
import { AdminModal } from "@/components/admin/AdminModal";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { createClient } from "@/lib/supabase/client";
import { formatDate, formatEGP } from "@/lib/format";
import type { Booking } from "@/lib/data";

type StatusFilter =
  | "all"
  | "pending_verification"
  | "deposit_confirmed"
  | "rejected"
  | "completed"
  | "cancelled";

const filters: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "pending_verification", label: "قيد المراجعة" },
  { key: "deposit_confirmed", label: "مؤكد" },
  { key: "rejected", label: "مرفوض" },
  { key: "completed", label: "مكتمل" },
  { key: "cancelled", label: "ملغي" },
];

export function BookingsManager() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [hotelNames, setHotelNames] = useState<Map<string, string>>(new Map());
  const [programNames, setProgramNames] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Booking | null>(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();

    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const [bookingsResult, hotelsResult, programsResult] = await Promise.all([
      supabase.from("bookings").select("*").order("created_at", { ascending: false }),
      supabase.from("hotels").select("id, name_ar"),
      supabase.from("programs").select("id, title_ar"),
    ]);

    setBookings(bookingsResult.data ?? []);
    setHotelNames(new Map((hotelsResult.data ?? []).map((item) => [item.id, item.name_ar])));
    setProgramNames(
      new Map((programsResult.data ?? []).map((item) => [item.id, item.title_ar]))
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!notice) {
      return;
    }

    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function itemName(booking: Booking): string {
    if (booking.item_type === "hotel" && booking.hotel_id) {
      return hotelNames.get(booking.hotel_id) ?? "فندق محذوف";
    }

    if (booking.item_type === "program" && booking.program_id) {
      return programNames.get(booking.program_id) ?? "برنامج محذوف";
    }

    return "—";
  }

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: bookings.length };

    bookings.forEach((booking) => {
      result[booking.status] = (result[booking.status] ?? 0) + 1;
    });

    return result;
  }, [bookings]);

  const visibleBookings = useMemo(() => {
    const term = query.trim().toLowerCase();

    return bookings.filter((booking) => {
      if (filter !== "all" && booking.status !== filter) {
        return false;
      }

      if (term.length === 0) {
        return true;
      }

      return (
        booking.booking_code.toLowerCase().includes(term) ||
        booking.customer_name.toLowerCase().includes(term) ||
        booking.customer_phone.includes(term) ||
        booking.transaction_ref.toLowerCase().includes(term)
      );
    });
  }, [bookings, filter, query]);

  function openBooking(booking: Booking) {
    setSelected(booking);
    setNotes(booking.admin_notes ?? "");
  }

  async function updateStatus(status: string) {
    if (!selected) {
      return;
    }

    const supabase = createClient();

    if (!supabase) {
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from("bookings")
      .update({ status, admin_notes: notes.trim().length > 0 ? notes.trim() : null })
      .eq("id", selected.id);

    setSaving(false);

    if (error) {
      setNotice("تعذر تحديث حالة الحجز.");
      return;
    }

    const updated = {
      ...selected,
      status,
      admin_notes: notes.trim().length > 0 ? notes.trim() : null,
    };

    setSelected(updated);
    setBookings((current) =>
      current.map((booking) => (booking.id === selected.id ? updated : booking))
    );
    setNotice("تم تحديث حالة الحجز.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">المتابعة</p>
          <h1 className="mt-2 text-2xl font-bold text-obsidian">الحجوزات وإيصالات العربون</h1>
          <p className="mt-2 text-sm text-obsidian/50">
            راجع إيصالات InstaPay و Vodafone Cash، وأكد استلام العربون أو ارفضه.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-lg border border-gold/40 bg-gold/10 px-4 py-2.5 text-xs font-semibold text-gold-deep">
          <CalendarCheck size={15} />
          {counts.pending_verification ?? 0} بانتظار المراجعة
        </div>
      </div>

      {notice ? (
        <div className="rounded-lg border border-gold/40 bg-gold/10 px-4 py-3 text-xs font-medium text-gold-deep">
          {notice}
        </div>
      ) : null}

      <div className="rounded-xl border border-obsidian/10 bg-white shadow-card">
        <div className="flex flex-col gap-3 border-b border-obsidian/10 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {filters.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  filter === item.key
                    ? "bg-obsidian text-white"
                    : "text-obsidian/55 hover:bg-obsidian/5"
                }`}
              >
                {item.label}
                <span className="price-figure rounded bg-current/10 px-1 text-[10px]">
                  {counts[item.key] ?? 0}
                </span>
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search size={15} className="pointer-events-none absolute right-3 top-3 text-obsidian/35" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="كود الحجز أو الاسم أو الهاتف"
              className="field-input pr-9"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-obsidian/50">
            <Loader2 size={17} className="animate-spin" />
            جارٍ التحميل…
          </div>
        ) : visibleBookings.length === 0 ? (
          <div className="py-16 text-center">
            <CalendarCheck size={26} className="mx-auto text-obsidian/20" />
            <p className="mt-3 text-sm text-obsidian/55">لا توجد حجوزات مطابقة.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-right">
              <thead>
                <tr className="border-b border-obsidian/10 bg-ivory text-[11px] uppercase tracking-wider text-obsidian/45">
                  <th className="px-4 py-3 font-semibold">كود الحجز</th>
                  <th className="px-4 py-3 font-semibold">العميل</th>
                  <th className="px-4 py-3 font-semibold">الخدمة</th>
                  <th className="px-4 py-3 font-semibold">تاريخ السفر</th>
                  <th className="px-4 py-3 font-semibold">العربون</th>
                  <th className="px-4 py-3 font-semibold">الحالة</th>
                  <th className="px-4 py-3 font-semibold">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian/5">
                {visibleBookings.map((booking) => (
                  <tr key={booking.id} className="text-sm hover:bg-ivory/60">
                    <td className="px-4 py-3">
                      <span className="price-figure font-semibold text-obsidian">
                        {booking.booking_code}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-obsidian">{booking.customer_name}</p>
                      <p className="price-figure mt-0.5 text-xs text-obsidian/45" dir="ltr">
                        {booking.customer_phone}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-obsidian/70">{itemName(booking)}</p>
                      <p className="mt-0.5 text-[11px] text-obsidian/40">
                        {booking.item_type === "hotel" ? "فندق" : "برنامج"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-obsidian/60">
                      {formatDate(booking.travel_date)}
                    </td>
                    <td className="price-figure px-4 py-3 text-xs font-semibold text-obsidian">
                      {formatEGP(booking.deposit_amount)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => openBooking(booking)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-obsidian/15 px-2.5 py-1.5 text-[11px] font-semibold text-obsidian/65 transition hover:border-gold hover:text-gold-deep"
                      >
                        مراجعة
                        <ExternalLink size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? `حجز ${selected.booking_code}` : "تفاصيل الحجز"}
        description="طابق بيانات التحويل مع كشف الحساب قبل تأكيد العربون."
        wide
      >
        {selected ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-obsidian/10 bg-ivory p-4">
                <div>
                  <p className="text-[11px] text-obsidian/45">الحالة الحالية</p>
                  <div className="mt-1.5">
                    <StatusBadge status={selected.status} />
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-[11px] text-obsidian/45">تاريخ الطلب</p>
                  <p className="mt-1 text-xs font-semibold text-obsidian">
                    {formatDate(selected.created_at)}
                  </p>
                </div>
              </div>

              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] text-obsidian/45">اسم العميل</dt>
                  <dd className="mt-1 text-sm font-semibold text-obsidian">
                    {selected.customer_name}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-obsidian/45">الخدمة</dt>
                  <dd className="mt-1 text-sm font-semibold text-obsidian">{itemName(selected)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-obsidian/45">الهاتف</dt>
                  <dd className="price-figure mt-1 text-sm font-semibold text-obsidian" dir="ltr">
                    {selected.customer_phone}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-obsidian/45">واتساب</dt>
                  <dd className="price-figure mt-1 text-sm font-semibold text-obsidian" dir="ltr">
                    {selected.customer_whatsapp}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-obsidian/45">تاريخ السفر</dt>
                  <dd className="mt-1 text-sm font-semibold text-obsidian">
                    {formatDate(selected.travel_date)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-obsidian/45">الأفراد / الليالي</dt>
                  <dd className="price-figure mt-1 text-sm font-semibold text-obsidian">
                    {selected.guests_count} / {selected.nights_count}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-obsidian/45">طريقة الدفع</dt>
                  <dd className="mt-1 text-sm font-semibold text-obsidian">
                    {selected.payment_method === "instapay" ? "InstaPay" : "Vodafone Cash"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-obsidian/45">رقم العملية</dt>
                  <dd className="price-figure mt-1 text-sm font-semibold text-obsidian" dir="ltr">
                    {selected.transaction_ref}
                  </dd>
                </div>
              </dl>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg bg-ivory p-3">
                  <p className="text-[11px] text-obsidian/45">الإجمالي</p>
                  <p className="price-figure mt-1 text-sm font-semibold text-obsidian">
                    {formatEGP(selected.total_amount)}
                  </p>
                </div>
                <div className="rounded-lg bg-ivory p-3">
                  <p className="text-[11px] text-obsidian/45">العربون</p>
                  <p className="price-figure mt-1 text-sm font-semibold text-crimson">
                    {formatEGP(selected.deposit_amount)}
                  </p>
                </div>
                <div className="rounded-lg bg-ivory p-3">
                  <p className="text-[11px] text-obsidian/45">المتبقي</p>
                  <p className="price-figure mt-1 text-sm font-semibold text-obsidian">
                    {formatEGP(selected.remaining_amount)}
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="admin-notes" className="field-label">
                  ملاحظات الإدارة
                </label>
                <textarea
                  id="admin-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  rows={3}
                  className="field-input resize-y"
                  placeholder="ملاحظة داخلية لا تظهر للعميل"
                />
              </div>

              <div className="flex flex-wrap gap-2 border-t border-obsidian/10 pt-4">
                <button
                  type="button"
                  onClick={() => updateStatus("deposit_confirmed")}
                  disabled={saving || selected.status === "deposit_confirmed"}
                  className="btn-primary"
                >
                  <CheckCircle2 size={15} />
                  تأكيد استلام العربون
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus("rejected")}
                  disabled={saving || selected.status === "rejected"}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-crimson/30 px-4 py-2.5 text-sm font-semibold text-crimson transition hover:bg-crimson/5 disabled:opacity-50"
                >
                  <XCircle size={15} />
                  رفض العربون
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus("completed")}
                  disabled={saving}
                  className="btn-outline"
                >
                  إكمال الرحلة
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus("cancelled")}
                  disabled={saving}
                  className="btn-outline"
                >
                  إلغاء الحجز
                </button>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-obsidian/60">إيصال التحويل</p>
              <a
                href={selected.receipt_image_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block overflow-hidden rounded-lg border border-obsidian/10 bg-ivory"
              >
                <div
                  className="h-[420px] w-full bg-contain bg-center bg-no-repeat"
                  style={{ backgroundImage: `url(${selected.receipt_image_url})` }}
                />
              </a>
              <a
                href={selected.receipt_image_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-deep hover:text-gold"
              >
                فتح الصورة بحجم كامل
                <ExternalLink size={13} />
              </a>

              <div className="mt-5 rounded-lg border border-obsidian/10 bg-white p-4">
                <p className="flex items-center gap-2 text-xs font-semibold text-obsidian/60">
                  <Phone size={14} className="text-gold" />
                  تواصل سريع
                </p>
                <a
                  href={`https://wa.me/2${selected.customer_whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline mt-3 w-full text-xs"
                >
                  مراسلة العميل على واتساب
                </a>
              </div>
            </div>
          </div>
        ) : null}
      </AdminModal>
    </div>
  );
}
