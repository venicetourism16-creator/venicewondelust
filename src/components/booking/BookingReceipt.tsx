"use client";

import { CheckCircle2, Printer, Share2 } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { formatDate, formatEGP } from "@/lib/format";

export type ReceiptData = {
  bookingCode: string;
  itemName: string;
  itemType: "hotel" | "program";
  customerName: string;
  travelDate: string;
  guests: number;
  nights: number;
  total: number;
  deposit: number;
  remaining: number;
  paymentMethod: string;
  transactionRef: string;
};

type BookingReceiptProps = {
  data: ReceiptData;
};

export function BookingReceipt({ data }: BookingReceiptProps) {
  const shareText = [
    `كود حجز venicewondelust: ${data.bookingCode}`,
    `الاسم: ${data.customerName}`,
    `${data.itemType === "hotel" ? "الفندق" : "البرنامج"}: ${data.itemName}`,
    `تاريخ السفر: ${formatDate(data.travelDate)}`,
    `الإجمالي: ${formatEGP(data.total)}`,
    `العربون المدفوع: ${formatEGP(data.deposit)}`,
    `المتبقي: ${formatEGP(data.remaining)}`,
  ].join("\n");

  return (
    <div className="rounded-xl border border-obsidian/15 bg-white shadow-panel">
      <div className="h-1.5 rounded-t-xl bg-gradient-to-l from-gold via-gold-soft to-gold" />

      <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-start sm:justify-between">
        <Logo size={52} tone="light" href={null} />
        <div className="text-left sm:text-left">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">
            قسيمة حجز مبدئية
          </p>
          <p className="price-figure mt-2 text-2xl font-bold tracking-wide text-obsidian">
            {data.bookingCode}
          </p>
        </div>
      </div>

      <div className="mx-6 flex items-center gap-2 rounded-lg border border-gold/30 bg-gold/10 px-4 py-3 text-xs font-semibold text-gold-deep">
        <CheckCircle2 size={16} />
        تم إرسال الطلب — العربون قيد المراجعة
      </div>

      <dl className="grid gap-x-6 gap-y-4 p-6 sm:grid-cols-2">
        <div>
          <dt className="text-[11px] text-obsidian/45">اسم العميل</dt>
          <dd className="mt-1 text-sm font-semibold text-obsidian">{data.customerName}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-obsidian/45">
            {data.itemType === "hotel" ? "الفندق" : "البرنامج"}
          </dt>
          <dd className="mt-1 text-sm font-semibold text-obsidian">{data.itemName}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-obsidian/45">تاريخ السفر</dt>
          <dd className="mt-1 text-sm font-semibold text-obsidian">{formatDate(data.travelDate)}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-obsidian/45">عدد الأفراد / الليالي</dt>
          <dd className="price-figure mt-1 text-sm font-semibold text-obsidian">
            {data.guests} أفراد / {data.nights} ليالي
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-obsidian/45">طريقة الدفع</dt>
          <dd className="mt-1 text-sm font-semibold text-obsidian">
            {data.paymentMethod === "instapay" ? "InstaPay" : "Vodafone Cash"}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-obsidian/45">رقم العملية المرجعي</dt>
          <dd className="price-figure mt-1 text-sm font-semibold text-obsidian">
            {data.transactionRef}
          </dd>
        </div>
      </dl>

      <div className="border-t border-dashed border-obsidian/15 p-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-obsidian/55">الإجمالي</span>
            <span className="price-figure font-semibold text-obsidian">{formatEGP(data.total)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-obsidian/55">العربون المدفوع</span>
            <span className="price-figure font-bold text-crimson">{formatEGP(data.deposit)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-obsidian/10 pt-3 text-sm">
            <span className="text-obsidian/55">المتبقي عند الوصول</span>
            <span className="price-figure font-semibold text-obsidian">
              {formatEGP(data.remaining)}
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-b-xl border-t border-obsidian/10 bg-ivory p-6">
        <p className="text-[11px] leading-6 text-obsidian/50">
          احتفظ بكود الحجز لمتابعة حالة العربون من صفحة تتبع الحجز. يتم تأكيد الحجز بعد مطابقة
          رقم العملية مع كشف حساب InstaPay أو Vodafone Cash.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-dark"
          >
            <Share2 size={15} />
            مشاركة عبر واتساب
          </a>
          <button type="button" onClick={() => window.print()} className="btn-outline">
            <Printer size={15} />
            طباعة القسيمة
          </button>
        </div>
      </div>
    </div>
  );
}
