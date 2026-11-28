"use client";

import { useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock3,
  ExternalLink,
  Search,
  Users,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { bookingStatusMeta, formatDate, formatEGP } from "@/lib/format";
import type { Booking } from "@/lib/data";

type TrackedBooking = Booking & { itemName: string | null };

const toneClasses: Record<string, string> = {
  pending: "border-gold/40 bg-gold/10 text-gold-deep",
  success: "border-emerald-600/30 bg-emerald-50 text-emerald-700",
  danger: "border-crimson/30 bg-crimson/5 text-crimson",
  neutral: "border-obsidian/20 bg-obsidian/5 text-obsidian/60",
};

export function TrackBookingForm() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<TrackedBooking | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBooking(null);

    const normalized = code.trim().toUpperCase();

    if (normalized.length < 6) {
      setError("يرجى إدخال كود الحجز كاملاً (مثال: VWL-2026-ABC123).");
      return;
    }

    const supabase = createClient();

    if (!supabase) {
      setError("لم يتم ضبط اتصال Supabase.");
      return;
    }

    setLoading(true);

    const { data, error: queryError } = await supabase
      .from("bookings")
      .select("*")
      .eq("booking_code", normalized)
      .maybeSingle();

    if (queryError || !data) {
      setLoading(false);
      setError("لم نجد حجزاً بهذا الكود. تحقق من الكود وحاول مرة أخرى.");
      return;
    }

    let itemName: string | null = null;

    if (data.item_type === "hotel" && data.hotel_id) {
      const { data: hotel } = await supabase
        .from("hotels")
        .select("name_ar")
        .eq("id", data.hotel_id)
        .maybeSingle();
      itemName = hotel?.name_ar ?? null;
    }

    if (data.item_type === "program" && data.program_id) {
      const { data: program } = await supabase
        .from("programs")
        .select("title_ar")
        .eq("id", data.program_id)
        .maybeSingle();
      itemName = program?.title_ar ?? null;
    }

    setLoading(false);
    setBooking({ ...data, itemName });
  }

  const meta = booking ? bookingStatusMeta[booking.status] : null;

  return (
    <div className="mx-auto max-w-3xl">
      <form onSubmit={handleSubmit} className="card-surface p-6 sm:p-8">
        <label htmlFor="booking-code" className="field-label">
          كود الحجز
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="booking-code"
            type="text"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            placeholder="VWL-2026-XXXXXX"
            className="field-input price-figure flex-1 text-center tracking-[0.2em] sm:text-right sm:tracking-normal"
            dir="ltr"
            autoComplete="off"
            required
          />
          <button type="submit" disabled={loading} className="btn-primary sm:w-40">
            <Search size={16} />
            {loading ? "جارٍ البحث…" : "استعلام"}
          </button>
        </div>
        <p className="mt-3 text-xs text-obsidian/45">
          الكود موجود في قسيمة الحجز التي ظهرت بعد إتمام الطلب.
        </p>

        {error ? (
          <p className="mt-4 rounded-lg border border-crimson/25 bg-crimson/5 px-3 py-2.5 text-xs leading-6 text-crimson">
            {error}
          </p>
        ) : null}
      </form>

      {booking && meta ? (
        <div className="mt-6 overflow-hidden rounded-xl border border-obsidian/15 bg-white shadow-panel">
          <div className="flex flex-col gap-4 border-b border-obsidian/10 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] text-obsidian/45">كود الحجز</p>
              <p className="price-figure mt-1 text-xl font-bold tracking-wide text-obsidian">
                {booking.booking_code}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-2 self-start rounded-lg border px-3 py-2 text-xs font-semibold ${toneClasses[meta.tone]}`}
            >
              {meta.tone === "pending" ? (
                <Clock3 size={14} />
              ) : meta.tone === "danger" ? (
                <XCircle size={14} />
              ) : (
                <CheckCircle2 size={14} />
              )}
              {meta.label}
            </span>
          </div>

          <div className="border-b border-obsidian/10 bg-ivory px-6 py-4">
            <p className="text-xs leading-6 text-obsidian/60">{meta.description}</p>
          </div>

          <dl className="grid gap-x-6 gap-y-5 p-6 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] text-obsidian/45">الاسم</dt>
              <dd className="mt-1 text-sm font-semibold text-obsidian">{booking.customer_name}</dd>
            </div>
            <div>
              <dt className="text-[11px] text-obsidian/45">
                {booking.item_type === "hotel" ? "الفندق" : "البرنامج"}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-obsidian">
                {booking.itemName ?? "—"}
              </dd>
            </div>
            <div className="flex items-start gap-2">
              <CalendarDays size={15} className="mt-0.5 text-gold" />
              <div>
                <dt className="text-[11px] text-obsidian/45">تاريخ السفر</dt>
                <dd className="mt-1 text-sm font-semibold text-obsidian">
                  {formatDate(booking.travel_date)}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Users size={15} className="mt-0.5 text-gold" />
              <div>
                <dt className="text-[11px] text-obsidian/45">الأفراد / الليالي</dt>
                <dd className="price-figure mt-1 text-sm font-semibold text-obsidian">
                  {booking.guests_count} أفراد / {booking.nights_count} ليالي
                </dd>
              </div>
            </div>
          </dl>

          <div className="grid gap-4 border-t border-obsidian/10 p-6 sm:grid-cols-3">
            <div className="rounded-lg bg-ivory p-4">
              <p className="text-[11px] text-obsidian/45">الإجمالي</p>
              <p className="price-figure mt-1 text-base font-semibold text-obsidian">
                {formatEGP(booking.total_amount)}
              </p>
            </div>
            <div className="rounded-lg bg-ivory p-4">
              <p className="text-[11px] text-obsidian/45">العربون</p>
              <p className="price-figure mt-1 text-base font-semibold text-crimson">
                {formatEGP(booking.deposit_amount)}
              </p>
            </div>
            <div className="rounded-lg bg-ivory p-4">
              <p className="text-[11px] text-obsidian/45">المتبقي</p>
              <p className="price-figure mt-1 text-base font-semibold text-obsidian">
                {formatEGP(booking.remaining_amount)}
              </p>
            </div>
          </div>

          <div className="border-t border-obsidian/10 p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-obsidian/40">
              مسار الحجز
            </p>
            <div className="mt-4 space-y-4">
              {[
                { key: "pending_verification", label: "إرسال الطلب وإيصال العربون" },
                { key: "deposit_confirmed", label: "مراجعة الإيصال وتأكيد العربون" },
                { key: "completed", label: "تنفيذ الرحلة" },
              ].map((step, index) => {
                const order = ["pending_verification", "deposit_confirmed", "completed"];
                const currentIndex = order.indexOf(booking.status);
                const done = currentIndex >= index && currentIndex !== -1;
                const isRejected = booking.status === "rejected" || booking.status === "cancelled";

                return (
                  <div key={step.key} className="flex items-center gap-3">
                    {done && !isRejected ? (
                      <CheckCircle2 size={17} className="text-gold" />
                    ) : (
                      <Circle size={17} className="text-obsidian/20" />
                    )}
                    <span
                      className={`text-sm ${
                        done && !isRejected ? "font-medium text-obsidian" : "text-obsidian/40"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {booking.status === "rejected" ? (
              <p className="mt-4 rounded-lg border border-crimson/25 bg-crimson/5 px-3 py-2.5 text-xs leading-6 text-crimson">
                لم يتم تأكيد العربون. تواصل معنا مع رقم العملية المرجعي:{" "}
                <span className="price-figure font-semibold">{booking.transaction_ref}</span>
              </p>
            ) : null}

            <a
              href={booking.receipt_image_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-deep hover:text-gold"
            >
              معاينة إيصال التحويل
              <ExternalLink size={13} />
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}
