import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/layout/Logo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "دخول لوحة التحكم",
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;
  const nextPath = next && next.startsWith("/admin") ? next : "/admin";

  return (
    <div className="grid min-h-[calc(100vh-5rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-obsidian p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(200,155,60,0.2),transparent_45%)]" />
        <div className="relative">
          <Logo size={52} />
        </div>

        <div className="relative max-w-md">
          <span className="eyebrow">إدارة المنصة</span>
          <h1 className="mt-4 text-3xl font-bold leading-snug">
            تحكم كامل في الفنادق والبرامج والعروض والحجوزات
          </h1>
          <p className="mt-5 text-sm leading-8 text-white/55">
            من هنا تُدار بيانات الدفع، تُراجع إيصالات العربون، وتُفعّل العروض بضغطة واحدة.
          </p>
          <p className="mt-8 inline-flex items-center gap-2 text-xs text-gold">
            <ShieldCheck size={15} />
            الدخول محمي بحساب Supabase Auth
          </p>
        </div>

        <p className="relative text-xs text-white/30">© {new Date().getFullYear()} venicewondelust</p>
      </div>

      <div className="flex items-center justify-center px-5 py-16 sm:px-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden">
            <Logo size={52} />
          </div>

          <h2 className="mt-8 text-2xl font-bold text-obsidian lg:mt-0">تسجيل الدخول</h2>
          <p className="mt-2 text-sm text-obsidian/50">
            أدخل بيانات حساب الإدارة للوصول إلى لوحة التحكم.
          </p>

          <div className="mt-8">
            <LoginForm nextPath={nextPath} />
          </div>

          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-1.5 text-xs font-semibold text-obsidian/50 hover:text-obsidian"
          >
            <ArrowRight size={14} />
            العودة إلى الموقع
          </Link>
        </div>
      </div>
    </div>
  );
}
