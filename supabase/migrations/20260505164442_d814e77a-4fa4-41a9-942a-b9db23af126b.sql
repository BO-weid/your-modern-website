
-- Cleanup: remove duplicated message du candidat for existing Bulldozer leads
UPDATE public.crm_talents
SET commentaires = NULL
WHERE source ILIKE '%bulldozer%'
  AND commentaires IS NOT NULL
  AND commentaire_francois IS NOT NULL
  AND btrim(commentaires) = btrim(commentaire_francois);

-- Trigger to prevent future duplication on Bulldozer leads
CREATE OR REPLACE FUNCTION public.crm_talents_dedupe_bulldozer()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.source IS NOT NULL AND NEW.source ILIKE '%bulldozer%' THEN
    IF NEW.commentaires IS NOT NULL
       AND NEW.commentaire_francois IS NOT NULL
       AND btrim(NEW.commentaires) = btrim(NEW.commentaire_francois) THEN
      NEW.commentaires := NULL;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS crm_talents_dedupe_bulldozer_trg ON public.crm_talents;
CREATE TRIGGER crm_talents_dedupe_bulldozer_trg
BEFORE INSERT OR UPDATE ON public.crm_talents
FOR EACH ROW
EXECUTE FUNCTION public.crm_talents_dedupe_bulldozer();
