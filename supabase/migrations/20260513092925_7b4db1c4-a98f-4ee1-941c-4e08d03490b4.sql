
-- =========================================================================
-- 1. Corrections sur les tables A.1
-- =========================================================================

-- 1a. email_unsubscribes : unique fonctionnel sur lower(email)
ALTER TABLE public.email_unsubscribes DROP CONSTRAINT IF EXISTS email_unsubscribes_email_key;
DROP INDEX IF EXISTS public.idx_unsub_email;
CREATE UNIQUE INDEX email_unsubscribes_email_lower_uniq
  ON public.email_unsubscribes (lower(email));

-- 1b. email_campaign_recipients.contact_id : nullable + FK SET NULL
ALTER TABLE public.email_campaign_recipients
  ALTER COLUMN contact_id DROP NOT NULL;

ALTER TABLE public.email_campaign_recipients
  ADD CONSTRAINT ecr_contact_id_fkey
  FOREIGN KEY (contact_id) REFERENCES public.contacts(id) ON DELETE SET NULL;

-- 1c. email_unsubscribes.contact_id : FK SET NULL
ALTER TABLE public.email_unsubscribes
  ADD CONSTRAINT eu_contact_id_fkey
  FOREIGN KEY (contact_id) REFERENCES public.contacts(id) ON DELETE SET NULL;

-- =========================================================================
-- 2. Colonnes additionnelles
-- =========================================================================
ALTER TABLE public.email_campaigns
  ADD COLUMN IF NOT EXISTS test_sent_at      timestamptz,
  ADD COLUMN IF NOT EXISTS unsubscribe_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS bounce_count      integer NOT NULL DEFAULT 0;

-- =========================================================================
-- 3. Backfill talents — table de log + fonction dry-run
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.backfill_talents_log (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  talent_id       uuid NOT NULL,
  talent_email    text,
  action          text NOT NULL CHECK (action IN (
                    'linked_existing','created_new','skipped_already_linked',
                    'error_no_email','error_invalid_email','error_other',
                    'note_duplicate_contact_match','note_duplicate_talent_email'
                  )),
  contact_id      uuid,
  error_message   text,
  dry_run         boolean NOT NULL DEFAULT true,
  executed_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_backfill_log_action ON public.backfill_talents_log(action);
CREATE INDEX IF NOT EXISTS idx_backfill_log_dry_run ON public.backfill_talents_log(dry_run);

ALTER TABLE public.backfill_talents_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read backfill_talents_log"
  ON public.backfill_talents_log FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins delete backfill_talents_log"
  ON public.backfill_talents_log FOR DELETE USING (public.is_admin());

CREATE POLICY "System insert backfill_talents_log"
  ON public.backfill_talents_log FOR INSERT WITH CHECK (true);

-- =========================================================================
-- Dry-run : simule sans rien écrire dans crm_talents/contacts
-- =========================================================================
CREATE OR REPLACE FUNCTION public.backfill_talents_dry_run()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email_regex      text := '^[^@\s]+@[^@\s]+\.[^@\s]+$';
  v_total            int  := 0;
  v_linked_existing  int  := 0;
  v_created_new      int  := 0;
  v_skipped          int  := 0;
  v_no_email         int  := 0;
  v_invalid_email    int  := 0;
  v_dup_contact      int  := 0;
  v_dup_talent_email int  := 0;
  v_seen_emails      text[] := ARRAY[]::text[];
  r                  record;
  v_match_id         uuid;
  v_match_count      int;
  v_norm_email       text;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: admin only';
  END IF;

  -- Vide les logs précédents en mode dry-run uniquement
  DELETE FROM public.backfill_talents_log WHERE dry_run = true;

  FOR r IN
    SELECT id, email, prenom, nom, telephone, contact_id
    FROM public.crm_talents
    ORDER BY created_at ASC
  LOOP
    v_total := v_total + 1;

    -- Cas 0 : déjà lié
    IF r.contact_id IS NOT NULL THEN
      v_skipped := v_skipped + 1;
      INSERT INTO public.backfill_talents_log
        (talent_id, talent_email, action, contact_id, dry_run)
      VALUES (r.id, r.email, 'skipped_already_linked', r.contact_id, true);
      CONTINUE;
    END IF;

    -- Cas 1 : pas d'email
    IF r.email IS NULL OR btrim(r.email) = '' THEN
      v_no_email := v_no_email + 1;
      INSERT INTO public.backfill_talents_log
        (talent_id, talent_email, action, error_message, dry_run)
      VALUES (r.id, r.email, 'error_no_email', 'Email manquant', true);
      CONTINUE;
    END IF;

    v_norm_email := lower(btrim(r.email));

    -- Cas 2 : email invalide
    IF r.email !~* v_email_regex THEN
      v_invalid_email := v_invalid_email + 1;
      INSERT INTO public.backfill_talents_log
        (talent_id, talent_email, action, error_message, dry_run)
      VALUES (r.id, r.email, 'error_invalid_email', 'Format email invalide', true);
      CONTINUE;
    END IF;

    -- Détection : un autre talent (orphelin) avec le même email a déjà été vu pendant ce dry-run
    IF v_norm_email = ANY(v_seen_emails) THEN
      v_dup_talent_email := v_dup_talent_email + 1;
      INSERT INTO public.backfill_talents_log
        (talent_id, talent_email, action, dry_run)
      VALUES (r.id, r.email, 'note_duplicate_talent_email', true);
    ELSE
      v_seen_emails := array_append(v_seen_emails, v_norm_email);
    END IF;

    -- Recherche d'un contact existant par lower(email)
    SELECT count(*), min(id)
      INTO v_match_count, v_match_id
    FROM public.contacts
    WHERE lower(btrim(email)) = v_norm_email;

    IF v_match_count >= 1 THEN
      -- On note les cas où plusieurs contacts matchent (on prendra le plus ancien)
      IF v_match_count > 1 THEN
        v_dup_contact := v_dup_contact + 1;
        INSERT INTO public.backfill_talents_log
          (talent_id, talent_email, action, contact_id, error_message, dry_run)
        VALUES (r.id, r.email, 'note_duplicate_contact_match', v_match_id,
                format('%s contacts matchent cet email — le plus ancien sera utilisé', v_match_count), true);
      END IF;

      -- Choix du plus ancien contact (created_at ASC)
      SELECT id INTO v_match_id
      FROM public.contacts
      WHERE lower(btrim(email)) = v_norm_email
      ORDER BY created_at ASC
      LIMIT 1;

      v_linked_existing := v_linked_existing + 1;
      INSERT INTO public.backfill_talents_log
        (talent_id, talent_email, action, contact_id, dry_run)
      VALUES (r.id, r.email, 'linked_existing', v_match_id, true);
    ELSE
      v_created_new := v_created_new + 1;
      INSERT INTO public.backfill_talents_log
        (talent_id, talent_email, action, dry_run)
      VALUES (r.id, r.email, 'created_new', true);
    END IF;
  END LOOP;

  RETURN jsonb_build_object(
    'total_talents',       v_total,
    'skipped_already_linked', v_skipped,
    'linked_existing',     v_linked_existing,
    'created_new',         v_created_new,
    'errors_no_email',     v_no_email,
    'errors_invalid_email', v_invalid_email,
    'notes_duplicate_contact_match', v_dup_contact,
    'notes_duplicate_talent_email',  v_dup_talent_email,
    'check_sum_actions', v_skipped + v_linked_existing + v_created_new + v_no_email + v_invalid_email,
    'expected_total', v_total
  );
END;
$$;
