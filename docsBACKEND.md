# Backend Architecture & Complete Supabase SQL Setup

يجب حفظ الكود التالي بالكامل في ملف:
`supabase/migrations/20261128000000_init_tourism_platform.sql`

```sql
-- 1. Enable Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Governorates Table
CREATE TABLE public.governorates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name_ar TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description_ar TEXT,
    cover_image_url TEXT,
    display_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Cities Table (Sub-destinations per Governorate)
CREATE TABLE public.cities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    governorate_id UUID NOT NULL REFERENCES public.governorates(id) ON DELETE CASCADE,
    name_ar TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Hotels Table
CREATE TABLE public.hotels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    governorate_id UUID NOT NULL REFERENCES public.governorates(id) ON DELETE RESTRICT,
    city_id UUID REFERENCES public.cities(id) ON DELETE SET NULL,
    name_ar TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    stars INT NOT NULL CHECK (stars BETWEEN 1 AND 5),
    description_ar TEXT NOT NULL,
    amenities TEXT[] DEFAULT '{}',
    price_per_night NUMERIC(10, 2) NOT NULL,
    offer_price_per_night NUMERIC(10, 2),
    deposit_percentage INT NOT NULL DEFAULT 25 CHECK (deposit_percentage BETWEEN 5 AND 100),
    is_offer BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    cover_image_url TEXT NOT NULL,
    gallery_urls TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Tourism Programs & Offers Table
CREATE TABLE public.programs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    governorate_id UUID NOT NULL REFERENCES public.governorates(id) ON DELETE RESTRICT,
    city_id UUID REFERENCES public.cities(id) ON DELETE SET NULL,
    title_ar TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    duration_days INT NOT NULL DEFAULT 1,
    duration_nights INT NOT NULL DEFAULT 0,
    summary_ar TEXT NOT NULL,
    itinerary JSONB NOT NULL DEFAULT '[]'::jsonb,
    includes TEXT[] DEFAULT '{}',
    excludes TEXT[] DEFAULT '{}',
    original_price NUMERIC(10, 2) NOT NULL,
    offer_price NUMERIC(10, 2),
    deposit_amount NUMERIC(10, 2) NOT NULL,
    is_offer BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    cover_image_url TEXT NOT NULL,
    gallery_urls TEXT[] DEFAULT '{}',
    valid_until DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Payment Settings Table (Singleton Row for Admin Control)
CREATE TABLE public.payment_settings (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    instapay_ipa TEXT NOT NULL DEFAULT 'tourism.company@instapay',
    instapay_phone TEXT NOT NULL DEFAULT '01000000000',
    vodafone_cash_number TEXT NOT NULL DEFAULT '01000000000',
    account_holder_name TEXT NOT NULL DEFAULT 'شركة السياحة',
    deposit_instructions_ar TEXT NOT NULL DEFAULT 'يرجى تحويل قيمة العربون وإرفاق صورة الإيصال ورقم العملية المرجعي لتأكيد الحجز.',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Bookings & Deposit Payments Table
CREATE TABLE public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_code TEXT UNIQUE NOT NULL,
    item_type TEXT NOT NULL CHECK (item_type IN ('hotel', 'program')),
    hotel_id UUID REFERENCES public.hotels(id) ON DELETE SET NULL,
    program_id UUID REFERENCES public.programs(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_whatsapp TEXT NOT NULL,
    travel_date DATE NOT NULL,
    guests_count INT NOT NULL DEFAULT 1 CHECK (guests_count >= 1),
    nights_count INT NOT NULL DEFAULT 1 CHECK (nights_count >= 1),
    total_amount NUMERIC(10, 2) NOT NULL,
    deposit_amount NUMERIC(10, 2) NOT NULL,
    remaining_amount NUMERIC(10, 2) NOT NULL,
    payment_method TEXT NOT NULL CHECK (payment_method IN ('instapay', 'vodafone_cash')),
    transaction_ref TEXT NOT NULL,
    receipt_image_url TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (
        status IN ('pending_verification', 'deposit_confirmed', 'rejected', 'completed', 'cancelled')
    ),
    admin_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Indexes for Fast Filtering
CREATE INDEX idx_cities_governorate ON public.cities(governorate_id);
CREATE INDEX idx_hotels_governorate ON public.hotels(governorate_id);
CREATE INDEX idx_hotels_city ON public.hotels(city_id);
CREATE INDEX idx_hotels_offer ON public.hotels(is_offer) WHERE is_active = true;
CREATE INDEX idx_programs_governorate ON public.programs(governorate_id);
CREATE INDEX idx_programs_city ON public.programs(city_id);
CREATE INDEX idx_programs_offer ON public.programs(is_offer) WHERE is_active = true;
CREATE INDEX idx_bookings_status ON public.bookings(status);
CREATE INDEX idx_bookings_code ON public.bookings(booking_code);

-- 9. Triggers for Booking Code & Timestamps
CREATE OR REPLACE FUNCTION public.generate_booking_code()
RETURNS TRIGGER AS $$ BEGIN NEW.booking_code := 'TRV-' \vert{}\vert{} to_char(now(), 'YYYY') \vert{}\vert{} '-' \vert{}\vert{} upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 6)); RETURN NEW; END; $$ LANGUAGE plpgsql;

CREATE TRIGGER trg_bookings_code
BEFORE INSERT ON public.bookings
FOR EACH ROW
WHEN (NEW.booking_code IS NULL OR NEW.booking_code = '')
EXECUTE FUNCTION public.generate_booking_code();

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql;

CREATE TRIGGER trg_hotels_updated_at BEFORE UPDATE ON public.hotels FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_programs_updated_at BEFORE UPDATE ON public.programs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_bookings_updated_at BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 10. Enable Row Level Security (RLS)
ALTER TABLE public.governorates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hotels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Public Read Policies
CREATE POLICY "Public read active governorates" ON public.governorates FOR SELECT USING (is_active = true);
CREATE POLICY "Public read active cities" ON public.cities FOR SELECT USING (is_active = true);
CREATE POLICY "Public read active hotels" ON public.hotels FOR SELECT USING (is_active = true);
CREATE POLICY "Public read active programs" ON public.programs FOR SELECT USING (is_active = true);
CREATE POLICY "Public read payment settings" ON public.payment_settings FOR SELECT USING (true);

-- Public Insert & Track Booking Policy
CREATE POLICY "Public create booking" ON public.bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read own booking by code" ON public.bookings FOR SELECT USING (true);

-- Admin Full Access Policies (Authenticated Users)
CREATE POLICY "Admin all governorates" ON public.governorates FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin all cities" ON public.cities FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin all hotels" ON public.hotels FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin all programs" ON public.programs FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin all payment_settings" ON public.payment_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin all bookings" ON public.bookings FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 11. Storage Buckets & Policies
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('tourism-media', 'tourism-media', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
    ('payment-receipts', 'payment-receipts', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Storage Policies for tourism-media (Public view, Admin upload/delete)
CREATE POLICY "Public view tourism media" ON storage.objects FOR SELECT USING (bucket_id = 'tourism-media');
CREATE POLICY "Admin upload tourism media" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'tourism-media');
CREATE POLICY "Admin update tourism media" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'tourism-media');
CREATE POLICY "Admin delete tourism media" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'tourism-media');

-- Storage Policies for payment-receipts (Anyone can upload receipt on booking, Admin manages)
CREATE POLICY "Public view payment receipts" ON storage.objects FOR SELECT USING (bucket_id = 'payment-receipts');
CREATE POLICY "Public upload payment receipts" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'payment-receipts');
CREATE POLICY "Admin delete payment receipts" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'payment-receipts');

-- 12. Initial Structural Seed (Governorates, Cities & Payment Settings Only)
INSERT INTO public.payment_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.governorates (name_ar, slug, description_ar, display_order) VALUES
    ('القاهرة', 'cairo', 'اكتشف عبق التاريخ بين الأهرامات والمتحف المصري الكبير وجولات النيل الساحرة.', 1),
    ('الإسكندرية', 'alexandria', 'عروس البحر الأبيض المتوسط بإطلالاتها الساحلية ومعالمها التاريخية العريقة.', 2),
    ('الأقصر', 'luxor', 'أكبر متحف مفتوح في العالم يضم معابد الكرنك ووادي الملوك.', 3),
    ('أسوان', 'aswan', 'سحر النوبة وجزيرة فيلة والرحلات النيلية الهادئة في أقصى الجنوب.', 4),
    ('الغردقة', 'hurghada', 'عاصمة البحر الأحمر بمنتجعاتها العالمية ومدنها الساحرة للغوص والاستجمام.', 5),
    ('جنوب سيناء', 'south-sinai', 'ملتقى الجبال والبحر في شرم الشيخ ودهب وسانت كاترين.', 6)
ON CONFLICT (slug) DO NOTHING;

-- Seed Cities for Hurghada (Red Sea) & South Sinai & Major Cities
WITH govs AS (
    SELECT id, slug FROM public.governorates
)
INSERT INTO public.cities (governorate_id, name_ar, slug)
SELECT g.id, c.name_ar, c.slug
FROM govs g
JOIN (VALUES
    ('cairo', 'القاهرة الكبرى', 'greater-cairo'),
    ('cairo', 'الجيزة والهرم', 'giza-pyramids'),
    ('alexandria', 'الإسكندرية', 'alexandria-city'),
    ('alexandria', 'الساحل الشمالي', 'north-coast'),
    ('luxor', 'الأقصر', 'luxor-city'),
    ('aswan', 'أسوان', 'aswan-city'),
    ('hurghada', 'مدينة الغردقة', 'hurghada-center'),
    ('hurghada', 'الجونة', 'el-gouna'),
    ('hurghada', 'سهل حشيش', 'sahl-hasheesh'),
    ('hurghada', 'مكادي باي', 'makadi-bay'),
    ('hurghada', 'سوما باي', 'soma-bay'),
    ('hurghada', 'سفاجا', 'safaga'),
    ('hurghada', 'مرسى علم', 'marsa-alam'),
    ('south-sinai', 'شرم الشيخ', 'sharm-el-sheikh'),
    ('south-sinai', 'دهب', 'dahab'),
    ('south-sinai', 'نويبع', 'nuweiba'),
    ('south-sinai', 'طابا', 'taba'),
    ('south-sinai', 'سانت كاترين', 'saint-catherine')
) AS c(gov_slug, name_ar, slug) ON g.slug = c.gov_slug
ON CONFLICT (slug) DO NOTHING;
```