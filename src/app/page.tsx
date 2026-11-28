import Link from "next/link";
import { ArrowLeft, BadgeCheck, CalendarCheck, CreditCard, MapPin, ShieldCheck, Wallet } from "lucide-react";
import { SearchBar } from "@/components/home/SearchBar";
import { GovernorateCard } from "@/components/home/GovernorateCard";
import { HotelCard } from "@/components/cards/HotelCard";
import { ProgramCard } from "@/components/cards/ProgramCard";
import { getGovernoratesWithCities, getOfferHotels, getOfferPrograms, getCities } from "@/lib/data";

export const dynamic = "force-dynamic";

const bookingSteps = [
  {
    icon: MapPin,
    title: "اختر الوجهة",
    description: "تصفح المحافظات والمدن واختر الفندق أو البرنامج السياحي المناسب لرحلتك.",
  },
  {
    icon: Wallet,
    title: "ادفع العربون",
    description: "حوّل قيمة العربون عبر InstaPay أو Vodafone Cash وأرفق صورة الإيصال ورقم العملية.",
  },
  {
    icon: BadgeCheck,
    title: "استلم كود الحجز",
    description: "يصدر كود الحجز فوراً، ويتم تأكيد العربون بعد مطابقة التحويل مع كشف الحساب.",
  },
];

export default async function HomePage() {
  const [governorates, offerHotels, offerPrograms, cities] = await Promise.all([
    getGovernoratesWithCities(),
    getOfferHotels(),
    getOfferPrograms(),
    getCities(),
  ]);

  const cityNames = new Map(cities.map((city) => [city.id, city.name_ar]));
  const offerCount = offerHotels.length + offerPrograms.length;

  return (
    <>
      <section className="home-hero relative overflow-hidden bg-obsidian text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(200,155,60,0.18),transparent_45%),radial-gradient(circle_at_85%_75%,rgba(200,30,30,0.14),transparent_50%)]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [background-size:64px_64px]" />

        <div className="page-shell relative w-full py-5 sm:py-7 lg:py-12">
          <div className="max-w-3xl">
            <span className="eyebrow">من البحر إلى النيل</span>
            <h1 className="mt-3 text-balance text-3xl font-bold leading-[1.25] sm:mt-4 sm:text-4xl sm:leading-[1.2] lg:text-5xl">
              اكتشف مصر كما لم ترها،
              <span className="text-gold"> واحجز بعربون واضح</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/60 sm:text-base sm:leading-8">
              فنادق ومنتجعات وبرامج سياحية في ست محافظات مصرية. أسعار معلنة، وقيمة عربون محددة
              قبل الحجز، وتأكيد بعد مراجعة إيصال التحويل.
            </p>
          </div>

          <div className="mt-5 hidden flex-wrap items-center gap-x-8 gap-y-3 text-xs font-medium text-white/55 md:flex">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck size={15} className="text-gold" />
              بيانات تحويل موثقة من لوحة الإدارة
            </span>
            <span className="inline-flex items-center gap-2">
              <CreditCard size={15} className="text-gold" />
              InstaPay و Vodafone Cash
            </span>
            <span className="inline-flex items-center gap-2">
              <CalendarCheck size={15} className="text-gold" />
              كود حجز يصدر تلقائياً
            </span>
          </div>

          <div className="mt-5 sm:mt-7 lg:mt-10">
            <SearchBar governorates={governorates} />
          </div>
        </div>
      </section>

      <section id="destinations" className="page-shell py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="eyebrow">الوجهات</span>
            <h2 className="mt-3 text-3xl font-bold text-obsidian">ست محافظات… ست تجارب</h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-obsidian/55">
              من أهرامات الجيزة إلى شواطئ البحر الأحمر وخليج العقبة، اختر المحافظة لعرض مدنها
              وفنادقها وبرامجها المتاحة.
            </p>
          </div>
          <Link
            href="/offers"
            className="inline-flex items-center gap-2 text-sm font-semibold text-crimson hover:text-crimson-dark"
          >
            عرض كل العروض
            <ArrowLeft size={16} />
          </Link>
        </div>

        {governorates.length === 0 ? (
          <div className="mt-10 rounded-xl border border-dashed border-obsidian/20 bg-white p-10 text-center">
            <p className="text-sm text-obsidian/60">
              لم يتم تحميل بيانات المحافظات بعد. تأكد من ربط مشروع Supabase وتشغيل ملف الـ Migration.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {governorates.map((governorate, index) => (
              <GovernorateCard key={governorate.id} governorate={governorate} index={index} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-white py-20">
        <div className="page-shell">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="eyebrow">عروض حالية</span>
              <h2 className="mt-3 text-3xl font-bold text-obsidian">أسعار مخفضة لفترة محدودة</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-obsidian/55">
                العروض المفعلة الآن من إدارة المنصة، مع السعر قبل وبعد الخصم وقيمة العربون المطلوبة.
              </p>
            </div>
            {offerCount > 0 ? (
              <span className="price-figure rounded-md border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs font-semibold text-gold-deep">
                {offerCount} عرض متاح
              </span>
            ) : null}
          </div>

          {offerCount === 0 ? (
            <div className="mt-10 rounded-xl border border-dashed border-obsidian/20 bg-ivory p-12 text-center">
              <p className="text-sm font-medium text-obsidian/70">لا توجد عروض مفعلة حالياً.</p>
              <p className="mt-2 text-sm text-obsidian/45">
                تصفح المحافظات للاطلاع على الفنادق والبرامج المتاحة بالأسعار الأساسية.
              </p>
              <Link href="#destinations" className="btn-outline mt-6">
                استكشف الوجهات
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {offerPrograms.map((program) => (
                <ProgramCard
                  key={`program-${program.id}`}
                  program={program}
                  cityName={program.city_id ? cityNames.get(program.city_id) : null}
                />
              ))}
              {offerHotels.map((hotel) => (
                <HotelCard
                  key={`hotel-${hotel.id}`}
                  hotel={hotel}
                  cityName={hotel.city_id ? cityNames.get(hotel.city_id) : null}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="page-shell py-20">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.4fr] lg:items-center">
          <div>
            <span className="eyebrow">خطوات الحجز</span>
            <h2 className="mt-3 text-3xl font-bold text-obsidian">ثلاث خطوات… وحجزك مؤكد</h2>
            <p className="mt-4 text-sm leading-7 text-obsidian/55">
              لا نطلب دفع المبلغ كاملاً مقدماً. تدفع عربوناً محدداً لتثبيت الحجز، ويُسجل المتبقي
              بوضوح في القسيمة لسداده عند الوصول.
            </p>
            <Link href="/track" className="btn-dark mt-7">
              تتبع حجزك بكود الحجز
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {bookingSteps.map((step, index) => (
              <div
                key={step.title}
                className="relative rounded-xl border border-obsidian/10 bg-white p-6 shadow-card"
              >
                <span className="price-figure text-xs font-bold text-gold">
                  0{index + 1}
                </span>
                <step.icon size={22} className="mt-4 text-obsidian" />
                <h3 className="mt-4 text-base font-semibold text-obsidian">{step.title}</h3>
                <p className="mt-2 text-xs leading-6 text-obsidian/55">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-charcoal py-16 text-white">
        <div className="page-shell flex flex-col items-start justify-between gap-8 rounded-xl border border-gold/25 bg-[radial-gradient(circle_at_10%_20%,rgba(200,155,60,0.16),transparent_50%)] p-8 sm:p-10 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-2xl font-semibold">لديك كود حجز؟</h2>
            <p className="mt-2 max-w-lg text-sm leading-7 text-white/55">
              تابع حالة مراجعة العربون ومعاينة بيانات رحلتك باستخدام كود الحجز الذي صدر عند إتمام
              الطلب.
            </p>
          </div>
          <Link href="/track" className="btn-gold">
            استعلام عن الحجز
          </Link>
        </div>
      </section>
    </>
  );
}
