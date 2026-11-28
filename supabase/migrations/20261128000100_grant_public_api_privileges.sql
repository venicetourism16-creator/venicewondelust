GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON TABLE
    public.governorates,
    public.cities,
    public.hotels,
    public.programs,
    public.payment_settings
TO anon;

GRANT SELECT, INSERT ON TABLE public.bookings TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    public.governorates,
    public.cities,
    public.hotels,
    public.programs,
    public.payment_settings,
    public.bookings
TO authenticated;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
