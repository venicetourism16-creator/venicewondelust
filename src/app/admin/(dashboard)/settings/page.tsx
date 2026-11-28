import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata: Metadata = {
  title: "بيانات الدفع",
};

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">الإعدادات</p>
        <h1 className="mt-2 text-2xl font-bold text-obsidian">بيانات الدفع</h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-obsidian/50">
          هذه البيانات تظهر للعميل داخل صفحة الحجز عند اختيار InstaPay أو Vodafone Cash، وتُستخدم
          في تأكيد العربون.
        </p>
      </div>

      <SettingsForm />
    </div>
  );
}
