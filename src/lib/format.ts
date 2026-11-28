const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

export function toNumber(value: number | string | null | undefined): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatEGP(value: number | string | null | undefined): string {
  return `${numberFormatter.format(Math.round(toNumber(value)))} ج.م`;
}

export function formatNumber(value: number | string | null | undefined): string {
  return numberFormatter.format(toNumber(value));
}

export function formatDate(value: string | null | undefined): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    numberingSystem: "latn",
  }).format(date);
}

export function formatShortDate(value: string | null | undefined): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("ar-EG", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    numberingSystem: "latn",
  }).format(date);
}

export function discountPercent(original: number, discounted: number): number {
  if (original <= 0 || discounted >= original) {
    return 0;
  }

  return Math.round(((original - discounted) / original) * 100);
}

export const bookingStatusMeta: Record<
  string,
  { label: string; description: string; tone: "pending" | "success" | "danger" | "neutral" }
> = {
  pending_verification: {
    label: "قيد مراجعة العربون",
    description: "تم استلام طلبك، ويجري مطابقة إيصال التحويل مع كشف الحساب.",
    tone: "pending",
  },
  deposit_confirmed: {
    label: "تم تأكيد العربون",
    description: "تم تأكيد استلام العربون وحجز مكانك، وسيتواصل معك فريقنا لاستكمال التفاصيل.",
    tone: "success",
  },
  rejected: {
    label: "لم يتم تأكيد العربون",
    description: "تعذر مطابقة التحويل. يرجى التواصل معنا مع رقم العملية المرجعي.",
    tone: "danger",
  },
  completed: {
    label: "رحلة مكتملة",
    description: "تمت الرحلة بنجاح. شكراً لثقتك بنا.",
    tone: "success",
  },
  cancelled: {
    label: "حجز ملغي",
    description: "تم إلغاء هذا الحجز. تواصل معنا لأي استفسار.",
    tone: "neutral",
  },
};
