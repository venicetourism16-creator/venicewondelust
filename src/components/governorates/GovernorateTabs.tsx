"use client";

import { useEffect, useMemo, useState } from "react";
import { Building2, Compass } from "lucide-react";
import { HotelCard } from "@/components/cards/HotelCard";
import { ProgramCard } from "@/components/cards/ProgramCard";
import type { City, Hotel, Program } from "@/lib/data";

type TabKey = "hotels" | "programs";

type GovernorateTabsProps = {
  cities: City[];
  hotels: Hotel[];
  programs: Program[];
  initialCitySlug?: string;
  initialTab?: TabKey;
};

export function GovernorateTabs({
  cities,
  hotels,
  programs,
  initialCitySlug,
  initialTab = "hotels",
}: GovernorateTabsProps) {
  const [activeCity, setActiveCity] = useState(initialCitySlug ?? "all");
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set("tab", activeTab);

    if (activeCity === "all") {
      params.delete("city");
    } else {
      params.set("city", activeCity);
    }

    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }, [activeCity, activeTab]);

  const cityNames = useMemo(
    () => new Map(cities.map((city) => [city.id, city.name_ar])),
    [cities]
  );

  const selectedCityId = useMemo(
    () => cities.find((city) => city.slug === activeCity)?.id ?? null,
    [cities, activeCity]
  );

  const visibleHotels = useMemo(
    () => (selectedCityId ? hotels.filter((hotel) => hotel.city_id === selectedCityId) : hotels),
    [hotels, selectedCityId]
  );

  const visiblePrograms = useMemo(
    () =>
      selectedCityId
        ? programs.filter((program) => program.city_id === selectedCityId)
        : programs,
    [programs, selectedCityId]
  );

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-obsidian/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCity("all")}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
              activeCity === "all"
                ? "border-obsidian bg-obsidian text-white"
                : "border-obsidian/15 bg-white text-obsidian/60 hover:border-obsidian/40"
            }`}
          >
            كل المدن
          </button>
          {cities.map((city) => (
            <button
              key={city.id}
              type="button"
              onClick={() => setActiveCity(city.slug)}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                activeCity === city.slug
                  ? "border-obsidian bg-obsidian text-white"
                  : "border-obsidian/15 bg-white text-obsidian/60 hover:border-obsidian/40"
              }`}
            >
              {city.name_ar}
            </button>
          ))}
        </div>

        <div className="flex rounded-lg border border-obsidian/15 bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveTab("hotels")}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition ${
              activeTab === "hotels" ? "bg-obsidian text-white" : "text-obsidian/55"
            }`}
          >
            <Building2 size={14} />
            الفنادق
            <span className="price-figure rounded bg-white/15 px-1.5 py-0.5 text-[10px]">
              {visibleHotels.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("programs")}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition ${
              activeTab === "programs" ? "bg-obsidian text-white" : "text-obsidian/55"
            }`}
          >
            <Compass size={14} />
            البرامج
            <span className="price-figure rounded bg-white/15 px-1.5 py-0.5 text-[10px]">
              {visiblePrograms.length}
            </span>
          </button>
        </div>
      </div>

      <div className="mt-8">
        {activeTab === "hotels" ? (
          visibleHotels.length === 0 ? (
            <EmptyState
              title="لا توجد فنادق متاحة في هذا الاختيار"
              description="جرّب مدينة أخرى أو تصفح البرامج السياحية المتاحة في المحافظة."
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleHotels.map((hotel) => (
                <HotelCard
                  key={hotel.id}
                  hotel={hotel}
                  cityName={hotel.city_id ? cityNames.get(hotel.city_id) : null}
                />
              ))}
            </div>
          )
        ) : visiblePrograms.length === 0 ? (
          <EmptyState
            title="لا توجد برامج سياحية في هذا الاختيار"
            description="جرّب مدينة أخرى أو تصفح الفنادق المتاحة في المحافظة."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePrograms.map((program) => (
              <ProgramCard
                key={program.id}
                program={program}
                cityName={program.city_id ? cityNames.get(program.city_id) : null}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-xl border border-dashed border-obsidian/20 bg-white p-12 text-center">
      <p className="text-sm font-semibold text-obsidian/75">{title}</p>
      <p className="mt-2 text-sm text-obsidian/45">{description}</p>
    </div>
  );
}
