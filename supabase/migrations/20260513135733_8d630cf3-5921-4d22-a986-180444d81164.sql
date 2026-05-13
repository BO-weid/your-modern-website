
-- Fonction de liaison automatique : reprend la logique du backfill, mais
-- pour UN seul talent (le NEW du trigger). Idempotente : ne fait rien si
-- contact_id est déjà posé et toujours valide.
CREATE OR REPLACE FUNCTION public.crm_talents_auto_link_contact()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email_regex text := '^[^@\s]+@[^@\s]+\.[^@\s]+$';
  v_norm_email  text;
  v_existing_id uuid;
  v_now         timestamptz := now();
BEGIN
  -- Si déjà lié à un contact qui existe encore, on laisse.
  IF NEW.contact_id IS NOT NULL THEN
    PERFORM 1 FROM public.contacts WHERE id = NEW.contact_id;
    IF FOUND THEN
      RETURN NEW;
    END IF;
    -- contact_id orphelin (contact supprimé) → on relink ci-dessous
    NEW.contact_id := NULL;
  END IF;

  -- Email manquant : on flag et on n'essaye pas de lier.
  IF NEW.email IS NULL OR btrim(NEW.email) = '' THEN
    NEW.data_quality_issue := COALESCE(NEW.data_quality_issue, 'missing_email');
    RETURN NEW;
  END IF;

  v_norm_email := lower(btrim(NEW.email));

  -- Email invalide : flag et stop.
  IF NEW.email !~* v_email_regex THEN
    NEW.data_quality_issue := COALESCE(NEW.data_quality_issue, 'invalid_email');
    RETURN NEW;
  END IF;

  -- Cherche un contact existant (le plus ancien si plusieurs).
  SELECT id INTO v_existing_id
  FROM public.contacts
  WHERE lower(btrim(email)) = v_norm_email
  ORDER BY created_at ASC
  LIMIT 1;

  IF v_existing_id IS NOT NULL THEN
    -- Merge respectueux : ne remplit que les champs vides côté contact.
    UPDATE public.contacts SET
      first_name             = COALESCE(NULLIF(btrim(first_name), ''), NEW.prenom),
      last_name              = COALESCE(NULLIF(btrim(last_name),  ''), NEW.nom),
      phone                  = COALESCE(NULLIF(btrim(phone),       ''), NEW.telephone),
      classe                 = COALESCE(NULLIF(btrim(classe),      ''), NEW.niveau_etudes),
      discipline_artistique  = COALESCE(NULLIF(btrim(discipline_artistique), ''), NEW.discipline),
      artiste_ou_sportif     = COALESCE(NULLIF(btrim(artiste_ou_sportif), ''),    NEW.artiste_ou_sportif),
      nature_lead            = COALESCE(NULLIF(btrim(nature_lead), ''), NEW.nature_lead),
      updated_at             = v_now
    WHERE id = v_existing_id;
    NEW.contact_id := v_existing_id;
  ELSE
    -- Création d'un nouveau contact avec les infos du talent.
    INSERT INTO public.contacts (
      first_name, last_name, email, phone,
      classe, discipline_artistique, artiste_ou_sportif, nature_lead,
      source, original_created_at, status, created_at, updated_at
    ) VALUES (
      COALESCE(NEW.prenom, ''), COALESCE(NEW.nom, ''),
      v_norm_email, NEW.telephone,
      NEW.niveau_etudes, NEW.discipline, NEW.artiste_ou_sportif, NEW.nature_lead,
      'crm_talents_auto', COALESCE(NEW.created_at, v_now), 'new', v_now, v_now
    )
    RETURNING id INTO v_existing_id;
    NEW.contact_id := v_existing_id;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_crm_talents_auto_link ON public.crm_talents;

CREATE TRIGGER trg_crm_talents_auto_link
BEFORE INSERT OR UPDATE OF email, contact_id
ON public.crm_talents
FOR EACH ROW
EXECUTE FUNCTION public.crm_talents_auto_link_contact();

-- Backfill ponctuel : lie tous les talents existants qui n'ont pas encore
-- de contact_id (notamment le lead "Test Tes" créé manuellement).
-- Réutilise le trigger via un UPDATE no-op qui le déclenche.
UPDATE public.crm_talents
SET email = email
WHERE contact_id IS NULL
  AND email IS NOT NULL
  AND btrim(email) <> '';
