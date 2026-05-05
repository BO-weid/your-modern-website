-- 1. Normaliser les données existantes
UPDATE public.crm_talents
SET artiste_ou_sportif = CASE lower(trim(artiste_ou_sportif))
  WHEN 'sportif' THEN 'Sportif'
  WHEN 'artiste' THEN 'Artiste'
  WHEN 'autre' THEN 'Autre'
  ELSE artiste_ou_sportif
END
WHERE artiste_ou_sportif IS NOT NULL
  AND artiste_ou_sportif <> CASE lower(trim(artiste_ou_sportif))
    WHEN 'sportif' THEN 'Sportif'
    WHEN 'artiste' THEN 'Artiste'
    WHEN 'autre' THEN 'Autre'
    ELSE artiste_ou_sportif
  END;

UPDATE public.crm_talents
SET artiste_sportif = CASE lower(trim(artiste_sportif))
  WHEN 'sportif' THEN 'Sportif'
  WHEN 'artiste' THEN 'Artiste'
  WHEN 'autre' THEN 'Autre'
  ELSE artiste_sportif
END
WHERE artiste_sportif IS NOT NULL
  AND artiste_sportif <> CASE lower(trim(artiste_sportif))
    WHEN 'sportif' THEN 'Sportif'
    WHEN 'artiste' THEN 'Artiste'
    WHEN 'autre' THEN 'Autre'
    ELSE artiste_sportif
  END;

-- 2. Étendre la fonction trigger existante pour normaliser aussi artiste_ou_sportif et artiste_sportif
CREATE OR REPLACE FUNCTION public.normalize_crm_talents_nature_lead()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.nature_lead IS NOT NULL THEN
    NEW.nature_lead := CASE lower(trim(NEW.nature_lead))
      WHEN 'entreprise' THEN 'Je suis une entreprise'
      WHEN 'candidat' THEN 'Je suis élève'
      WHEN 'autre' THEN 'Autre'
      ELSE NEW.nature_lead
    END;
  END IF;

  IF NEW.artiste_ou_sportif IS NOT NULL THEN
    NEW.artiste_ou_sportif := CASE lower(trim(NEW.artiste_ou_sportif))
      WHEN 'sportif' THEN 'Sportif'
      WHEN 'artiste' THEN 'Artiste'
      WHEN 'autre' THEN 'Autre'
      ELSE NEW.artiste_ou_sportif
    END;
  END IF;

  IF NEW.artiste_sportif IS NOT NULL THEN
    NEW.artiste_sportif := CASE lower(trim(NEW.artiste_sportif))
      WHEN 'sportif' THEN 'Sportif'
      WHEN 'artiste' THEN 'Artiste'
      WHEN 'autre' THEN 'Autre'
      ELSE NEW.artiste_sportif
    END;
  END IF;

  RETURN NEW;
END;
$function$;

-- 3. S'assurer que le trigger est bien attaché (il devrait déjà exister, mais on le sécurise)
DROP TRIGGER IF EXISTS trg_normalize_crm_talents_nature_lead ON public.crm_talents;
CREATE TRIGGER trg_normalize_crm_talents_nature_lead
BEFORE INSERT OR UPDATE ON public.crm_talents
FOR EACH ROW
EXECUTE FUNCTION public.normalize_crm_talents_nature_lead();