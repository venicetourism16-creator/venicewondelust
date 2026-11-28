import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, MapPin } from "lucide-react";
import { GovernorateTabs } from "@/components/governorates/GovernorateTabs";
import { CoverImage } from "@/components/ui/CoverImage";
import {
  getCities,
  getGovernorateBySlug,
  getHotelsByGovernorate,
  getProgramsByGovernorate,
} from "@/lib/data";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ city?: string; tab?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const governorate = await getGovernorateBySlug(slug);

  if (!governorate) {
    return { title: "المحافظة غير متوفرة" };
  }

  return {
    title: governorate.name_ar,
    description: governorate.description_ar ?? undefined,
  };
}

export default async function GovernoratePage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { city, tab } = await searchParams;
  const governorate = await getGovernorateBySlug(slug);

  if (!governorate) {
    notFound();
  }

  const [allCities, hotels, programs] = await Promise.all([
    getCities(),
    getHotelsByGovernorate(governorate.id),
    getProgramsByGovernorate(governorate.id),
  ]);

  const cities = allCities.filter((item) => item.governorate_id === governorate.id);
  const initialTab = tab === "programs" ? "programs" : "hotels";
  const initialCitySlug = cities.some((item) => item.slug === city) ? city : undefined;

  return (
    <>
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div className="absolute inset-0 opacity-40">
          <CoverImage
            src={governorate.cover_image_url}
            alt={governorate.name_ar}
            sizes="100vw"
            priority
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-l from-obsidian via-obsidian/85 to-obsidian/55" />

        <div className="page-shell relative py-16 sm:py-20">
          <nav className="flex items-center gap-1.5 text-xs text-white/50">
            <Link href="/" className="hover:text-white">
              الرئيسية
            </Link>
            <ChevronLeft size={13} />
            <span className="text-white/80">{governorate.name_ar}</span>
          </nav>

          <h1 className="mt-6 text-4xl font-bold">{governorate.name_ar}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-white/60">
            {governorate.description_ar ?? "وجهة سياحية مصرية"}
          </p>

          <div className="mt-8 flex flex-wrap gap-6 text-xs font-medium text-white/60">
            <span className="inline-flex items-center gap-2">
              <MapPin size={14} className="text-gold" />
              {cities.length} مدينة
            </span>
            <span>{hotels.length} فندق</span>
            <span>{programs.length} برنامج سياحي</span>
          </div>
        </div>
      </section>

      <section className="page-shell py-14">
        <GovernorateTabs
          cities={cities}
          hotels={hotels}
          programs={programs}
          initialCitySlug={initialCitySlug}
          initialTab={initialTab}
        />
      </section>
    </>
  );
}
