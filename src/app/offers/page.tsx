import type { Metadata } from "next";
import Link from "next/link";
import { BadgePercent, Compass } from "lucide-react";
import { HotelCard } from "@/components/cards/HotelCard";
import { ProgramCard } from "@/components/cards/ProgramCard";
import { getCities, getOfferHotels, getOfferPrograms } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "العروض المتاحة",
  description: "أحدث عروض الفنادق والبرامج السياحية المخفضة في محافظات مصر.",
};

export default async function OffersPage() {
  const [hotels, programs, cities] = await Promise.all([
    getOfferHotels(),
    getOfferPrograms(),
    getCities(),
  ]);

  const cityNames = new Map(cities.map((city) => [city.id, city.name_ar]));
  const total = hotels.length + programs.length;

  return (
    <>
      <section className="bg-obsidian py-16 text-white">
        <div className="page-shell">
          <span className="eyebrow">عروض المنصة</span>
          <h1 className="mt-4 text-4xl font-bold">كل العروض في مكان واحد</h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-white/60">
            أسعار مخفضة على الفنادق والبرامج السياحية، مع قيمة العربون المطلوبة لكل عرض قبل
            بدء الحجز.
          </p>
          <div className="mt-8 inline-flex items-center gap-2 rounded-lg border border-gold/30 bg-gold/10 px-4 py-2 text-xs font-semibold text-gold">
            <BadgePercent size={15} />
            {total} عرض متاح الآن
          </div>
        </div>
      </section>

      <section className="page-shell py-14">
        {total === 0 ? (
          <div className="rounded-xl border border-dashed border-obsidian/20 bg-white p-14 text-center">
            <Compass size={28} className="mx-auto text-obsidian/25" />
            <p className="mt-4 text-sm font-semibold text-obsidian/75">
              لا توجد عروض مفعلة حالياً
            </p>
            <p className="mt-2 text-sm text-obsidian/45">
              تابعنا قريباً، أو تصفح المحافظات للاطلاع على الأسعار الأساسية.
            </p>
            <Link href="/#destinations" className="btn-outline mt-6">
              استكشف الوجهات
            </Link>
          </div>
        ) : (
          <div className="space-y-14">
            {programs.length > 0 ? (
              <div>
                <div className="flex items-center justify-between border-b border-obsidian/10 pb-4">
                  <h2 className="text-xl font-semibold text-obsidian">عروض البرامج السياحية</h2>
                  <span className="price-figure text-xs text-obsidian/45">{programs.length}</span>
                </div>
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {programs.map((program) => (
                    <ProgramCard
                      key={program.id}
                      program={program}
                      cityName={program.city_id ? cityNames.get(program.city_id) : null}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {hotels.length > 0 ? (
              <div>
                <div className="flex items-center justify-between border-b border-obsidian/10 pb-4">
                  <h2 className="text-xl font-semibold text-obsidian">عروض الفنادق والمنتجعات</h2>
                  <span className="price-figure text-xs text-obsidian/45">{hotels.length}</span>
                </div>
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {hotels.map((hotel) => (
                    <HotelCard
                      key={hotel.id}
                      hotel={hotel}
                      cityName={hotel.city_id ? cityNames.get(hotel.city_id) : null}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </section>
    </>
  );
}
