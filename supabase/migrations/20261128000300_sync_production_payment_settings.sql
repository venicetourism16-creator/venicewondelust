CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_payment_settings_updated_at ON public.payment_settings;
CREATE TRIGGER trg_payment_settings_updated_at
BEFORE UPDATE ON public.payment_settings
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

UPDATE public.payment_settings
SET
    instapay_phone = '01203099010',
    vodafone_cash_number = '01002893468',
    account_holder_name = 'محمود جمعه',
    updated_at = now()
WHERE id = 1;
