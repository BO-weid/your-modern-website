
-- ============================================================================
-- A.1.2 — Snapshots, colonnes manquantes, fonction backfill réelle
-- ============================================================================

-- 1) SNAPSHOTS (backup intégral pour rollback)
CREATE TABLE IF NOT EXISTS public.crm_talents_backup_20260513 AS
  SELECT * FROM public.crm_talents;

CREATE TABLE IF NOT EXISTS public.contacts_backup_20260513 AS
  SELECT * FROM public.contacts;

-- Verrouille les backups en lecture seule
ALTER TABLE public.crm_talents_backup_20260513 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts_backup_20260513 ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read crm_talents_backup_20260513"
  ON public.crm_talents_backup_20260513 FOR SELECT USING (is_admin());
CREATE POLICY "Admins read contacts_backup_20260513"
  ON public.contacts_backup_20260513 FOR SELECT USING (is_admin());

COMMENT ON TABLE public.crm_talents_backup_20260513 IS
  'Snapshot pré-backfill du 2026-05-13. Ne pas modifier. Conserver minimum 90 jours.';
COMMENT ON TABLE public.contacts_backup_20260513 IS
  'Snapshot pré-backfill du 2026-05-13. Ne pas modifier. Conserver minimum 90 jours.';

-- 2) NOUVELLES COLONNES sur contacts
ALTER TABLE public.contacts
  ADD COLUMN IF NOT EXISTS artiste_ou_sportif    text,
  ADD COLUMN IF NOT EXISTS nature_lead           text,
  ADD COLUMN IF NOT EXISTS original_created_at   timestamptz,
  ADD COLUMN IF NOT EXISTS backfill_executed_at  timestamptz;

COMMENT ON COLUMN public.contacts.original_created_at IS
  'Date de création originale du talent source si contact issu d''un backfill';
COMMENT ON COLUMN public.contacts.backfill_executed_at IS
  'Timestamp d''exécution du backfill ayant créé/enrichi ce contact';

-- 3) NOUVELLE COLONNE sur crm_talents pour flag qualité
ALTER TABLE public.crm_talents
  ADD COLUMN IF NOT EXISTS data_quality_issue text;

COMMENT ON COLUMN public.crm_talents.data_quality_issue IS
  'Flag qualité données : missing_email, invalid_email, duplicate_internal. NULL = OK.';

CREATE INDEX IF NOT EXISTS idx_crm_talents_data_quality_issue
  ON public.crm_talents(data_quality_issue) WHERE data_quality_issue IS NOT NULL;

-- 4) FONCTION DE BACKFILL RÉELLE
CREATE OR REPLACE FUNCTION public.backfill_talents_real()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email_regex      text := '^[^@\s]+@[^@\s]+\.[^@\s]+$';
  v_now              timestamptz := now();
  v_total            int := 0;
  v_linked_existing  int := 0;
  v_created_new      int := 0;
  v_skipped          int := 0;
  v_no_email         int := 0;
  v_invalid_email    int := 0;
  v_dup_contact      int := 0;
  v_dup_talent_email int := 0;
  v_seen_emails_to_contact jsonb := '{}'::jsonb;  -- norm_email -> contact_id (pour bucket création)
  r                  record;
  v_match_ids        uuid[];
  v_chosen_id        uuid;
  v_match_count      int;
  v_norm_email       text;
  v_existing_contact contacts%ROWTYPE;
  v_new_contact_id   uuid;
BEGIN
  -- Reset des logs réels (on garde les dry_run pour comparaison)
  DELETE FROM public.backfill_talents_log WHERE dry_run = false;

  FOR r IN
    SELECT id, email, prenom, nom, telephone, contact_id,
           niveau_etudes, discipline, artiste_ou_sportif, nature_lead, created_at
    FROM public.crm_talents
    ORDER BY created_at ASC
  LOOP
    v_total := v_total + 1;

    -- (a) Déjà lié → skip
    IF r.contact_id IS NOT NULL THEN
      v_skipped := v_skipped + 1;
      INSERT INTO public.backfill_talents_log (talent_id, talent_email, action, contact_id, dry_run)
      VALUES (r.id, r.email, 'skipped_already_linked', r.contact_id, false);
      CONTINUE;
    END IF;

    -- (b) Email manquant → flag + skip
    IF r.email IS NULL OR btrim(r.email) = '' THEN
      v_no_email := v_no_email + 1;
      UPDATE public.crm_talents SET data_quality_issue = 'missing_email' WHERE id = r.id;
      INSERT INTO public.backfill_talents_log (talent_id, talent_email, action, error_message, dry_run)
      VALUES (r.id, r.email, 'error_no_email', 'Email manquant — flag missing_email posé', false);
      CONTINUE;
    END IF;

    v_norm_email := lower(btrim(r.email));

    -- (c) Email invalide → flag + skip
    IF r.email !~* v_email_regex THEN
      v_invalid_email := v_invalid_email + 1;
      UPDATE public.crm_talents SET data_quality_issue = 'invalid_email' WHERE id = r.id;
      INSERT INTO public.backfill_talents_log (talent_id, talent_email, action, error_message, dry_run)
      VALUES (r.id, r.email, 'error_invalid_email', 'Format email invalide — flag invalid_email posé', false);
      CONTINUE;
    END IF;

    -- (d) Duplicate interne (même email déjà vu dans cette boucle)
    IF v_seen_emails_to_contact ? v_norm_email THEN
      v_dup_talent_email := v_dup_talent_email + 1;
      v_chosen_id := (v_seen_emails_to_contact ->> v_norm_email)::uuid;
      UPDATE public.crm_talents
        SET contact_id = v_chosen_id,
            data_quality_issue = COALESCE(data_quality_issue, 'duplicate_internal')
        WHERE id = r.id;
      INSERT INTO public.backfill_talents_log (talent_id, talent_email, action, contact_id, error_message, dry_run)
      VALUES (r.id, r.email, 'note_duplicate_talent_email', v_chosen_id,
              'Email dupliqué dans crm_talents — rattaché au même contact', false);
      CONTINUE;
    END IF;

    -- (e) Recherche match dans contacts
    SELECT array_agg(id ORDER BY created_at ASC) INTO v_match_ids
    FROM public.contacts WHERE lower(btrim(email)) = v_norm_email;

    v_match_count := COALESCE(array_length(v_match_ids, 1), 0);

    IF v_match_count >= 1 THEN
      v_chosen_id := v_match_ids[1];

      IF v_match_count > 1 THEN
        v_dup_contact := v_dup_contact + 1;
        INSERT INTO public.backfill_talents_log (talent_id, talent_email, action, contact_id, error_message, dry_run)
        VALUES (r.id, r.email, 'note_duplicate_contact_match', v_chosen_id,
                format('Talent %s matché avec contacts %s — rattaché au plus ancien : %s',
                       r.id, v_match_ids::text, v_chosen_id), false);
      END IF;

      -- Récupère le contact pour merge respectueux
      SELECT * INTO v_existing_contact FROM public.contacts WHERE id = v_chosen_id;

      -- Merge : ne remplace QUE si champ vide côté contact
      UPDATE public.contacts SET
        first_name             = COALESCE(NULLIF(btrim(first_name), ''), r.prenom),
        last_name              = COALESCE(NULLIF(btrim(last_name), ''), r.nom),
        phone                  = COALESCE(NULLIF(btrim(phone), ''), r.telephone),
        classe                 = COALESCE(NULLIF(btrim(classe), ''), r.niveau_etudes),
        discipline_artistique  = COALESCE(NULLIF(btrim(discipline_artistique), ''), r.discipline),
        artiste_ou_sportif     = COALESCE(NULLIF(btrim(artiste_ou_sportif), ''), r.artiste_ou_sportif),
        nature_lead            = COALESCE(NULLIF(btrim(nature_lead), ''), r.nature_lead),
        original_created_at    = COALESCE(original_created_at, r.created_at),
        backfill_executed_at   = COALESCE(backfill_executed_at, v_now),
        updated_at             = v_now
      WHERE id = v_chosen_id;

      UPDATE public.crm_talents SET contact_id = v_chosen_id WHERE id = r.id;

      v_linked_existing := v_linked_existing + 1;
      v_seen_emails_to_contact := v_seen_emails_to_contact || jsonb_build_object(v_norm_email, v_chosen_id::text);

      INSERT INTO public.backfill_talents_log (talent_id, talent_email, action, contact_id, dry_run)
      VALUES (r.id, r.email, 'linked_existing', v_chosen_id, false);
    ELSE
      -- (f) Création nouveau contact
      INSERT INTO public.contacts (
        first_name, last_name, email, phone,
        classe, discipline_artistique, artiste_ou_sportif, nature_lead,
        source, original_created_at, backfill_executed_at,
        status, created_at, updated_at
      ) VALUES (
        COALESCE(r.prenom, ''), COALESCE(r.nom, ''), v_norm_email, r.telephone,
        r.niveau_etudes, r.discipline, r.artiste_ou_sportif, r.nature_lead,
        'crm_talents_backfill', r.created_at, v_now,
        'new', v_now, v_now
      ) RETURNING id INTO v_new_contact_id;

      UPDATE public.crm_talents SET contact_id = v_new_contact_id WHERE id = r.id;

      v_created_new := v_created_new + 1;
      v_seen_emails_to_contact := v_seen_emails_to_contact || jsonb_build_object(v_norm_email, v_new_contact_id::text);

      INSERT INTO public.backfill_talents_log (talent_id, talent_email, action, contact_id, dry_run)
      VALUES (r.id, r.email, 'created_new', v_new_contact_id, false);
    END IF;
  END LOOP;

  RETURN jsonb_build_object(
    'executed_at', v_now,
    'total_talents', v_total,
    'skipped_already_linked', v_skipped,
    'linked_existing', v_linked_existing,
    'created_new', v_created_new,
    'errors_no_email', v_no_email,
    'errors_invalid_email', v_invalid_email,
    'notes_duplicate_contact_match', v_dup_contact,
    'notes_duplicate_talent_email', v_dup_talent_email,
    'check_sum_actions', v_skipped + v_linked_existing + v_created_new + v_no_email + v_invalid_email + v_dup_talent_email,
    'expected_total', v_total
  );
END;
$$;
