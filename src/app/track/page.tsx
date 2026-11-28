import type { Metadata } from "next";
import { TrackBookingForm } from "@/components/booking/TrackBookingForm";

export const metadata: Metadata = {
  title: "تتبع الحجز",
  description: "استعلم عن حالة مراجعة العربون باستخدام كود الحجز.",
};

export default function TrackPage() {
  return (
    <>
      <section className="bg-obsidian py-16 text-white">
        <div className="page-shell">
          <span className="eyebrow">متابعة الحجز</span>
          <h1 className="mt-4 text-4xl font-bold">أين وصل حجزك؟</h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-white/60">
            أدخل كود الحجز لعرض حالة مراجعة العربون، بيانات الرحلة، والمبالغ المتبقية.
          </p>
        </div>
      </section>

      <section className="page-shell py-14">
        <TrackBookingForm />
      </section>
    </>
  );
}
