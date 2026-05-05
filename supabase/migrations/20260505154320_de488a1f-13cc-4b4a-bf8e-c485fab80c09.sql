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

  -- Auto-fill niveau_etudes from quelle_classe when missing
  IF (NEW.niveau_etudes IS NULL OR trim(NEW.niveau_etudes) = '') AND NEW.quelle_classe IS NOT NULL THEN
    NEW.niveau_etudes := CASE lower(trim(NEW.quelle_classe))
      WHEN 'seconde' THEN 'Seconde'
      WHEN 'premiere' THEN 'Première'
      WHEN 'première' THEN 'Première'
      WHEN 'terminale' THEN 'Terminale'
      WHEN 'post-bac' THEN 'Post-Bac'
      WHEN 'postbac' THEN 'Post-Bac'
      WHEN 'post bac' THEN 'Post-Bac'
      WHEN 'autre' THEN 'Autre'
      ELSE NEW.quelle_classe
    END;
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_normalize_crm_talents ON public.crm_talents;
CREATE TRIGGER trg_normalize_crm_talents
BEFORE INSERT OR UPDATE ON public.crm_talents
FOR EACH ROW EXECUTE FUNCTION public.normalize_crm_talents_nature_lead();