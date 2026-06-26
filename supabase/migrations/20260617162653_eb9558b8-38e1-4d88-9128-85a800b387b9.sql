ALTER TABLE public.email_campaigns ADD COLUMN IF NOT EXISTS wrapper_variant text;
ALTER TABLE public.email_campaigns DROP CONSTRAINT IF EXISTS email_campaigns_wrapper_variant_check;
ALTER TABLE public.email_campaigns ADD CONSTRAINT email_campaigns_wrapper_variant_check CHECK (wrapper_variant IS NULL OR wrapper_variant IN ('prepa','talents','talents_artiste'));
ALTER TABLE public.email_campaigns ADD COLUMN IF NOT EXISTS include_rdv_card boolean NOT NULL DEFAULT false;