import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  Check,
  ChevronLeft,
  Clock,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import { DepositCheckoutForm, type CheckoutItem } from "@/components/booking/DepositCheckoutForm";
import { CoverImage } from "@/components/ui/CoverImage";
import { StarRating } from "@/components/ui/StarRating";
import {
  getCityById,
  getGovernorateById,
  getHotelBySlug,
  getPaymentSettings,
  getProgramBySlug,
} from "@/lib/data";
import { formatDate, formatEGP, toNumber } from "@/lib/format";
import { parseItinerary } from "@/lib/itinerary";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ type: string; slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { type, slug } = await params;

  if (type === "hotel") {
    const hotel = await getHotelBySlug(slug);
    return { title: hotel ? hotel.name_ar : "الفندق غير متوفر" };
  }

  if (type === "program") {
    const program = await getProgramBySlug(slug);
    return { title: program ? program.title_ar : "البرنامج غير متوفر" };
  }

  return { title: "صفحة الحجز" };
}

export default async function BookingPage({ params }: PageProps) {
  const { type, slug } = await params;

  if (type !== "hotel" && type !== "program") {
    notFound();
  }

  const settings = await getPaymentSettings();

  if (type === "hotel") {
    const hotel = await getHotelBySlug(slug);

    if (!hotel) {
      notFound();
    }

    const [governorate, city] = await Promise.all([
      getGovernorateById(hotel.governorate_id),
      getCityById(hotel.city_id),
    ]);

    const basePrice = toNumber(hotel.price_per_night);
    const offerPrice = toNumber(hotel.offer_price_per_night);
    const hasOffer = hotel.is_offer && offerPrice > 0 && offerPrice < basePrice;
    const unitPrice = hasOffer ? offerPrice : basePrice;
    const gallery = Array.from(
      new Set([hotel.cover_image_url, ...(hotel.gallery_urls ?? [])].filter(Boolean))
    );

    const checkoutItem: CheckoutItem = {
      id: hotel.id,
      type: "hotel",
      name: hotel.name_ar,
      unitPrice,
      originalPrice: basePrice,
      depositPercentage: hotel.deposit_percentage,
      fixedDeposit: null,
      durationNights: null,
      durationDays: null,
    };

    return (
      <div>
        <section className="relative overflow-hidden bg-obsidian text-white">
          <div className="absolute inset-0 opacity-35">
            <CoverImage src={hotel.cover_image_url} alt={hotel.name_ar} sizes="100vw" priority />
          </div>
          <div className="absolute inset-0 bg-gradient-to-l from-obsidian via-obsidian/85 to-obsidian/50" />

          <div className="page-shell relative py-14">
            <nav className="flex flex-wrap items-center gap-1.5 text-xs text-white/50">
              <Link href="/" className="hover:text-white">
                الرئيسية
              </Link>
              <ChevronLeft size={13} />
              {governorate ? (
                <>
                  <Link href={`/governorates/${governorate.slug}`} className="hover:text-white">
                    {governorate.name_ar}
                  </Link>
                  <ChevronLeft size={13} />
                </>
              ) : null}
              <span className="text-white/80">{hotel.name_ar}</span>
            </nav>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <StarRating stars={hotel.stars} size={16} />
              <span className="rounded-md border border-white/20 px-2 py-1 text-[11px] text-white/70">
                {hotel.stars} نجوم
              </span>
              {city ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-white/60">
                  <MapPin size={13} className="text-gold" />
                  {city.name_ar}
                </span>
              ) : null}
            </div>

            <h1 className="mt-4 text-4xl font-bold">{hotel.name_ar}</h1>

            <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-2">
              <div>
                <p className="text-[11px] text-white/45">سعر الليلة</p>
                <div className="flex items-baseline gap-2">
                  <span className="price-figure text-2xl font-bold text-gold">
                    {formatEGP(unitPrice)}
                  </span>
                  {hasOffer ? (
                    <span className="price-figure text-sm text-white/40 line-through">
                      {formatEGP(basePrice)}
                    </span>
                  ) : null}
                </div>
              </div>
              <div>
                <p className="text-[11px] text-white/45">العربون</p>
                <p className="price-figure text-lg font-semibold text-white">
                  {hotel.deposit_percentage}% من الإجمالي
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="page-shell py-14">
          <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
            <div className="space-y-10">
              <div>
                <h2 className="text-xl font-semibold text-obsidian">عن الفندق</h2>
                <p className="mt-4 whitespace-pre-line text-sm leading-8 text-obsidian/65">
                  {hotel.description_ar}
                </p>
              </div>

              {gallery.length > 1 ? (
                <div>
                  <h2 className="text-xl font-semibold text-obsidian">معرض الصور</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {gallery.slice(1, 5).map((image, index) => (
                      <div
                        key={`${image}-${index}`}
                        className="relative aspect-[4/3] overflow-hidden rounded-lg border border-obsidian/10"
                      >
                        <CoverImage
                          src={image}
                          alt={`${hotel.name_ar} - صورة ${index + 2}`}
                          sizes="(max-width: 768px) 100vw, 40vw"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {hotel.amenities && hotel.amenities.length > 0 ? (
                <div>
                  <h2 className="text-xl font-semibold text-obsidian">المرافق والخدمات</h2>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {hotel.amenities.map((amenity) => (
                      <span
                        key={amenity}
                        className="inline-flex items-center gap-1.5 rounded-md border border-obsidian/10 bg-white px-3 py-2 text-xs font-medium text-obsidian/70"
                      >
                        <Check size={13} className="text-gold" />
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="card-surface p-6">
                <p className="eyebrow">ملخص سريع</p>
                <h3 className="mt-3 text-lg font-semibold text-obsidian">احسب حجزك</h3>

                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-obsidian/50">سعر الليلة</dt>
                    <dd className="price-figure font-semibold text-obsidian">{formatEGP(unitPrice)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-obsidian/50">نسبة العربون</dt>
                    <dd className="price-figure font-semibold text-obsidian">
                      {hotel.deposit_percentage}%
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-obsidian/10 pt-3">
                    <dt className="text-obsidian/50">العربون لليلة واحدة</dt>
                    <dd className="price-figure font-bold text-crimson">
                      {formatEGP((unitPrice * hotel.deposit_percentage) / 100)}
                    </dd>
                  </div>
                </dl>

                <a href="#checkout" className="btn-primary mt-6 w-full py-3">
                  احجز وادفع العربون
                  <ArrowLeft size={16} />
                </a>
                <p className="mt-3 text-center text-[11px] leading-6 text-obsidian/45">
                  تأكيد فوري للطلب، وتثبيت الحجز بعد مراجعة الإيصال.
                </p>
              </div>
            </aside>
          </div>
        </section>

        <section id="checkout" className="scroll-mt-24 bg-white py-14">
          <div className="page-shell">
            <div className="mb-8 flex items-center gap-3">
              <span className="h-px flex-1 bg-obsidian/10" />
              <h2 className="text-xl font-semibold text-obsidian">إتمام الحجز ودفع العربون</h2>
              <span className="h-px flex-1 bg-obsidian/10" />
            </div>

            <DepositCheckoutForm item={checkoutItem} settings={settings} />
          </div>
        </section>
      </div>
    );
  }

  const program = await getProgramBySlug(slug);

  if (!program) {
    notFound();
  }

  const [governorate, city] = await Promise.all([
    getGovernorateById(program.governorate_id),
    getCityById(program.city_id),
  ]);

  const basePrice = toNumber(program.original_price);
  const offerPrice = toNumber(program.offer_price);
  const hasOffer = program.is_offer && offerPrice > 0 && offerPrice < basePrice;
  const unitPrice = hasOffer ? offerPrice : basePrice;
  const itinerary = parseItinerary(program.itinerary);
  const gallery = Array.from(
    new Set([program.cover_image_url, ...(program.gallery_urls ?? [])].filter(Boolean))
  );

  const checkoutItem: CheckoutItem = {
    id: program.id,
    type: "program",
    name: program.title_ar,
    unitPrice,
    originalPrice: basePrice,
    depositPercentage: null,
    fixedDeposit: toNumber(program.deposit_amount),
    durationNights: program.duration_nights,
    durationDays: program.duration_days,
  };

  const durationLabel =
    program.duration_nights > 0
      ? `${program.duration_days} أيام / ${program.duration_nights} ليالي`
      : `${program.duration_days} يوم`;

  return (
    <div>
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div className="absolute inset-0 opacity-35">
          <CoverImage src={program.cover_image_url} alt={program.title_ar} sizes="100vw" priority />
        </div>
        <div className="absolute inset-0 bg-gradient-to-l from-obsidian via-obsidian/85 to-obsidian/50" />

        <div className="page-shell relative py-14">
          <nav className="flex flex-wrap items-center gap-1.5 text-xs text-white/50">
            <Link href="/" className="hover:text-white">
              الرئيسية
            </Link>
            <ChevronLeft size={13} />
            {governorate ? (
              <>
                <Link href={`/governorates/${governorate.slug}`} className="hover:text-white">
                  {governorate.name_ar}
                </Link>
                <ChevronLeft size={13} />
              </>
            ) : null}
            <span className="text-white/80">{program.title_ar}</span>
          </nav>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-white/60">
            <span className="inline-flex items-center gap-1.5">
              <Clock size={13} className="text-gold" />
              {durationLabel}
            </span>
            {city ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={13} className="text-gold" />
                {city.name_ar}
              </span>
            ) : null}
            {program.valid_until ? (
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock size={13} className="text-gold" />
                صالح حتى {formatDate(program.valid_until)}
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight">{program.title_ar}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-white/60">{program.summary_ar}</p>

          <div className="mt-6 flex flex-wrap items-end gap-x-8 gap-y-3">
            <div>
              <p className="text-[11px] text-white/45">السعر للفرد</p>
              <div className="flex items-baseline gap-2">
                <span className="price-figure text-2xl font-bold text-gold">
                  {formatEGP(unitPrice)}
                </span>
                {hasOffer ? (
                  <span className="price-figure text-sm text-white/40 line-through">
                    {formatEGP(basePrice)}
                  </span>
                ) : null}
              </div>
            </div>
            <div>
              <p className="text-[11px] text-white/45">العربون المطلوب</p>
              <p className="price-figure text-lg font-semibold text-white">
                {formatEGP(program.deposit_amount)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell py-14">
        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-10">
            {itinerary.length > 0 ? (
              <div>
                <h2 className="flex items-center gap-2 text-xl font-semibold text-obsidian">
                  <Sparkles size={18} className="text-gold" />
                  برنامج الرحلة
                </h2>
                <ol className="mt-5 space-y-4">
                  {itinerary.map((day) => (
                    <li
                      key={`${day.day}-${day.title}`}
                      className="relative rounded-lg border border-obsidian/10 bg-white p-5 pr-16"
                    >
                      <span className="price-figure absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-obsidian text-xs font-bold text-gold">
                        {day.day}
                      </span>
                      <h3 className="text-sm font-semibold text-obsidian">{day.title}</h3>
                      {day.description ? (
                        <p className="mt-2 text-sm leading-7 text-obsidian/60">{day.description}</p>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-lg border border-obsidian/10 bg-white p-5">
                <h3 className="text-sm font-semibold text-obsidian">يشمل البرنامج</h3>
                <ul className="mt-3 space-y-2">
                  {(program.includes ?? []).map((entry) => (
                    <li key={entry} className="flex items-start gap-2 text-xs leading-6 text-obsidian/65">
                      <Check size={14} className="mt-0.5 shrink-0 text-gold" />
                      {entry}
                    </li>
                  ))}
                  {(program.includes ?? []).length === 0 ? (
                    <li className="text-xs text-obsidian/40">لم تُضف تفاصيل بعد.</li>
                  ) : null}
                </ul>
              </div>

              <div className="rounded-lg border border-obsidian/10 bg-white p-5">
                <h3 className="text-sm font-semibold text-obsidian">لا يشمل البرنامج</h3>
                <ul className="mt-3 space-y-2">
                  {(program.excludes ?? []).map((entry) => (
                    <li key={entry} className="flex items-start gap-2 text-xs leading-6 text-obsidian/65">
                      <X size={14} className="mt-0.5 shrink-0 text-crimson" />
                      {entry}
                    </li>
                  ))}
                  {(program.excludes ?? []).length === 0 ? (
                    <li className="text-xs text-obsidian/40">لم تُضف تفاصيل بعد.</li>
                  ) : null}
                </ul>
              </div>
            </div>

            {gallery.length > 1 ? (
              <div>
                <h2 className="text-xl font-semibold text-obsidian">معرض الصور</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {gallery.slice(1, 5).map((image, index) => (
                    <div
                      key={`${image}-${index}`}
                      className="relative aspect-[4/3] overflow-hidden rounded-lg border border-obsidian/10"
                    >
                      <CoverImage
                        src={image}
                        alt={`${program.title_ar} - صورة ${index + 2}`}
                        sizes="(max-width: 768px) 100vw, 40vw"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="card-surface p-6">
              <p className="eyebrow">ملخص سريع</p>
              <h3 className="mt-3 text-lg font-semibold text-obsidian">احجز مكانك</h3>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-obsidian/50">مدة البرنامج</dt>
                  <dd className="font-semibold text-obsidian">{durationLabel}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-obsidian/50">السعر للفرد</dt>
                  <dd className="price-figure font-semibold text-obsidian">{formatEGP(unitPrice)}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-obsidian/10 pt-3">
                  <dt className="text-obsidian/50">العربون المطلوب</dt>
                  <dd className="price-figure font-bold text-crimson">
                    {formatEGP(program.deposit_amount)}
                  </dd>
                </div>
              </dl>

              <a href="#checkout" className="btn-primary mt-6 w-full py-3">
                احجز وادفع العربون
                <ArrowLeft size={16} />
              </a>
              <p className="mt-3 text-center text-[11px] leading-6 text-obsidian/45">
                تأكيد فوري للطلب، وتثبيت الحجز بعد مراجعة الإيصال.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section id="checkout" className="scroll-mt-24 bg-white py-14">
        <div className="page-shell">
          <div className="mb-8 flex items-center gap-3">
            <span className="h-px flex-1 bg-obsidian/10" />
            <h2 className="text-xl font-semibold text-obsidian">إتمام الحجز ودفع العربون</h2>
            <span className="h-px flex-1 bg-obsidian/10" />
          </div>

          <DepositCheckoutForm item={checkoutItem} settings={settings} />
        </div>
      </section>
    </div>
  );
}
