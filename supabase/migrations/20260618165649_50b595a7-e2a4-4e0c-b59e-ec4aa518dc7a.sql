
-- Ajoute la cadence d'envoi (emails/minute) sur les campagnes.
-- scheduled_at existe déjà ; on autorise enqueue_campaign_recipients à être appelée par le service_role
-- (pour activation automatique des campagnes planifiées par le cron).

ALTER TABLE public.email_campaigns
  ADD COLUMN IF NOT EXISTS throttle_per_minute integer NOT NULL DEFAULT 100;

ALTER TABLE public.email_campaigns
  ADD CONSTRAINT email_campaigns_throttle_check
  CHECK (throttle_per_minute >= 1 AND throttle_per_minute <= 1000);

-- Remplace la fonction pour autoriser le service_role (utilisé par le cron qui active
-- les campagnes planifiées). Les admins continuent d'y accéder via JWT.
CREATE OR REPLACE FUNCTION public.enqueue_campaign_recipients(p_campaign_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_email_regex text := '^[^@\s]+@[^@\s]+\.[^@\s]+$';
  v_internal_regex text := '@(weid\.one|weid\.education|weid\.fr)$';
  v_campaign email_campaigns%ROWTYPE;
  v_total int := 0;
  v_inserted int := 0;
  v_filters jsonb;
  v_exclude_recent_days int := 7;
  v_has_manual boolean := false;
  v_excluded_emails text[];
BEGIN
  -- Autorisé: admin OU service_role (cron auto-activation campagnes planifiées)
  IF auth.role() <> 'service_role' AND NOT is_admin() THEN
    RAISE EXCEPTION 'Accès refusé';
  END IF;

  SELECT * INTO v_campaign FROM email_campaigns WHERE id = p_campaign_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Campagne introuvable'; END IF;

  IF v_campaign.status NOT IN ('draft', 'scheduled', 'sending') THEN
    RAISE EXCEPTION 'campaign_already_dispatched: statut = %', v_campaign.status USING ERRCODE = 'P0001';
  END IF;

  v_filters := COALESCE(v_campaign.segment_filters, '{}'::jsonb);
  v_has_manual := v_campaign.manual_emails IS NOT NULL AND array_length(v_campaign.manual_emails, 1) > 0;

  IF v_filters ? 'excluded_emails' THEN
    SELECT array_agg(lower(btrim(e)))
    INTO v_excluded_emails
    FROM jsonb_array_elements_text(v_filters->'excluded_emails') AS e
    WHERE btrim(e) <> '';
  END IF;

  IF v_has_manual THEN
    WITH raw AS (
      SELECT DISTINCT lower(btrim(e)) AS addr
      FROM unnest(v_campaign.manual_emails) AS e
      WHERE e IS NOT NULL AND btrim(e) <> ''
    ),
    valid AS (
      SELECT addr FROM raw r
      WHERE r.addr ~* v_email_regex
        AND r.addr !~* v_internal_regex
        AND (v_excluded_emails IS NULL OR NOT (r.addr = ANY(v_excluded_emails)))
        AND NOT EXISTS (SELECT 1 FROM email_unsubscribes u WHERE lower(btrim(u.email)) = r.addr)
    ),
    enriched AS (
      SELECT
        v.addr AS email,
        c.id AS contact_id,
        c.first_name, c.last_name, c.classe,
        c.discipline_artistique, c.nature_lead, c.artiste_ou_sportif, c.civilite,
        c.unsubscribed
      FROM valid v
      LEFT JOIN LATERAL (
        SELECT * FROM contacts cc
        WHERE lower(btrim(cc.email)) = v.addr
        ORDER BY cc.created_at ASC LIMIT 1
      ) c ON true
      WHERE (c.id IS NULL OR c.unsubscribed = false)
    )
    SELECT count(*) INTO v_total FROM enriched;

    IF v_total = 0 THEN
      RAISE EXCEPTION 'campaign_empty_segment: aucun destinataire valide dans la liste manuelle' USING ERRCODE = 'P0001';
    END IF;
    IF v_total > 5000 THEN
      RAISE EXCEPTION 'campaign_too_large: % destinataires (max 5000)', v_total USING ERRCODE = 'P0001';
    END IF;

    WITH raw AS (
      SELECT DISTINCT lower(btrim(e)) AS addr
      FROM unnest(v_campaign.manual_emails) AS e
      WHERE e IS NOT NULL AND btrim(e) <> ''
    ),
    valid AS (
      SELECT addr FROM raw r
      WHERE r.addr ~* v_email_regex
        AND r.addr !~* v_internal_regex
        AND (v_excluded_emails IS NULL OR NOT (r.addr = ANY(v_excluded_emails)))
        AND NOT EXISTS (SELECT 1 FROM email_unsubscribes u WHERE lower(btrim(u.email)) = r.addr)
    ),
    enriched AS (
      SELECT
        v.addr AS email,
        c.id AS contact_id,
        c.first_name, c.last_name, c.classe,
        c.discipline_artistique, c.nature_lead, c.artiste_ou_sportif, c.civilite,
        c.unsubscribed
      FROM valid v
      LEFT JOIN LATERAL (
        SELECT * FROM contacts cc
        WHERE lower(btrim(cc.email)) = v.addr
        ORDER BY cc.created_at ASC LIMIT 1
      ) c ON true
      WHERE (c.id IS NULL OR c.unsubscribed = false)
    ),
    ins AS (
      INSERT INTO email_campaign_recipients (
        campaign_id, contact_id, email, status, personalization_data
      )
      SELECT
        p_campaign_id, e.contact_id, e.email, 'pending',
        jsonb_build_object(
          'prenom', COALESCE(e.first_name, ''),
          'nom', COALESCE(e.last_name, ''),
          'niveau_etudes', COALESCE(e.classe, ''),
          'discipline', COALESCE(e.discipline_artistique, ''),
          'nature_lead', COALESCE(e.nature_lead, ''),
          'artiste_ou_sportif', COALESCE(e.artiste_ou_sportif, ''),
          'civilite', COALESCE(e.civilite, '')
        )
      FROM enriched e
      ON CONFLICT DO NOTHING
      RETURNING 1
    )
    SELECT count(*) INTO v_inserted FROM ins;

    UPDATE email_campaigns
    SET status = 'sending',
        sending_started_at = COALESCE(sending_started_at, now()),
        recipient_count = v_total,
        updated_at = now()
    WHERE id = p_campaign_id;

    RETURN jsonb_build_object('inserted', v_inserted, 'total', v_total, 'campaign_id', p_campaign_id, 'mode', 'manual');
  END IF;

  WITH talent AS (
    SELECT DISTINCT ON (contact_id)
      contact_id, source AS t_source, created_at AS t_created_at,
      niveau_etudes, quelle_classe, discipline, nature_lead, artiste_ou_sportif
    FROM crm_talents
    WHERE contact_id IS NOT NULL
    ORDER BY contact_id, created_at ASC
  ),
  base AS (
    SELECT c.id, c.email, c.first_name, c.last_name, c.classe,
           c.discipline_artistique, c.nature_lead, c.artiste_ou_sportif, c.civilite,
           t.niveau_etudes AS t_niveau, t.quelle_classe AS t_classe, t.discipline AS t_discipline,
           t.nature_lead AS t_nature, t.artiste_ou_sportif AS t_profil,
           compute_niveau_actuel(
             COALESCE(NULLIF(t.niveau_etudes,''), NULLIF(t.quelle_classe,''), NULLIF(c.classe,'')),
             t.t_created_at
           ) AS eff_classe_actuelle
    FROM contacts c
    JOIN talent t ON t.contact_id = c.id
    WHERE
      (c.email IS NOT NULL AND c.email ~* v_email_regex)
      AND c.email !~* v_internal_regex
      AND c.unsubscribed = false
      AND (v_excluded_emails IS NULL OR NOT (lower(btrim(c.email)) = ANY(v_excluded_emails)))
      AND NOT EXISTS (SELECT 1 FROM email_unsubscribes u WHERE lower(btrim(u.email)) = lower(btrim(c.email)))
      AND (NOT (v_filters ? 'source_in')
        OR normalize_talent_source(t.t_source) = ANY(SELECT jsonb_array_elements_text(v_filters->'source_in')))
      AND (NOT (v_filters ? 'nature_lead_in')
        OR COALESCE(NULLIF(t.nature_lead,''), NULLIF(c.nature_lead,'')) = ANY(SELECT jsonb_array_elements_text(v_filters->'nature_lead_in')))
      AND (NOT (v_filters ? 'artiste_ou_sportif_in')
        OR COALESCE(NULLIF(t.artiste_ou_sportif,''), NULLIF(c.artiste_ou_sportif,'')) = ANY(SELECT jsonb_array_elements_text(v_filters->'artiste_ou_sportif_in')))
      AND (NOT (v_filters ? 'classe_in')
        OR compute_niveau_actuel(
             COALESCE(NULLIF(t.niveau_etudes,''), NULLIF(t.quelle_classe,''), NULLIF(c.classe,'')),
             t.t_created_at
           ) = ANY(SELECT jsonb_array_elements_text(v_filters->'classe_in')))
      AND (NOT (v_filters ? 'created_from') OR t.t_created_at >= (v_filters->>'created_from')::timestamptz)
      AND (NOT (v_filters ? 'created_to')   OR t.t_created_at <  (v_filters->>'created_to')::timestamptz)
      AND (NOT (v_filters ? 'opened_campaign_id') OR EXISTS (
        SELECT 1 FROM email_campaign_recipients r2
        WHERE r2.contact_id = c.id
          AND r2.campaign_id = (v_filters->>'opened_campaign_id')::uuid
          AND COALESCE(r2.open_count, 0) >= COALESCE(NULLIF(v_filters->>'opened_min_count','')::int, 1)
      ))
      AND NOT EXISTS (
        SELECT 1 FROM email_campaign_recipients r
        WHERE r.contact_id = c.id
          AND r.sent_at > now() - (v_exclude_recent_days || ' days')::interval
          AND r.campaign_id <> p_campaign_id
      )
  )
  SELECT count(*) INTO v_total FROM base;

  IF v_total > 5000 THEN
    RAISE EXCEPTION 'campaign_too_large: % destinataires (max 5000)', v_total USING ERRCODE = 'P0001';
  END IF;
  IF v_total = 0 THEN
    RAISE EXCEPTION 'campaign_empty_segment: aucun destinataire' USING ERRCODE = 'P0001';
  END IF;

  WITH talent AS (
    SELECT DISTINCT ON (contact_id)
      contact_id, source AS t_source, created_at AS t_created_at,
      niveau_etudes, quelle_classe, discipline, nature_lead, artiste_ou_sportif
    FROM crm_talents
    WHERE contact_id IS NOT NULL
    ORDER BY contact_id, created_at ASC
  ),
  base AS (
    SELECT c.id, c.email, c.first_name, c.last_name, c.classe,
           c.discipline_artistique, c.nature_lead, c.artiste_ou_sportif, c.civilite,
           t.niveau_etudes AS t_niveau, t.quelle_classe AS t_classe, t.discipline AS t_discipline,
           t.nature_lead AS t_nature, t.artiste_ou_sportif AS t_profil,
           compute_niveau_actuel(
             COALESCE(NULLIF(t.niveau_etudes,''), NULLIF(t.quelle_classe,''), NULLIF(c.classe,'')),
             t.t_created_at
           ) AS eff_classe_actuelle
    FROM contacts c
    JOIN talent t ON t.contact_id = c.id
    WHERE
      (c.email IS NOT NULL AND c.email ~* v_email_regex)
      AND c.email !~* v_internal_regex
      AND c.unsubscribed = false
      AND (v_excluded_emails IS NULL OR NOT (lower(btrim(c.email)) = ANY(v_excluded_emails)))
      AND NOT EXISTS (SELECT 1 FROM email_unsubscribes u WHERE lower(btrim(u.email)) = lower(btrim(c.email)))
      AND (NOT (v_filters ? 'source_in')
        OR normalize_talent_source(t.t_source) = ANY(SELECT jsonb_array_elements_text(v_filters->'source_in')))
      AND (NOT (v_filters ? 'nature_lead_in')
        OR COALESCE(NULLIF(t.nature_lead,''), NULLIF(c.nature_lead,'')) = ANY(SELECT jsonb_array_elements_text(v_filters->'nature_lead_in')))
      AND (NOT (v_filters ? 'artiste_ou_sportif_in')
        OR COALESCE(NULLIF(t.artiste_ou_sportif,''), NULLIF(c.artiste_ou_sportif,'')) = ANY(SELECT jsonb_array_elements_text(v_filters->'artiste_ou_sportif_in')))
      AND (NOT (v_filters ? 'classe_in')
        OR compute_niveau_actuel(
             COALESCE(NULLIF(t.niveau_etudes,''), NULLIF(t.quelle_classe,''), NULLIF(c.classe,'')),
             t.t_created_at
           ) = ANY(SELECT jsonb_array_elements_text(v_filters->'classe_in')))
      AND (NOT (v_filters ? 'created_from') OR t.t_created_at >= (v_filters->>'created_from')::timestamptz)
      AND (NOT (v_filters ? 'created_to')   OR t.t_created_at <  (v_filters->>'created_to')::timestamptz)
      AND (NOT (v_filters ? 'opened_campaign_id') OR EXISTS (
        SELECT 1 FROM email_campaign_recipients r2
        WHERE r2.contact_id = c.id
          AND r2.campaign_id = (v_filters->>'opened_campaign_id')::uuid
          AND COALESCE(r2.open_count, 0) >= COALESCE(NULLIF(v_filters->>'opened_min_count','')::int, 1)
      ))
      AND NOT EXISTS (
        SELECT 1 FROM email_campaign_recipients r
        WHERE r.contact_id = c.id
          AND r.sent_at > now() - (v_exclude_recent_days || ' days')::interval
          AND r.campaign_id <> p_campaign_id
      )
  ),
  ins AS (
    INSERT INTO email_campaign_recipients (
      campaign_id, contact_id, email, status, personalization_data
    )
    SELECT
      p_campaign_id, b.id, b.email, 'pending',
      jsonb_build_object(
        'prenom', COALESCE(b.first_name, ''),
        'nom', COALESCE(b.last_name, ''),
        'niveau_etudes', COALESCE(NULLIF(b.eff_classe_actuelle,''), NULLIF(b.t_niveau,''), NULLIF(b.t_classe,''), NULLIF(b.classe,''), ''),
        'discipline', COALESCE(NULLIF(b.t_discipline,''), NULLIF(b.discipline_artistique,''), ''),
        'nature_lead', COALESCE(NULLIF(b.t_nature,''), NULLIF(b.nature_lead,''), ''),
        'artiste_ou_sportif', COALESCE(NULLIF(b.t_profil,''), NULLIF(b.artiste_ou_sportif,''), ''),
        'civilite', COALESCE(b.civilite, '')
      )
    FROM base b
    ON CONFLICT DO NOTHING
    RETURNING 1
  )
  SELECT count(*) INTO v_inserted FROM ins;

  INSERT INTO contact_activity_logs (contact_id, action_type, notes, metadata)
  SELECT r.contact_id, 'campaign_sent',
         'Campagne envoyée : ' || v_campaign.name,
         jsonb_build_object('campaign_id', p_campaign_id, 'subject', v_campaign.subject, 'status_initial', 'pending')
  FROM email_campaign_recipients r
  WHERE r.campaign_id = p_campaign_id
    AND r.contact_id IS NOT NULL
    AND NOT EXISTS (
      SELECT 1 FROM contact_activity_logs l
      WHERE l.contact_id = r.contact_id
        AND l.action_type = 'campaign_sent'
        AND (l.metadata->>'campaign_id')::uuid = p_campaign_id
    );

  UPDATE email_campaigns
  SET status = 'sending',
      sending_started_at = COALESCE(sending_started_at, now()),
      recipient_count = v_total,
      updated_at = now()
  WHERE id = p_campaign_id;

  RETURN jsonb_build_object('inserted', v_inserted, 'total', v_total, 'campaign_id', p_campaign_id, 'mode', 'segment');
END;
$function$;
