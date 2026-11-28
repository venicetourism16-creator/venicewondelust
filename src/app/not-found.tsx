import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="page-shell flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
        <Compass size={26} />
      </span>
      <p className="price-figure mt-6 text-5xl font-bold text-obsidian">404</p>
      <h1 className="mt-3 text-xl font-semibold text-obsidian">الصفحة غير موجودة</h1>
      <p className="mt-2 max-w-md text-sm leading-7 text-obsidian/50">
        قد يكون الرابط قديماً أو أن الوجهة لم تُنشر بعد. يمكنك العودة إلى الصفحة الرئيسية واستكشاف
        المحافظات المتاحة.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-dark">
          الصفحة الرئيسية
        </Link>
        <Link href="/offers" className="btn-outline">
          العروض المتاحة
        </Link>
      </div>
    </div>
  );
}
