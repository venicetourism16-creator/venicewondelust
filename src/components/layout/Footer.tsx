import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

type FooterProps = {
  governorates: { name_ar: string; slug: string }[];
};

export function Footer({ governorates }: FooterProps) {
  return (
    <footer className="mt-24 bg-obsidian text-white">
      <div className="page-shell grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo size={56} />
          <p className="mt-6 max-w-sm text-sm leading-7 text-white/55">
            منصة سياحة مصرية تجمع الفنادق والبرامج السياحية في المحافظات الست، مع حجز مؤكد
            بعربون واضح وبيانات تحويل موثقة.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="rounded-md border border-white/15 px-3 py-1.5 text-[11px] font-medium text-white/70">
              InstaPay
            </span>
            <span className="rounded-md border border-white/15 px-3 py-1.5 text-[11px] font-medium text-white/70">
              Vodafone Cash
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">المحافظات</h3>
          <ul className="mt-5 space-y-3">
            {governorates.map((governorate) => (
              <li key={governorate.slug}>
                <Link
                  href={`/governorates/${governorate.slug}`}
                  className="text-sm text-white/60 transition hover:text-white"
                >
                  {governorate.name_ar}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">روابط سريعة</h3>
          <ul className="mt-5 space-y-3">
            <li>
              <Link href="/offers" className="text-sm text-white/60 transition hover:text-white">
                العروض المتاحة
              </Link>
            </li>
            <li>
              <Link href="/track" className="text-sm text-white/60 transition hover:text-white">
                تتبع حالة الحجز
              </Link>
            </li>
            <li>
              <Link href="/admin" className="text-sm text-white/60 transition hover:text-white">
                لوحة التحكم
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="page-shell flex flex-col items-center justify-between gap-3 py-6 text-xs text-white/40 sm:flex-row">
          <p>© {new Date().getFullYear()} venicewondelust. جميع الحقوق محفوظة.</p>
          <Link href="/#destinations" className="inline-flex items-center gap-1.5 text-white/55 hover:text-gold">
            استكشف الوجهات
            <ArrowUpLeft size={14} />
          </Link>
        </div>
      </div>
    </footer>
  );
}
