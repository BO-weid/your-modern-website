-- Trigger: when an inscription_finale is inserted, find matching candidature by email and set inscription_finalisee=true
CREATE OR REPLACE FUNCTION public.mark_candidature_inscrite()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE candidatures
  SET inscription_finalisee = true, updated_at = now()
  WHERE contact_id IN (
    SELECT id FROM contacts WHERE lower(trim(email)) = lower(trim(NEW.email))
  )
  AND inscription_finalisee IS DISTINCT FROM true;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_inscription_finale_mark_candidature
AFTER INSERT ON inscriptions_finales
FOR EACH ROW
EXECUTE FUNCTION mark_candidature_inscrite();