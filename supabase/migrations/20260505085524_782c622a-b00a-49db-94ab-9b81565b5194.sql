-- Normalize existing nature_lead values
UPDATE public.crm_talents SET nature_lead = 'Je suis une entreprise' WHERE nature_lead = 'entreprise';
UPDATE public.crm_talents SET nature_lead = 'Je suis élève' WHERE nature_lead = 'candidat';
UPDATE public.crm_talents SET nature_lead = 'Autre' WHERE nature_lead = 'autre';

-- Trigger to auto-normalize on insert/update
CREATE OR REPLACE FUNCTION public.normalize_crm_talents_nature_lead()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.nature_lead IS NOT NULL THEN
    NEW.nature_lead := CASE lower(trim(NEW.nature_lead))
      WHEN 'entreprise' THEN 'Je suis une entreprise'
      WHEN 'candidat' THEN 'Je suis élève'
      WHEN 'autre' THEN 'Autre'
      ELSE NEW.nature_lead
    END;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_normalize_crm_talents_nature_lead ON public.crm_talents;
CREATE TRIGGER trg_normalize_crm_talents_nature_lead
BEFORE INSERT OR UPDATE OF nature_lead ON public.crm_talents
FOR EACH ROW
EXECUTE FUNCTION public.normalize_crm_talents_nature_lead();