ALTER TABLE public.email_templates ADD COLUMN IF NOT EXISTS wrapper_variant text;
ALTER TABLE public.email_templates DROP CONSTRAINT IF EXISTS email_templates_wrapper_variant_check;
ALTER TABLE public.email_templates ADD CONSTRAINT email_templates_wrapper_variant_check CHECK (wrapper_variant IS NULL OR wrapper_variant IN ('prepa','talents'));