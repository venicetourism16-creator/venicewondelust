import { createServerSupabase } from "@/lib/supabase/server";
import type { Tables } from "@/types/database.types";

export type Governorate = Tables<"governorates">;
export type City = Tables<"cities">;
export type Hotel = Tables<"hotels">;
export type Program = Tables<"programs">;
export type PaymentSettings = Tables<"payment_settings">;
export type Booking = Tables<"bookings">;

export type GovernorateWithCities = Governorate & { cities: City[] };

export async function getGovernorates(): Promise<Governorate[]> {
  const supabase = await createServerSupabase();

  if (!supabase) {
    return [];
  }

  const { data } = await supabase
    .from("governorates")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  return data ?? [];
}

export async function getCities(): Promise<City[]> {
  const supabase = await createServerSupabase();

  if (!supabase) {
    return [];
  }

  const { data } = await supabase
    .from("cities")
    .select("*")
    .eq("is_active", true)
    .order("name_ar", { ascending: true });

  return data ?? [];
}

export async function getGovernoratesWithCities(): Promise<GovernorateWithCities[]> {
  const [governorates, cities] = await Promise.all([getGovernorates(), getCities()]);

  return governorates.map((governorate) => ({
    ...governorate,
    cities: cities.filter((city) => city.governorate_id === governorate.id),
  }));
}

export async function getGovernorateBySlug(slug: string): Promise<Governorate | null> {
  const supabase = await createServerSupabase();

  if (!supabase) {
    return null;
  }

  const { data } = await supabase
    .from("governorates")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  return data;
}

export async function getHotelsByGovernorate(governorateId: string): Promise<Hotel[]> {
  const supabase = await createServerSupabase();

  if (!supabase) {
    return [];
  }

  const { data } = await supabase
    .from("hotels")
    .select("*")
    .eq("governorate_id", governorateId)
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  return data ?? [];
}

export async function getProgramsByGovernorate(governorateId: string): Promise<Program[]> {
  const supabase = await createServerSupabase();

  if (!supabase) {
    return [];
  }

  const { data } = await supabase
    .from("programs")
    .select("*")
    .eq("governorate_id", governorateId)
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  return data ?? [];
}

export async function getOfferHotels(): Promise<Hotel[]> {
  const supabase = await createServerSupabase();

  if (!supabase) {
    return [];
  }

  const { data } = await supabase
    .from("hotels")
    .select("*")
    .eq("is_active", true)
    .eq("is_offer", true)
    .order("created_at", { ascending: false });

  return data ?? [];
}

export async function getOfferPrograms(): Promise<Program[]> {
  const supabase = await createServerSupabase();

  if (!supabase) {
    return [];
  }

  const { data } = await supabase
    .from("programs")
    .select("*")
    .eq("is_active", true)
    .eq("is_offer", true)
    .order("created_at", { ascending: false });

  return data ?? [];
}

export async function getHotelBySlug(slug: string): Promise<Hotel | null> {
  const supabase = await createServerSupabase();

  if (!supabase) {
    return null;
  }

  const { data } = await supabase
    .from("hotels")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  return data;
}

export async function getProgramBySlug(slug: string): Promise<Program | null> {
  const supabase = await createServerSupabase();

  if (!supabase) {
    return null;
  }

  const { data } = await supabase
    .from("programs")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  return data;
}

export async function getPaymentSettings(): Promise<PaymentSettings | null> {
  const supabase = await createServerSupabase();

  if (!supabase) {
    return null;
  }

  const { data } = await supabase
    .from("payment_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  return data;
}

export async function getCityById(id: string | null): Promise<City | null> {
  if (!id) {
    return null;
  }

  const supabase = await createServerSupabase();

  if (!supabase) {
    return null;
  }

  const { data } = await supabase.from("cities").select("*").eq("id", id).maybeSingle();

  return data;
}

export async function getGovernorateById(id: string): Promise<Governorate | null> {
  const supabase = await createServerSupabase();

  if (!supabase) {
    return null;
  }

  const { data } = await supabase
    .from("governorates")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return data;
}
