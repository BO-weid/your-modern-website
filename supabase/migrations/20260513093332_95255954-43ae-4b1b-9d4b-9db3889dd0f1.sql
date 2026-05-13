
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
  DELETE FROM public.backfill_talents_log WHERE dry_run = true;

  FOR r IN SELECT id, email, prenom, nom, telephone, contact_id FROM public.crm_talents ORDER BY created_at ASC
  LOOP
    v_total := v_total + 1;

    IF r.contact_id IS NOT NULL THEN
      v_skipped := v_skipped + 1;
      INSERT INTO public.backfill_talents_log (talent_id, talent_email, action, contact_id, dry_run)
      VALUES (r.id, r.email, 'skipped_already_linked', r.contact_id, true);
      CONTINUE;
    END IF;

    IF r.email IS NULL OR btrim(r.email) = '' THEN
      v_no_email := v_no_email + 1;
      INSERT INTO public.backfill_talents_log (talent_id, talent_email, action, error_message, dry_run)
      VALUES (r.id, r.email, 'error_no_email', 'Email manquant', true);
      CONTINUE;
    END IF;

    v_norm_email := lower(btrim(r.email));

    IF r.email !~* v_email_regex THEN
      v_invalid_email := v_invalid_email + 1;
      INSERT INTO public.backfill_talents_log (talent_id, talent_email, action, error_message, dry_run)
      VALUES (r.id, r.email, 'error_invalid_email', 'Format email invalide', true);
      CONTINUE;
    END IF;

    IF v_norm_email = ANY(v_seen_emails) THEN
      v_dup_talent_email := v_dup_talent_email + 1;
      INSERT INTO public.backfill_talents_log (talent_id, talent_email, action, dry_run)
      VALUES (r.id, r.email, 'note_duplicate_talent_email', true);
    ELSE
      v_seen_emails := array_append(v_seen_emails, v_norm_email);
    END IF;

    SELECT count(*), min(id) INTO v_match_count, v_match_id
    FROM public.contacts WHERE lower(btrim(email)) = v_norm_email;

    IF v_match_count >= 1 THEN
      IF v_match_count > 1 THEN
        v_dup_contact := v_dup_contact + 1;
        INSERT INTO public.backfill_talents_log (talent_id, talent_email, action, contact_id, error_message, dry_run)
        VALUES (r.id, r.email, 'note_duplicate_contact_match', v_match_id,
                format('%s contacts matchent — le plus ancien sera utilisé', v_match_count), true);
      END IF;

      SELECT id INTO v_match_id FROM public.contacts
      WHERE lower(btrim(email)) = v_norm_email ORDER BY created_at ASC LIMIT 1;

      v_linked_existing := v_linked_existing + 1;
      INSERT INTO public.backfill_talents_log (talent_id, talent_email, action, contact_id, dry_run)
      VALUES (r.id, r.email, 'linked_existing', v_match_id, true);
    ELSE
      v_created_new := v_created_new + 1;
      INSERT INTO public.backfill_talents_log (talent_id, talent_email, action, dry_run)
      VALUES (r.id, r.email, 'created_new', true);
    END IF;
  END LOOP;

  RETURN jsonb_build_object(
    'total_talents', v_total,
    'skipped_already_linked', v_skipped,
    'linked_existing', v_linked_existing,
    'created_new', v_created_new,
    'errors_no_email', v_no_email,
    'errors_invalid_email', v_invalid_email,
    'notes_duplicate_contact_match', v_dup_contact,
    'notes_duplicate_talent_email', v_dup_talent_email,
    'check_sum_actions', v_skipped + v_linked_existing + v_created_new + v_no_email + v_invalid_email,
    'expected_total', v_total
  );
END;
$$;
