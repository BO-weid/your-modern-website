
-- 1. Source bucketing helper
CREATE OR REPLACE FUNCTION public.normalize_talent_source(p_source text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE
    WHEN p_source IS NULL OR btrim(p_source) = '' THEN 'autre'
    -- Tally
    WHEN lower(p_source) = 'tally' THEN 'tally'
    -- Site web
    WHEN p_source IN (
      'Brochure WeiD Talents Site Web',
      'A téléchargé la plaquette',
      'a téléchargé le comparatif',
      'A (presque) téléchargé la plaquette du programme',
      'Comparatif des formations post-bac pour sportifs de haut niveau',
      'Site Internet',
      'Site Internet (nous rencontrer)',
      'website'
    ) THEN 'site_web'
    -- Événements
    WHEN p_source ILIKE 'Salon%' OR p_source = 'JPO' OR p_source = 'Sportifs | LP | JPO'
      OR p_source = 'Inbound prépa (nous rencontrer)' THEN 'evenement'
    -- Organique / Manuel
    WHEN p_source IN (
      'manual', 'Direct', 'direct', 'Organique', 'Contact insta',
      'Nous contacter', 'Direct suite à la story de Ann Ducolin'
    ) THEN 'organique_manuel'
    -- Publicité Meta (campagnes nommées + ig/fb + placements + IDs Meta)
    WHEN lower(p_source) IN ('ig','fb','meta_ads','pub','tiktok')
      OR p_source ILIKE '%Instagram%'
      OR p_source ILIKE '%Facebook%'
      OR p_source ILIKE 'Bulldozer%'
      OR p_source ILIKE 'Sportifs |%'
      OR p_source ILIKE 'Artistes |%'
      OR p_source ILIKE 'Télécharger la plaquette%'
      OR p_source ILIKE 'Nouvel ensemble%'
      OR p_source ~ '^[0-9]{6,}$'
      OR p_source IN ('meaMMO','woA2KN')
    THEN 'meta_ads'
    ELSE 'autre'
  END;
$$;

-- 2. compute_campaign_segment — filter on crm_talents
CREATE OR REPLACE FUNCTION public.compute_campaign_segment(
  p_filters jsonb DEFAULT '{}'::jsonb,
  p_exclude_recent_days integer DEFAULT 7,
  p_manual_recipient_ids uuid[] DEFAULT NULL::uuid[]
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_email_regex text := '^[^@\s]+@[^@\s]+\.[^@\s]+$';
  v_internal_regex text := '@(weid\.one|weid\.education|weid\.fr)$';
  v_unique_recipients int := 0;
  v_total_talents int := 0;
  v_dedup_count int := 0;
  v_unsubscribed int := 0;
  v_recent int := 0;
  v_internal_team int := 0;
  v_non_targetable int := 0;
  v_first jsonb;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Accès refusé';
  END IF;

  SELECT count(*) INTO v_non_targetable
  FROM crm_talents
  WHERE data_quality_issue IN ('missing_email', 'invalid_email');

  WITH talent AS (
    SELECT DISTINCT ON (contact_id)
      contact_id,
      source                AS t_source,
      created_at            AS t_created_at,
      niveau_etudes, quelle_classe, discipline, nature_lead, artiste_ou_sportif
    FROM crm_talents
    WHERE contact_id IS NOT NULL
    ORDER BY contact_id, created_at ASC
  ),
  base AS (
    SELECT c.*,
           t.t_source, t.t_created_at,
           normalize_talent_source(t.t_source) AS source_bucket,
           COALESCE(NULLIF(t.niveau_etudes,''), NULLIF(t.quelle_classe,''), NULLIF(c.classe,'')) AS eff_classe,
           COALESCE(NULLIF(t.discipline,''), NULLIF(c.discipline_artistique,'')) AS eff_discipline,
           COALESCE(NULLIF(t.nature_lead,''), NULLIF(c.nature_lead,'')) AS eff_nature,
           COALESCE(NULLIF(t.artiste_ou_sportif,''), NULLIF(c.artiste_ou_sportif,'')) AS eff_profil
    FROM contacts c
    JOIN talent t ON t.contact_id = c.id
    WHERE
      (c.email IS NOT NULL AND c.email ~* v_email_regex)
      AND (
        p_manual_recipient_ids IS NOT NULL
        OR (
          (NOT (p_filters ? 'source_in')
            OR normalize_talent_source(t.t_source) = ANY(SELECT jsonb_array_elements_text(p_filters->'source_in')))
          AND (NOT (p_filters ? 'nature_lead_in')
            OR COALESCE(NULLIF(t.nature_lead,''), NULLIF(c.nature_lead,'')) = ANY(SELECT jsonb_array_elements_text(p_filters->'nature_lead_in')))
          AND (NOT (p_filters ? 'artiste_ou_sportif_in')
            OR COALESCE(NULLIF(t.artiste_ou_sportif,''), NULLIF(c.artiste_ou_sportif,'')) = ANY(SELECT jsonb_array_elements_text(p_filters->'artiste_ou_sportif_in')))
          AND (NOT (p_filters ? 'classe_in')
            OR COALESCE(NULLIF(t.niveau_etudes,''), NULLIF(t.quelle_classe,''), NULLIF(c.classe,'')) = ANY(SELECT jsonb_array_elements_text(p_filters->'classe_in')))
          AND (NOT (p_filters ? 'created_from') OR t.t_created_at >= (p_filters->>'created_from')::timestamptz)
          AND (NOT (p_filters ? 'created_to')   OR t.t_created_at <  (p_filters->>'created_to')::timestamptz)
        )
      )
      AND (p_manual_recipient_ids IS NULL OR c.id = ANY(p_manual_recipient_ids))
  ),
  internal AS (SELECT count(*)::int AS n FROM base WHERE base.email ~* v_internal_regex),
  unsub AS (
    SELECT count(*)::int AS n FROM base
    WHERE base.email !~* v_internal_regex
      AND (base.unsubscribed = true
        OR EXISTS (SELECT 1 FROM email_unsubscribes u WHERE lower(btrim(u.email)) = lower(btrim(base.email))))
  ),
  recent AS (
    SELECT count(DISTINCT base.id)::int AS n FROM base
    WHERE base.email !~* v_internal_regex
      AND base.unsubscribed = false
      AND p_exclude_recent_days > 0
      AND EXISTS (
        SELECT 1 FROM email_campaign_recipients r
        WHERE r.contact_id = base.id
          AND r.sent_at > now() - (p_exclude_recent_days || ' days')::interval
      )
  ),
  final AS (
    SELECT * FROM base
    WHERE base.email !~* v_internal_regex
      AND base.unsubscribed = false
      AND NOT EXISTS (SELECT 1 FROM email_unsubscribes u WHERE lower(btrim(u.email)) = lower(btrim(base.email)))
      AND (
        p_exclude_recent_days <= 0
        OR NOT EXISTS (
          SELECT 1 FROM email_campaign_recipients r
          WHERE r.contact_id = base.id
            AND r.sent_at > now() - (p_exclude_recent_days || ' days')::interval
        )
      )
  )
  SELECT
    (SELECT count(*) FROM final),
    (SELECT count(*) FROM final),
    (SELECT n FROM internal),
    (SELECT n FROM unsub),
    (SELECT n FROM recent),
    (SELECT to_jsonb(f.*) FROM final f ORDER BY f.t_created_at ASC LIMIT 1)
  INTO v_unique_recipients, v_total_talents, v_internal_team, v_unsubscribed, v_recent, v_first;

  v_dedup_count := 0;

  RETURN jsonb_build_object(
    'unique_recipients', v_unique_recipients,
    'total_talents_matching', v_total_talents,
    'duplicates_merged', v_dedup_count,
    'non_targetable_talents', v_non_targetable,
    'excluded_internal_team', v_internal_team,
    'excluded_unsubscribed', v_unsubscribed,
    'excluded_recent', v_recent,
    'first_contact', v_first
  );
END;
$function$;

-- 3. get_campaign_segment_sample — same join logic
CREATE OR REPLACE FUNCTION public.get_campaign_segment_sample(
  p_filters jsonb DEFAULT '{}'::jsonb,
  p_exclude_recent_days integer DEFAULT 7,
  p_limit integer DEFAULT 10
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_email_regex text := '^[^@\s]+@[^@\s]+\.[^@\s]+$';
  v_internal_regex text := '@(weid\.one|weid\.education|weid\.fr)$';
  v_result jsonb;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Accès refusé';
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
    SELECT c.*, t.t_source, t.t_created_at,
           t.niveau_etudes AS t_niveau, t.quelle_classe AS t_classe, t.discipline AS t_discipline
    FROM contacts c
    JOIN talent t ON t.contact_id = c.id
    WHERE
      (c.email IS NOT NULL AND c.email ~* v_email_regex)
      AND (NOT (p_filters ? 'source_in')
        OR normalize_talent_source(t.t_source) = ANY(SELECT jsonb_array_elements_text(p_filters->'source_in')))
      AND (NOT (p_filters ? 'nature_lead_in')
        OR COALESCE(NULLIF(t.nature_lead,''), NULLIF(c.nature_lead,'')) = ANY(SELECT jsonb_array_elements_text(p_filters->'nature_lead_in')))
      AND (NOT (p_filters ? 'artiste_ou_sportif_in')
        OR COALESCE(NULLIF(t.artiste_ou_sportif,''), NULLIF(c.artiste_ou_sportif,'')) = ANY(SELECT jsonb_array_elements_text(p_filters->'artiste_ou_sportif_in')))
      AND (NOT (p_filters ? 'classe_in')
        OR COALESCE(NULLIF(t.niveau_etudes,''), NULLIF(t.quelle_classe,''), NULLIF(c.classe,'')) = ANY(SELECT jsonb_array_elements_text(p_filters->'classe_in')))
      AND (NOT (p_filters ? 'created_from') OR t.t_created_at >= (p_filters->>'created_from')::timestamptz)
      AND (NOT (p_filters ? 'created_to')   OR t.t_created_at <  (p_filters->>'created_to')::timestamptz)
  ),
  final AS (
    SELECT * FROM base
    WHERE base.email !~* v_internal_regex
      AND base.unsubscribed = false
      AND NOT EXISTS (SELECT 1 FROM email_unsubscribes u WHERE lower(btrim(u.email)) = lower(btrim(base.email)))
      AND (
        p_exclude_recent_days <= 0
        OR NOT EXISTS (
          SELECT 1 FROM email_campaign_recipients r
          WHERE r.contact_id = base.id
            AND r.sent_at > now() - (p_exclude_recent_days || ' days')::interval
        )
      )
  ),
  sample AS (
    SELECT f.id, f.first_name, f.last_name, f.email,
           normalize_talent_source(f.t_source) AS source,
           COALESCE(NULLIF(f.t_niveau,''), NULLIF(f.t_classe,''), NULLIF(f.classe,'')) AS classe,
           f.t_discipline AS discipline,
           f.t_niveau AS niveau_etudes,
           f.t_source AS talent_source
    FROM final f
    ORDER BY random()
    LIMIT GREATEST(p_limit, 1)
  )
  SELECT coalesce(jsonb_agg(to_jsonb(s.*)), '[]'::jsonb) INTO v_result FROM sample s;

  RETURN v_result;
END;
$$;

-- 4. enqueue_campaign_recipients — same join logic
CREATE OR REPLACE FUNCTION public.enqueue_campaign_recipients(p_campaign_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email_regex text := '^[^@\s]+@[^@\s]+\.[^@\s]+$';
  v_internal_regex text := '@(weid\.one|weid\.education|weid\.fr)$';
  v_campaign email_campaigns%ROWTYPE;
  v_total int := 0;
  v_inserted int := 0;
  v_filters jsonb;
  v_exclude_recent_days int := 7;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Accès refusé';
  END IF;

  SELECT * INTO v_campaign FROM email_campaigns WHERE id = p_campaign_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Campagne introuvable'; END IF;

  IF v_campaign.status NOT IN ('draft', 'scheduled', 'sending') THEN
    RAISE EXCEPTION 'campaign_already_dispatched: statut = %', v_campaign.status USING ERRCODE = 'P0001';
  END IF;

  v_filters := COALESCE(v_campaign.segment_filters, '{}'::jsonb);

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
           t.nature_lead AS t_nature, t.artiste_ou_sportif AS t_profil
    FROM contacts c
    JOIN talent t ON t.contact_id = c.id
    WHERE
      (c.email IS NOT NULL AND c.email ~* v_email_regex)
      AND c.email !~* v_internal_regex
      AND c.unsubscribed = false
      AND NOT EXISTS (SELECT 1 FROM email_unsubscribes u WHERE lower(btrim(u.email)) = lower(btrim(c.email)))
      AND (NOT (v_filters ? 'source_in')
        OR normalize_talent_source(t.t_source) = ANY(SELECT jsonb_array_elements_text(v_filters->'source_in')))
      AND (NOT (v_filters ? 'nature_lead_in')
        OR COALESCE(NULLIF(t.nature_lead,''), NULLIF(c.nature_lead,'')) = ANY(SELECT jsonb_array_elements_text(v_filters->'nature_lead_in')))
      AND (NOT (v_filters ? 'artiste_ou_sportif_in')
        OR COALESCE(NULLIF(t.artiste_ou_sportif,''), NULLIF(c.artiste_ou_sportif,'')) = ANY(SELECT jsonb_array_elements_text(v_filters->'artiste_ou_sportif_in')))
      AND (NOT (v_filters ? 'classe_in')
        OR COALESCE(NULLIF(t.niveau_etudes,''), NULLIF(t.quelle_classe,''), NULLIF(c.classe,'')) = ANY(SELECT jsonb_array_elements_text(v_filters->'classe_in')))
      AND (NOT (v_filters ? 'created_from') OR t.t_created_at >= (v_filters->>'created_from')::timestamptz)
      AND (NOT (v_filters ? 'created_to')   OR t.t_created_at <  (v_filters->>'created_to')::timestamptz)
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
           t.nature_lead AS t_nature, t.artiste_ou_sportif AS t_profil
    FROM contacts c
    JOIN talent t ON t.contact_id = c.id
    WHERE
      (c.email IS NOT NULL AND c.email ~* v_email_regex)
      AND c.email !~* v_internal_regex
      AND c.unsubscribed = false
      AND NOT EXISTS (SELECT 1 FROM email_unsubscribes u WHERE lower(btrim(u.email)) = lower(btrim(c.email)))
      AND (NOT (v_filters ? 'source_in')
        OR normalize_talent_source(t.t_source) = ANY(SELECT jsonb_array_elements_text(v_filters->'source_in')))
      AND (NOT (v_filters ? 'nature_lead_in')
        OR COALESCE(NULLIF(t.nature_lead,''), NULLIF(c.nature_lead,'')) = ANY(SELECT jsonb_array_elements_text(v_filters->'nature_lead_in')))
      AND (NOT (v_filters ? 'artiste_ou_sportif_in')
        OR COALESCE(NULLIF(t.artiste_ou_sportif,''), NULLIF(c.artiste_ou_sportif,'')) = ANY(SELECT jsonb_array_elements_text(v_filters->'artiste_ou_sportif_in')))
      AND (NOT (v_filters ? 'classe_in')
        OR COALESCE(NULLIF(t.niveau_etudes,''), NULLIF(t.quelle_classe,''), NULLIF(c.classe,'')) = ANY(SELECT jsonb_array_elements_text(v_filters->'classe_in')))
      AND (NOT (v_filters ? 'created_from') OR t.t_created_at >= (v_filters->>'created_from')::timestamptz)
      AND (NOT (v_filters ? 'created_to')   OR t.t_created_at <  (v_filters->>'created_to')::timestamptz)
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
        'niveau_etudes', COALESCE(NULLIF(b.t_niveau,''), NULLIF(b.t_classe,''), NULLIF(b.classe,''), ''),
        'discipline', COALESCE(NULLIF(b.t_discipline,''), NULLIF(b.discipline_artistique,''), ''),
        'nature_lead', COALESCE(NULLIF(b.t_nature,''), NULLIF(b.nature_lead,''), ''),
        'artiste_ou_sportif', COALESCE(NULLIF(b.t_profil,''), NULLIF(b.artiste_ou_sportif,''), ''),
        'civilite', COALESCE(b.civilite, '')
      )
    FROM base b
    ON CONFLICT (campaign_id, contact_id) DO NOTHING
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

  RETURN jsonb_build_object('inserted', v_inserted, 'total', v_total, 'campaign_id', p_campaign_id);
END;
$$;
