"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BadgePercent,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { AdminModal } from "@/components/admin/AdminModal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { createClient } from "@/lib/supabase/client";
import { formatEGP, toNumber } from "@/lib/format";
import { normalizeSlug } from "@/lib/slug";
import { parseItinerary } from "@/lib/itinerary";
import type { Program } from "@/lib/data";
import type { Json, TablesInsert } from "@/types/database.types";

type GovernorateOption = { id: string; name_ar: string };
type CityOption = { id: string; governorate_id: string; name_ar: string };

type ItineraryRow = { day: number; title: string; description: string };

type ProgramFormState = {
  title_ar: string;
  slug: string;
  governorate_id: string;
  city_id: string;
  duration_days: string;
  duration_nights: string;
  summary_ar: string;
  original_price: string;
  offer_price: string;
  deposit_amount: string;
  valid_until: string;
  is_offer: boolean;
  is_active: boolean;
  cover_image_url: string;
  gallery_urls: string[];
  includes: string;
  excludes: string;
  itinerary: ItineraryRow[];
};

const emptyForm: ProgramFormState = {
  title_ar: "",
  slug: "",
  governorate_id: "",
  city_id: "",
  duration_days: "1",
  duration_nights: "0",
  summary_ar: "",
  original_price: "",
  offer_price: "",
  deposit_amount: "",
  valid_until: "",
  is_offer: false,
  is_active: true,
  cover_image_url: "",
  gallery_urls: [],
  includes: "",
  excludes: "",
  itinerary: [],
};

function splitLines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function ProgramsManager() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [governorates, setGovernorates] = useState<GovernorateOption[]>([]);
  const [cities, setCities] = useState<CityOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProgramFormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Program | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();

    if (!supabase) {
      setLoading(false);
      setError("لم يتم ضبط اتصال Supabase.");
      return;
    }

    setLoading(true);

    const [programsResult, governoratesResult, citiesResult] = await Promise.all([
      supabase.from("programs").select("*").order("created_at", { ascending: false }),
      supabase.from("governorates").select("id, name_ar").order("display_order"),
      supabase.from("cities").select("id, governorate_id, name_ar").order("name_ar"),
    ]);

    setPrograms(programsResult.data ?? []);
    setGovernorates(governoratesResult.data ?? []);
    setCities(citiesResult.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!notice) {
      return;
    }

    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const governorateNames = useMemo(
    () => new Map(governorates.map((item) => [item.id, item.name_ar])),
    [governorates]
  );

  const cityNames = useMemo(() => new Map(cities.map((item) => [item.id, item.name_ar])), [cities]);

  const filteredCities = useMemo(
    () => cities.filter((city) => city.governorate_id === form.governorate_id),
    [cities, form.governorate_id]
  );

  const visiblePrograms = useMemo(() => {
    const term = query.trim();

    if (term.length === 0) {
      return programs;
    }

    return programs.filter((program) => program.title_ar.includes(term));
  }, [programs, query]);

  function openCreate() {
    setEditingId(null);
    setForm({ ...emptyForm, governorate_id: governorates[0]?.id ?? "" });
    setError(null);
    setModalOpen(true);
  }

  function openEdit(program: Program) {
    setEditingId(program.id);
    setForm({
      title_ar: program.title_ar,
      slug: program.slug,
      governorate_id: program.governorate_id,
      city_id: program.city_id ?? "",
      duration_days: String(program.duration_days),
      duration_nights: String(program.duration_nights),
      summary_ar: program.summary_ar,
      original_price: String(toNumber(program.original_price)),
      offer_price: program.offer_price === null ? "" : String(toNumber(program.offer_price)),
      deposit_amount: String(toNumber(program.deposit_amount)),
      valid_until: program.valid_until ?? "",
      is_offer: program.is_offer,
      is_active: program.is_active,
      cover_image_url: program.cover_image_url,
      gallery_urls: program.gallery_urls ?? [],
      includes: (program.includes ?? []).join("\n"),
      excludes: (program.excludes ?? []).join("\n"),
      itinerary: parseItinerary(program.itinerary),
    });
    setError(null);
    setModalOpen(true);
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (form.title_ar.trim().length < 3) {
      setError("عنوان البرنامج مطلوب.");
      return;
    }

    const slug = normalizeSlug(form.slug || form.title_ar);

    if (slug.length < 2) {
      setError("الرابط (slug) مطلوب بالحروف الإنجليزية.");
      return;
    }

    if (!form.governorate_id) {
      setError("يرجى اختيار المحافظة.");
      return;
    }

    if (form.summary_ar.trim().length < 10) {
      setError("يرجى إدخال وصف مختصر للبرنامج.");
      return;
    }

    if (toNumber(form.original_price) <= 0 || toNumber(form.deposit_amount) <= 0) {
      setError("السعر الأصلي وقيمة العربون مطلوبان.");
      return;
    }

    if (!form.cover_image_url) {
      setError("يرجى رفع صورة الغلاف.");
      return;
    }

    const supabase = createClient();

    if (!supabase) {
      setError("لم يتم ضبط اتصال Supabase.");
      return;
    }

    const payload: TablesInsert<"programs"> = {
      title_ar: form.title_ar.trim(),
      slug,
      governorate_id: form.governorate_id,
      city_id: form.city_id || null,
      duration_days: Math.max(1, Number(form.duration_days) || 1),
      duration_nights: Math.max(0, Number(form.duration_nights) || 0),
      summary_ar: form.summary_ar.trim(),
      itinerary: form.itinerary
        .filter((row) => row.title.trim().length > 0 || row.description.trim().length > 0)
        .map((row, index) => ({
          day: Number(row.day) || index + 1,
          title: row.title.trim(),
          description: row.description.trim(),
        })) as Json,
      includes: splitLines(form.includes),
      excludes: splitLines(form.excludes),
      original_price: toNumber(form.original_price),
      offer_price: form.offer_price.trim().length > 0 ? toNumber(form.offer_price) : null,
      deposit_amount: toNumber(form.deposit_amount),
      is_offer: form.is_offer,
      is_active: form.is_active,
      cover_image_url: form.cover_image_url,
      gallery_urls: form.gallery_urls,
      valid_until: form.valid_until || null,
    };

    setSaving(true);

    const result = editingId
      ? await supabase.from("programs").update(payload).eq("id", editingId)
      : await supabase.from("programs").insert(payload);

    setSaving(false);

    if (result.error) {
      setError(
        result.error.code === "23505"
          ? "الرابط (slug) مستخدم بالفعل. اختر رابطاً آخر."
          : result.error.message
      );
      return;
    }

    setModalOpen(false);
    setNotice(editingId ? "تم تحديث البرنامج." : "تم إضافة البرنامج.");
    await load();
  }

  async function toggleField(program: Program, field: "is_offer" | "is_active") {
    const supabase = createClient();

    if (!supabase) {
      return;
    }

    setBusyId(program.id);
    const nextValue = !program[field];
    const patch = field === "is_offer" ? { is_offer: nextValue } : { is_active: nextValue };

    const { error: updateError } = await supabase
      .from("programs")
      .update(patch)
      .eq("id", program.id);

    setBusyId(null);

    if (updateError) {
      setNotice("تعذر تحديث حالة البرنامج.");
      return;
    }

    setPrograms((current) =>
      current.map((item) => (item.id === program.id ? { ...item, [field]: nextValue } : item))
    );
  }

  async function handleDelete() {
    if (!deleteTarget) {
      return;
    }

    const supabase = createClient();

    if (!supabase) {
      return;
    }

    setDeleting(true);
    const { error: deleteError } = await supabase
      .from("programs")
      .delete()
      .eq("id", deleteTarget.id);
    setDeleting(false);

    if (deleteError) {
      setNotice("تعذر حذف البرنامج. قد يكون مرتبطاً بحجز قائم.");
      setDeleteTarget(null);
      return;
    }

    setDeleteTarget(null);
    setNotice("تم حذف البرنامج.");
    await load();
  }

  function updateItinerary(index: number, patch: Partial<ItineraryRow>) {
    setForm((current) => ({
      ...current,
      itinerary: current.itinerary.map((row, rowIndex) =>
        rowIndex === index ? { ...row, ...patch } : row
      ),
    }));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">المحتوى</p>
          <h1 className="mt-2 text-2xl font-bold text-obsidian">البرامج والعروض</h1>
          <p className="mt-2 text-sm text-obsidian/50">
            أضف البرامج السياحية، وارفع صورها، وتحكم في ظهورها ضمن العروض.
          </p>
        </div>

        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus size={16} />
          برنامج جديد
        </button>
      </div>

      {notice ? (
        <div className="rounded-lg border border-gold/40 bg-gold/10 px-4 py-3 text-xs font-medium text-gold-deep">
          {notice}
        </div>
      ) : null}

      <div className="rounded-xl border border-obsidian/10 bg-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-obsidian/10 p-4">
          <div className="relative w-full sm:w-72">
            <Search size={15} className="pointer-events-none absolute right-3 top-3 text-obsidian/35" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="بحث باسم البرنامج"
              className="field-input pr-9"
            />
          </div>
          <span className="price-figure text-xs text-obsidian/45">
            {visiblePrograms.length} برنامج
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-obsidian/50">
            <Loader2 size={17} className="animate-spin" />
            جارٍ التحميل…
          </div>
        ) : visiblePrograms.length === 0 ? (
          <div className="py-16 text-center">
            <BadgePercent size={26} className="mx-auto text-obsidian/20" />
            <p className="mt-3 text-sm text-obsidian/55">لا توجد برامج مطابقة.</p>
            <button type="button" onClick={openCreate} className="btn-outline mt-5">
              إضافة أول برنامج
            </button>
          </div>
        ) : (
          <div className="divide-y divide-obsidian/5">
            {visiblePrograms.map((program) => (
              <div
                key={program.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div
                    className="h-16 w-20 shrink-0 rounded-lg border border-obsidian/10 bg-ivory bg-cover bg-center"
                    style={{ backgroundImage: `url(${program.cover_image_url})` }}
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-obsidian">
                        {program.title_ar}
                      </p>
                      {program.is_offer ? (
                        <span className="rounded bg-crimson/10 px-1.5 py-0.5 text-[10px] font-semibold text-crimson">
                          عرض
                        </span>
                      ) : null}
                      {!program.is_active ? (
                        <span className="rounded bg-obsidian/10 px-1.5 py-0.5 text-[10px] font-semibold text-obsidian/50">
                          مخفي
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-obsidian/45">
                      {governorateNames.get(program.governorate_id) ?? "—"}
                      {program.city_id ? ` · ${cityNames.get(program.city_id) ?? ""}` : ""}
                    </p>
                    <p className="price-figure mt-1 text-xs text-obsidian/60">
                      {formatEGP(program.original_price)}
                      {program.offer_price ? ` ← ${formatEGP(program.offer_price)}` : ""}
                      {` · عربون ${formatEGP(program.deposit_amount)}`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleField(program, "is_offer")}
                    disabled={busyId === program.id}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      program.is_offer
                        ? "border-gold/50 bg-gold/10 text-gold-deep"
                        : "border-obsidian/15 text-obsidian/55 hover:border-obsidian/35"
                    }`}
                  >
                    <BadgePercent size={13} />
                    {program.is_offer ? "عرض مفعل" : "تفعيل العرض"}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleField(program, "is_active")}
                    disabled={busyId === program.id}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      program.is_active
                        ? "border-obsidian/15 text-obsidian/55 hover:border-obsidian/35"
                        : "border-crimson/30 bg-crimson/5 text-crimson"
                    }`}
                  >
                    {program.is_active ? <Eye size={13} /> : <EyeOff size={13} />}
                    {program.is_active ? "ظاهر" : "مخفي"}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEdit(program)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-obsidian/15 text-obsidian/60 transition hover:border-obsidian/35 hover:text-obsidian"
                    aria-label="تعديل"
                  >
                    <Pencil size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(program)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-crimson/25 text-crimson transition hover:bg-crimson/5"
                    aria-label="حذف"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "تعديل البرنامج" : "برنامج سياحي جديد"}
        description="البيانات تُحفظ مباشرة في Supabase وتظهر في الموقع فور التفعيل."
        wide
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="program-title" className="field-label">
                عنوان البرنامج
              </label>
              <input
                id="program-title"
                type="text"
                value={form.title_ar}
                onChange={(event) => setForm({ ...form, title_ar: event.target.value })}
                className="field-input"
                required
              />
            </div>

            <div>
              <label htmlFor="program-slug" className="field-label">
                الرابط (slug)
              </label>
              <input
                id="program-slug"
                type="text"
                value={form.slug}
                onChange={(event) => setForm({ ...form, slug: event.target.value })}
                placeholder="hurghada-diving-4-days"
                className="field-input"
                dir="ltr"
                required
              />
            </div>

            <div>
              <label htmlFor="program-governorate" className="field-label">
                المحافظة
              </label>
              <select
                id="program-governorate"
                value={form.governorate_id}
                onChange={(event) =>
                  setForm({ ...form, governorate_id: event.target.value, city_id: "" })
                }
                className="field-input"
                required
              >
                <option value="">اختر المحافظة</option>
                {governorates.map((governorate) => (
                  <option key={governorate.id} value={governorate.id}>
                    {governorate.name_ar}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="program-city" className="field-label">
                المدينة
              </label>
              <select
                id="program-city"
                value={form.city_id}
                onChange={(event) => setForm({ ...form, city_id: event.target.value })}
                className="field-input"
                disabled={filteredCities.length === 0}
              >
                <option value="">بدون مدينة محددة</option>
                {filteredCities.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name_ar}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="program-days" className="field-label">
                عدد الأيام
              </label>
              <input
                id="program-days"
                type="number"
                min={1}
                value={form.duration_days}
                onChange={(event) => setForm({ ...form, duration_days: event.target.value })}
                className="field-input price-figure"
              />
            </div>

            <div>
              <label htmlFor="program-nights" className="field-label">
                عدد الليالي
              </label>
              <input
                id="program-nights"
                type="number"
                min={0}
                value={form.duration_nights}
                onChange={(event) => setForm({ ...form, duration_nights: event.target.value })}
                className="field-input price-figure"
              />
            </div>
          </div>

          <div>
            <label htmlFor="program-summary" className="field-label">
              وصف مختصر
            </label>
            <textarea
              id="program-summary"
              value={form.summary_ar}
              onChange={(event) => setForm({ ...form, summary_ar: event.target.value })}
              rows={3}
              className="field-input resize-y"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="program-original" className="field-label">
                السعر الأصلي للفرد
              </label>
              <input
                id="program-original"
                type="number"
                min={0}
                step="0.01"
                value={form.original_price}
                onChange={(event) => setForm({ ...form, original_price: event.target.value })}
                className="field-input price-figure"
                required
              />
            </div>

            <div>
              <label htmlFor="program-offer" className="field-label">
                سعر العرض
              </label>
              <input
                id="program-offer"
                type="number"
                min={0}
                step="0.01"
                value={form.offer_price}
                onChange={(event) => setForm({ ...form, offer_price: event.target.value })}
                className="field-input price-figure"
                placeholder="اختياري"
              />
            </div>

            <div>
              <label htmlFor="program-deposit" className="field-label">
                قيمة العربون
              </label>
              <input
                id="program-deposit"
                type="number"
                min={0}
                step="0.01"
                value={form.deposit_amount}
                onChange={(event) => setForm({ ...form, deposit_amount: event.target.value })}
                className="field-input price-figure"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="program-valid" className="field-label">
                صالح حتى
              </label>
              <input
                id="program-valid"
                type="date"
                value={form.valid_until}
                onChange={(event) => setForm({ ...form, valid_until: event.target.value })}
                className="field-input price-figure"
              />
            </div>

            <div className="flex items-end gap-6 pb-1">
              <label className="flex items-center gap-2 text-sm text-obsidian/70">
                <input
                  type="checkbox"
                  checked={form.is_offer}
                  onChange={(event) => setForm({ ...form, is_offer: event.target.checked })}
                  className="h-4 w-4 rounded border-obsidian/25 text-gold focus:ring-gold"
                />
                عرض مفعل
              </label>
              <label className="flex items-center gap-2 text-sm text-obsidian/70">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(event) => setForm({ ...form, is_active: event.target.checked })}
                  className="h-4 w-4 rounded border-obsidian/25 text-gold focus:ring-gold"
                />
                ظاهر في الموقع
              </label>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <ImageUploader
              bucket="tourism-media"
              folder="programs"
              value={form.cover_image_url}
              onChange={(url) => setForm({ ...form, cover_image_url: url ?? "" })}
              label="صورة الغلاف"
              hint="تظهر في البطاقات وصفحة البرنامج"
            />

            <div>
              <ImageUploader
                key={form.gallery_urls.length}
                bucket="tourism-media"
                folder="programs/gallery"
                value={null}
                onChange={(url) => {
                  if (url) {
                    setForm((current) => ({
                      ...current,
                      gallery_urls: [...current.gallery_urls, url],
                    }));
                  }
                }}
                label="إضافة صورة للمعرض"
                hint="يمكن إضافة عدة صور"
                compact
              />

              {form.gallery_urls.length > 0 ? (
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {form.gallery_urls.map((image) => (
                    <div key={image} className="relative aspect-square overflow-hidden rounded-md border border-obsidian/10">
                      <div
                        className="h-full w-full bg-cover bg-center"
                        style={{ backgroundImage: `url(${image})` }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            gallery_urls: current.gallery_urls.filter((item) => item !== image),
                          }))
                        }
                        className="absolute left-1 top-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-obsidian/75 text-white"
                        aria-label="إزالة الصورة"
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 flex items-center gap-1.5 text-[11px] text-obsidian/40">
                  <ImagePlus size={13} />
                  لا توجد صور إضافية بعد.
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="program-includes" className="field-label">
                يشمل البرنامج (سطر لكل عنصر)
              </label>
              <textarea
                id="program-includes"
                value={form.includes}
                onChange={(event) => setForm({ ...form, includes: event.target.value })}
                rows={4}
                className="field-input resize-y"
              />
            </div>

            <div>
              <label htmlFor="program-excludes" className="field-label">
                لا يشمل البرنامج (سطر لكل عنصر)
              </label>
              <textarea
                id="program-excludes"
                value={form.excludes}
                onChange={(event) => setForm({ ...form, excludes: event.target.value })}
                rows={4}
                className="field-input resize-y"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="field-label">خط السير اليومي</span>
              <button
                type="button"
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    itinerary: [
                      ...current.itinerary,
                      { day: current.itinerary.length + 1, title: "", description: "" },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-gold-deep"
              >
                <Plus size={13} />
                إضافة يوم
              </button>
            </div>

            {form.itinerary.length === 0 ? (
              <p className="rounded-lg border border-dashed border-obsidian/20 px-4 py-6 text-center text-xs text-obsidian/45">
                لم تُضف أياماً لخط السير بعد.
              </p>
            ) : (
              <div className="space-y-3">
                {form.itinerary.map((row, index) => (
                  <div key={index} className="rounded-lg border border-obsidian/10 p-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        value={row.day}
                        onChange={(event) =>
                          updateItinerary(index, { day: Number(event.target.value) || index + 1 })
                        }
                        className="field-input price-figure w-20"
                        aria-label="رقم اليوم"
                      />
                      <input
                        type="text"
                        value={row.title}
                        onChange={(event) => updateItinerary(index, { title: event.target.value })}
                        placeholder="عنوان اليوم"
                        className="field-input flex-1"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            itinerary: current.itinerary.filter((_, rowIndex) => rowIndex !== index),
                          }))
                        }
                        className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-crimson/25 text-crimson"
                        aria-label="حذف اليوم"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <textarea
                      value={row.description}
                      onChange={(event) => updateItinerary(index, { description: event.target.value })}
                      placeholder="تفاصيل اليوم"
                      rows={2}
                      className="field-input mt-2 resize-y"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {error ? (
            <p className="rounded-lg border border-crimson/25 bg-crimson/5 px-3 py-2.5 text-xs leading-6 text-crimson">
              {error}
            </p>
          ) : null}

          <div className="flex gap-3 border-t border-obsidian/10 pt-5">
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? "جارٍ الحفظ…" : "حفظ البرنامج"}
            </button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
              إلغاء
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="حذف البرنامج"
        message={`سيتم حذف "${deleteTarget?.title_ar ?? ""}" نهائياً. لا يمكن التراجع عن هذه الخطوة.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}
