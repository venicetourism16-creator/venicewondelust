"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, MapPinned, Search, Compass } from "lucide-react";

type SearchGovernorate = {
  id: string;
  name_ar: string;
  slug: string;
  cities: { id: string; name_ar: string; slug: string }[];
};

type SearchBarProps = {
  governorates: SearchGovernorate[];
};

export function SearchBar({ governorates }: SearchBarProps) {
  const router = useRouter();
  const [governorateSlug, setGovernorateSlug] = useState("");
  const [citySlug, setCitySlug] = useState("");
  const [serviceType, setServiceType] = useState<"hotels" | "programs">("hotels");

  const activeGovernorate = useMemo(
    () => governorates.find((governorate) => governorate.slug === governorateSlug) ?? null,
    [governorates, governorateSlug]
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!governorateSlug) {
      return;
    }

    const params = new URLSearchParams({ tab: serviceType });

    if (citySlug) {
      params.set("city", citySlug);
    }

    router.push(`/governorates/${governorateSlug}?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-xl border border-white/10 bg-white p-4 shadow-panel sm:grid-cols-2 sm:gap-4 sm:p-5 md:grid-cols-[1.2fr_1.2fr_1fr_auto] md:items-end md:p-6"
    >
      <div>
        <label htmlFor="search-governorate" className="field-label">
          المحافظة
        </label>
        <div className="relative">
          <MapPinned size={16} className="pointer-events-none absolute right-3 top-3.5 text-gold" />
          <select
            id="search-governorate"
            value={governorateSlug}
            onChange={(event) => {
              setGovernorateSlug(event.target.value);
              setCitySlug("");
            }}
            className="field-input pr-9"
          >
            <option value="">اختر المحافظة</option>
            {governorates.map((governorate) => (
              <option key={governorate.slug} value={governorate.slug}>
                {governorate.name_ar}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="search-city" className="field-label">
          المدينة
        </label>
        <select
          id="search-city"
          value={citySlug}
          onChange={(event) => setCitySlug(event.target.value)}
          className="field-input"
          disabled={!activeGovernorate || activeGovernorate.cities.length === 0}
        >
          <option value="">كل المدن</option>
          {activeGovernorate?.cities.map((city) => (
            <option key={city.slug} value={city.slug}>
              {city.name_ar}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="field-label">نوع الخدمة</span>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setServiceType("hotels")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-semibold transition ${
              serviceType === "hotels"
                ? "border-obsidian bg-obsidian text-white"
                : "border-obsidian/15 bg-white text-obsidian/60 hover:border-obsidian/40"
            }`}
          >
            <Building2 size={14} />
            فنادق
          </button>
          <button
            type="button"
            onClick={() => setServiceType("programs")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-semibold transition ${
              serviceType === "programs"
                ? "border-obsidian bg-obsidian text-white"
                : "border-obsidian/15 bg-white text-obsidian/60 hover:border-obsidian/40"
            }`}
          >
            <Compass size={14} />
            برامج
          </button>
        </div>
      </div>

      <button type="submit" className="btn-primary h-[42px] md:px-6" disabled={!governorateSlug}>
        <Search size={16} />
        ابحث
      </button>
    </form>
  );
}
