CREATE OR REPLACE VIEW public.contacts_prepa
WITH (security_invoker = true)
AS
SELECT * FROM public.contacts
WHERE id NOT IN (
  SELECT contact_id FROM public.crm_talents WHERE contact_id IS NOT NULL
);