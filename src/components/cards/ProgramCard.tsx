import Link from "next/link";
import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";
import { CoverImage } from "@/components/ui/CoverImage";
import { discountPercent, formatEGP, toNumber } from "@/lib/format";
import type { Program } from "@/lib/data";

type ProgramCardProps = {
  program: Program;
  cityName?: string | null;
};

export function ProgramCard({ program, cityName }: ProgramCardProps) {
  const basePrice = toNumber(program.original_price);
  const offerPrice = toNumber(program.offer_price);
  const hasOffer = program.is_offer && offerPrice > 0 && offerPrice < basePrice;
  const currentPrice = hasOffer ? offerPrice : basePrice;
  const discount = hasOffer ? discountPercent(basePrice, offerPrice) : 0;

  const durationLabel =
    program.duration_nights > 0
      ? `${program.duration_days} أيام / ${program.duration_nights} ليالي`
      : `${program.duration_days} يوم`;

  return (
    <Link
      href={`/booking/program/${program.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-obsidian/10 bg-white shadow-card transition hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-panel"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-charcoal">
        <CoverImage
          src={program.cover_image_url}
          alt={program.title_ar}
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
            {durationLabel}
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
        <h3 className="text-base font-semibold leading-7 text-obsidian">{program.title_ar}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-obsidian/55">{program.summary_ar}</p>

        <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-obsidian/45">
          <CalendarDays size={13} />
          {durationLabel}
        </div>

        <div className="mt-5 flex items-end justify-between border-t border-obsidian/10 pt-4">
          <div>
            <p className="text-[11px] text-obsidian/45">السعر للفرد</p>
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

          <div className="text-left">
            <p className="text-[11px] text-obsidian/45">العربون</p>
            <p className="price-figure text-sm font-semibold text-gold">
              {formatEGP(program.deposit_amount)}
            </p>
          </div>
        </div>

        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-crimson">
          تفاصيل البرنامج
          <ArrowLeft size={14} className="transition group-hover:-translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
