"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Info,
  Lock,
  Smartphone,
  Users,
  Wallet,
} from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { BookingReceipt, type ReceiptData } from "@/components/booking/BookingReceipt";
import { createClient } from "@/lib/supabase/client";
import { formatEGP, toNumber } from "@/lib/format";
import type { PaymentSettings } from "@/lib/data";

export type CheckoutItem = {
  id: string;
  type: "hotel" | "program";
  name: string;
  unitPrice: number;
  originalPrice: number;
  depositPercentage: number | null;
  fixedDeposit: number | null;
  durationNights: number | null;
  durationDays: number | null;
};

type DepositCheckoutFormProps = {
  item: CheckoutItem;
  settings: PaymentSettings | null;
};

type PaymentMethod = "instapay" | "vodafone_cash";

function isoDate(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

export function DepositCheckoutForm({ item, settings }: DepositCheckoutFormProps) {
  const receiptRef = useRef<HTMLDivElement>(null);
  const [travelDate, setTravelDate] = useState(isoDate(7));
  const [guests, setGuests] = useState(2);
  const [nights, setNights] = useState(
    item.type === "hotel" ? 1 : Math.max(1, item.durationNights ?? 1)
  );
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [sameWhatsapp, setSameWhatsapp] = useState(true);
  const [method, setMethod] = useState<PaymentMethod>("instapay");
  const [transactionRef, setTransactionRef] = useState("");
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const totals = useMemo(() => {
    const unitPrice = toNumber(item.unitPrice);
    const total =
      item.type === "hotel" ? unitPrice * Math.max(1, nights) : unitPrice * Math.max(1, guests);

    const deposit =
      item.type === "hotel"
        ? Math.round((total * (item.depositPercentage ?? 25)) / 100)
        : Math.min(Math.round(toNumber(item.fixedDeposit)), Math.round(total));

    return {
      total: Math.round(total),
      deposit: Math.max(0, deposit),
      remaining: Math.max(0, Math.round(total) - Math.max(0, deposit)),
    };
  }, [guests, item, nights]);

  const effectiveWhatsapp = sameWhatsapp ? phone : whatsapp;

  useEffect(() => {
    if (receipt) {
      receiptRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [receipt]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!settings) {
      setError("بيانات الدفع غير متاحة حالياً. يرجى المحاولة لاحقاً.");
      return;
    }

    if (customerName.trim().length < 3) {
      setError("يرجى إدخال الاسم الكامل.");
      return;
    }

    if (!/^01[0-9]{9}$/.test(phone.trim())) {
      setError("رقم الهاتف يجب أن يكون 11 رقماً ويبدأ بـ 01.");
      return;
    }

    if (!/^01[0-9]{9}$/.test(effectiveWhatsapp.trim())) {
      setError("رقم واتساب غير صحيح.");
      return;
    }

    if (!travelDate || travelDate < isoDate(0)) {
      setError("يرجى اختيار تاريخ سفر صحيح.");
      return;
    }

    if (transactionRef.trim().length < 4) {
      setError("يرجى إدخال رقم العملية المرجعي كما يظهر في إيصال التحويل.");
      return;
    }

    if (!receiptUrl) {
      setError("يرجى رفع صورة إيصال التحويل.");
      return;
    }

    const supabase = createClient();

    if (!supabase) {
      setError("لم يتم ضبط اتصال Supabase.");
      return;
    }

    setSubmitting(true);

    const { data, error: insertError } = await supabase
      .from("bookings")
      .insert({
        booking_code: "",
        item_type: item.type,
        hotel_id: item.type === "hotel" ? item.id : null,
        program_id: item.type === "program" ? item.id : null,
        customer_name: customerName.trim(),
        customer_phone: phone.trim(),
        customer_whatsapp: effectiveWhatsapp.trim(),
        travel_date: travelDate,
        guests_count: Math.max(1, guests),
        nights_count: item.type === "hotel" ? Math.max(1, nights) : Math.max(1, item.durationNights ?? 1),
        total_amount: totals.total,
        deposit_amount: totals.deposit,
        remaining_amount: totals.remaining,
        payment_method: method,
        transaction_ref: transactionRef.trim(),
        receipt_image_url: receiptUrl,
      })
      .select("booking_code")
      .single();

    setSubmitting(false);

    if (insertError || !data) {
      setError("تعذر إرسال الحجز. تحقق من البيانات وحاول مرة أخرى.");
      return;
    }

    setReceipt({
      bookingCode: data.booking_code,
      itemName: item.name,
      itemType: item.type,
      customerName: customerName.trim(),
      travelDate,
      guests: Math.max(1, guests),
      nights: item.type === "hotel" ? Math.max(1, nights) : Math.max(1, item.durationNights ?? 1),
      total: totals.total,
      deposit: totals.deposit,
      remaining: totals.remaining,
      paymentMethod: method,
      transactionRef: transactionRef.trim(),
    });
  }

  if (receipt) {
    return (
      <div ref={receiptRef} className="mx-auto max-w-3xl scroll-mt-28">
        <BookingReceipt data={receipt} />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_1.05fr]">
      <div className="space-y-6">
        <section className="card-surface p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-obsidian">
            <CalendarDays size={17} className="text-gold" />
            بيانات الرحلة
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="travel-date" className="field-label">
                تاريخ الوصول / السفر
              </label>
              <input
                id="travel-date"
                type="date"
                value={travelDate}
                min={isoDate(0)}
                onChange={(event) => setTravelDate(event.target.value)}
                className="field-input price-figure"
                required
              />
            </div>

            <div>
              <label htmlFor="guests" className="field-label">
                عدد الأفراد
              </label>
              <div className="relative">
                <Users size={15} className="pointer-events-none absolute right-3 top-3.5 text-obsidian/35" />
                <input
                  id="guests"
                  type="number"
                  min={1}
                  max={30}
                  value={guests}
                  onChange={(event) => setGuests(Math.max(1, Number(event.target.value) || 1))}
                  className="field-input price-figure pr-9"
                  required
                />
              </div>
            </div>

            {item.type === "hotel" ? (
              <div>
                <label htmlFor="nights" className="field-label">
                  عدد الليالي
                </label>
                <input
                  id="nights"
                  type="number"
                  min={1}
                  max={60}
                  value={nights}
                  onChange={(event) => setNights(Math.max(1, Number(event.target.value) || 1))}
                  className="field-input price-figure"
                  required
                />
              </div>
            ) : (
              <div>
                <span className="field-label">مدة البرنامج</span>
                <p className="rounded-lg border border-obsidian/10 bg-ivory px-3.5 py-2.5 text-sm text-obsidian/70">
                  {item.durationDays ?? 1} يوم / {item.durationNights ?? 0} ليالي
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="card-surface p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-obsidian">
            <Users size={17} className="text-gold" />
            بيانات العميل
          </h2>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="customer-name" className="field-label">
                الاسم الكامل
              </label>
              <input
                id="customer-name"
                type="text"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="الاسم كما في بطاقة الهوية"
                className="field-input"
                autoComplete="name"
                required
              />
            </div>

            <div>
              <label htmlFor="customer-phone" className="field-label">
                رقم الهاتف
              </label>
              <input
                id="customer-phone"
                type="tel"
                inputMode="tel"
                dir="ltr"
                value={phone}
                onChange={(event) => setPhone(event.target.value.replace(/[^0-9]/g, "").slice(0, 11))}
                placeholder="01xxxxxxxxx"
                className="field-input price-figure text-left"
                autoComplete="tel"
                required
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-obsidian/70">
              <input
                type="checkbox"
                checked={sameWhatsapp}
                onChange={(event) => setSameWhatsapp(event.target.checked)}
                className="h-4 w-4 rounded border-obsidian/25 text-gold focus:ring-gold"
              />
              رقم واتساب هو نفس رقم الهاتف
            </label>

            {!sameWhatsapp ? (
              <div>
                <label htmlFor="customer-whatsapp" className="field-label">
                  رقم واتساب
                </label>
                <input
                  id="customer-whatsapp"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  value={whatsapp}
                  onChange={(event) =>
                    setWhatsapp(event.target.value.replace(/[^0-9]/g, "").slice(0, 11))
                  }
                  placeholder="01xxxxxxxxx"
                  className="field-input price-figure text-left"
                  required
                />
              </div>
            ) : null}
          </div>
        </section>

        <section className="rounded-xl border border-gold/30 bg-charcoal p-6 text-white">
          <h2 className="text-sm font-semibold text-gold">ملخص الحساب</h2>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-white/55">
                {item.type === "hotel" ? "سعر الليلة × الليالي" : "سعر الفرد × الأفراد"}
              </span>
              <span className="price-figure text-white/85">
                {item.type === "hotel"
                  ? `${formatEGP(item.unitPrice)} × ${Math.max(1, nights)}`
                  : `${formatEGP(item.unitPrice)} × ${Math.max(1, guests)}`}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 pt-3">
              <span className="text-white/55">الإجمالي</span>
              <span className="price-figure text-base font-semibold">{formatEGP(totals.total)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/55">
                العربون المطلوب الآن
                {item.type === "hotel" && item.depositPercentage
                  ? ` (${item.depositPercentage}%)`
                  : ""}
              </span>
              <span className="price-figure text-lg font-bold text-gold">
                {formatEGP(totals.deposit)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 pt-3">
              <span className="text-white/55">المتبقي عند الوصول</span>
              <span className="price-figure font-medium text-white/85">
                {formatEGP(totals.remaining)}
              </span>
            </div>
          </div>
        </section>
      </div>

      <div className="space-y-6">
        <section className="card-surface p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-obsidian">
            <Wallet size={17} className="text-gold" />
            طريقة دفع العربون
          </h2>

          {!settings ? (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-crimson/25 bg-crimson/5 p-4 text-xs leading-6 text-crimson">
              <Info size={15} className="mt-0.5 shrink-0" />
              بيانات الدفع غير متاحة حالياً. يرجى المحاولة لاحقاً أو التواصل مع الإدارة.
            </div>
          ) : (
            <>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setMethod("instapay")}
                  className={`rounded-lg border p-4 text-right transition ${
                    method === "instapay"
                      ? "border-gold bg-gold/5 ring-1 ring-gold"
                      : "border-obsidian/15 hover:border-obsidian/35"
                  }`}
                >
                  <span className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-obsidian">InstaPay</span>
                    {method === "instapay" ? (
                      <CheckCircle2 size={16} className="text-gold" />
                    ) : null}
                  </span>
                  <span className="mt-1 block text-[11px] text-obsidian/50">تحويل بنكي فوري</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMethod("vodafone_cash")}
                  className={`rounded-lg border p-4 text-right transition ${
                    method === "vodafone_cash"
                      ? "border-gold bg-gold/5 ring-1 ring-gold"
                      : "border-obsidian/15 hover:border-obsidian/35"
                  }`}
                >
                  <span className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-obsidian">Vodafone Cash</span>
                    {method === "vodafone_cash" ? (
                      <CheckCircle2 size={16} className="text-gold" />
                    ) : null}
                  </span>
                  <span className="mt-1 block text-[11px] text-obsidian/50">محفظة إلكترونية</span>
                </button>
              </div>

              <div className="mt-5 rounded-lg border border-obsidian/10 bg-ivory p-4">
                {method === "instapay" ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] text-obsidian/45">عنوان InstaPay (IPA)</p>
                        <p className="price-figure mt-0.5 text-sm font-semibold text-obsidian" dir="ltr">
                          {settings.instapay_ipa}
                        </p>
                      </div>
                      <CopyButton value={settings.instapay_ipa} />
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t border-obsidian/10 pt-3">
                      <div>
                        <p className="text-[11px] text-obsidian/45">رقم الهاتف المرتبط</p>
                        <p className="price-figure mt-0.5 text-sm font-semibold text-obsidian" dir="ltr">
                          {settings.instapay_phone}
                        </p>
                      </div>
                      <CopyButton value={settings.instapay_phone} />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] text-obsidian/45">رقم محفظة Vodafone Cash</p>
                        <p className="price-figure mt-0.5 text-sm font-semibold text-obsidian" dir="ltr">
                          {settings.vodafone_cash_number}
                        </p>
                      </div>
                      <CopyButton value={settings.vodafone_cash_number} />
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t border-obsidian/10 pt-3">
                      <div>
                        <p className="text-[11px] text-obsidian/45">اسم المستلم</p>
                        <p className="mt-0.5 text-sm font-semibold text-obsidian">
                          {settings.account_holder_name}
                        </p>
                      </div>
                      <CopyButton value={settings.account_holder_name} label="نسخ الاسم" />
                    </div>
                  </div>
                )}

                <p className="mt-4 flex items-start gap-2 border-t border-obsidian/10 pt-3 text-[11px] leading-6 text-obsidian/55">
                  <Info size={14} className="mt-0.5 shrink-0 text-gold" />
                  {settings.deposit_instructions_ar}
                </p>
              </div>
            </>
          )}
        </section>

        <section className="card-surface p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-obsidian">
            <Smartphone size={17} className="text-gold" />
            تأكيد عملية التحويل
          </h2>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="transaction-ref" className="field-label">
                رقم العملية المرجعي
              </label>
              <input
                id="transaction-ref"
                type="text"
                value={transactionRef}
                onChange={(event) => setTransactionRef(event.target.value)}
                placeholder="كما يظهر في إيصال التحويل"
                className="field-input price-figure"
                dir="ltr"
                required
              />
            </div>

            <ImageUploader
              bucket="payment-receipts"
              folder="receipts"
              value={receiptUrl}
              onChange={setReceiptUrl}
              label="صورة إيصال التحويل"
              hint="صورة واضحة تُظهر المبلغ ورقم العملية"
              compact
            />
          </div>

          {error ? (
            <p className="mt-4 rounded-lg border border-crimson/25 bg-crimson/5 px-3 py-2.5 text-xs leading-6 text-crimson">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting || !settings}
            className="btn-primary mt-5 w-full py-3"
          >
            <Lock size={16} />
            {submitting ? "جارٍ إرسال الطلب…" : `تأكيد الحجز ودفع ${formatEGP(totals.deposit)}`}
          </button>

          <p className="mt-3 text-center text-[11px] leading-6 text-obsidian/45">
            بإرسال الطلب أنت توافق على أن الحجز يُثبَّت بعد مراجعة إيصال العربون.
          </p>
        </section>
      </div>
    </form>
  );
}
