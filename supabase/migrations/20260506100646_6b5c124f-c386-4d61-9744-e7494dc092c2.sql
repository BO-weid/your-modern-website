-- Consolidate duplicate artiste/sportif columns: keep artiste_ou_sportif, drop artiste_sportif
UPDATE public.crm_talents
SET artiste_ou_sportif = artiste_sportif
WHERE artiste_ou_sportif IS NULL AND artiste_sportif IS NOT NULL;

-- Drop trigger logic referencing artiste_sportif by recreating normalize function without it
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

ALTER TABLE public.crm_talents DROP COLUMN IF EXISTS artiste_sportif;