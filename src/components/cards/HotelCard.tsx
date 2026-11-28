import Link from "next/link";
import { ArrowLeft, MapPin, MoonStar } from "lucide-react";
import { CoverImage } from "@/components/ui/CoverImage";
import { StarRating } from "@/components/ui/StarRating";
import { discountPercent, formatEGP, toNumber } from "@/lib/format";
import type { Hotel } from "@/lib/data";

type HotelCardProps = {
  hotel: Hotel;
  cityName?: string | null;
};

export function HotelCard({ hotel, cityName }: HotelCardProps) {
  const basePrice = toNumber(hotel.price_per_night);
  const offerPrice = toNumber(hotel.offer_price_per_night);
  const hasOffer = hotel.is_offer && offerPrice > 0 && offerPrice < basePrice;
  const currentPrice = hasOffer ? offerPrice : basePrice;
  const discount = hasOffer ? discountPercent(basePrice, offerPrice) : 0;

  return (
    <Link
      href={`/booking/hotel/${hotel.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-obsidian/10 bg-white shadow-card transition hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-panel"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-charcoal">
        <CoverImage
          src={hotel.cover_image_url}
          alt={hotel.name_ar}
          sizes="(max-width: 768px) 100vw, 33vw"
          className="transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-obsidian/85 to-transparent" />

        <div className="absolute right-3 top-3 flex items-center gap-2">
          {hasOffer ? (
            <span className="rounded-md bg-crimson px-2 py-1 text-[11px] font-bold text-white">
              خصم {discount}%
            </span>
          ) : null}
          <span className="rounded-md bg-obsidian/80 px-2 py-1 text-[11px] font-semibold text-gold backdrop-blur">
            {hotel.stars} نجوم
          </span>
        </div>

        {cityName ? (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 text-xs font-medium text-white">
            <MapPin size={13} className="text-gold" />
            {cityName}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold leading-7 text-obsidian">{hotel.name_ar}</h3>
          <StarRating stars={hotel.stars} />
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-obsidian/55">{hotel.description_ar}</p>

        <div className="mt-5 flex items-end justify-between border-t border-obsidian/10 pt-4">
          <div>
            <p className="text-[11px] text-obsidian/45">سعر الليلة</p>
            <div className="flex items-baseline gap-2">
              <span className="price-figure text-lg font-bold text-obsidian">
                {formatEGP(currentPrice)}
              </span>
              {hasOffer ? (
                <span className="price-figure text-xs text-obsidian/40 line-through">
                  {formatEGP(basePrice)}
                </span>
              ) : null}
            </div>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold">
            <MoonStar size={13} />
            عربون {hotel.deposit_percentage}%
          </span>
        </div>

        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-crimson">
          تفاصيل الحجز
          <ArrowLeft size={14} className="transition group-hover:-translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
