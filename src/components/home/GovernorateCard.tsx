import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CoverImage } from "@/components/ui/CoverImage";
import type { GovernorateWithCities } from "@/lib/data";

type GovernorateCardProps = {
  governorate: GovernorateWithCities;
  index: number;
};

export function GovernorateCard({ governorate, index }: GovernorateCardProps) {
  return (
    <Link
      href={`/governorates/${governorate.slug}`}
      className="group relative flex min-h-[280px] flex-col justify-end overflow-hidden rounded-xl border border-white/10 bg-charcoal p-6"
    >
      <CoverImage
        src={governorate.cover_image_url}
        alt={governorate.name_ar}
        sizes="(max-width: 768px) 100vw, 33vw"
        className="opacity-70 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-90"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/45 to-obsidian/10" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-gold/60 to-transparent" />

      <span className="price-figure absolute left-6 top-5 text-5xl font-semibold text-white/15">
        {String(index + 1).padStart(2, "0")}
      </span>

      <div className="relative">
        <h3 className="text-xl font-semibold text-white">{governorate.name_ar}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-white/60">
          {governorate.description_ar ?? "وجهة سياحية مصرية"}
        </p>

        {governorate.cities.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {governorate.cities.slice(0, 4).map((city) => (
              <span
                key={city.id}
                className="rounded-md border border-white/15 bg-white/5 px-2 py-1 text-[10px] font-medium text-white/70"
              >
                {city.name_ar}
              </span>
            ))}
            {governorate.cities.length > 4 ? (
              <span className="rounded-md border border-gold/40 bg-gold/10 px-2 py-1 text-[10px] font-medium text-gold">
                +{governorate.cities.length - 4}
              </span>
            ) : null}
          </div>
        ) : null}

        <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-gold">
          استكشف الوجهة
          <ArrowLeft size={14} className="transition group-hover:-translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
