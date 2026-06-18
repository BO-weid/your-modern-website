
-- 1) Fonction utilitaire : calcule le niveau actuel d'un lead
CREATE OR REPLACE FUNCTION public.compute_niveau_actuel(p_niveau text, p_date_entree timestamptz)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
DECLARE
  v_canon text;
  v_chain text[] := ARRAY['Seconde','Première','Terminale','Post-Bac'];
  v_idx int;
  v_years int;
  v_entry_sy int;
  v_now_sy int;
  v_s text;
BEGIN
  IF p_niveau IS NULL OR btrim(p_niveau) = '' OR p_date_entree IS NULL THEN
    RETURN p_niveau;
  END IF;

  -- normalisation simple (accents enlevés + lowercase)
  v_s := lower(translate(btrim(p_niveau),
    'àâäáãåçéèêëíìîïñóòôöõúùûüýÿÀÂÄÁÃÅÇÉÈÊËÍÌÎÏÑÓÒÔÖÕÚÙÛÜÝ',
    'aaaaaaceeeeiiiinooooouuuuyyaaaaaaceeeeiiiinooooouuuuy'));

  IF v_s LIKE 'seconde%' OR v_s = '2nde' THEN
    v_canon := 'Seconde';
  ELSIF v_s LIKE 'premiere%' OR v_s LIKE '1ere%' OR v_s = '1re' THEN
    v_canon := 'Première';
  ELSIF v_s LIKE 'term%' OR v_s = 'tle' THEN
    v_canon := 'Terminale';
  ELSIF v_s LIKE '%post-bac%' OR v_s LIKE '%post bac%' OR v_s LIKE '%postbac%'
     OR v_s LIKE 'bac+%' OR v_s LIKE 'cpge%'
     OR v_s LIKE '%mpsi%' OR v_s LIKE '%pcsi%' OR v_s LIKE '%ecg%' OR v_s LIKE '%khube%' THEN
    v_canon := 'Post-Bac';
  ELSE
    RETURN p_niveau;
  END IF;

  -- année scolaire = année si mois >= septembre, sinon année-1
  v_entry_sy := CASE WHEN extract(month from p_date_entree) >= 9
                     THEN extract(year from p_date_entree)::int
                     ELSE extract(year from p_date_entree)::int - 1 END;
  v_now_sy   := CASE WHEN extract(month from now()) >= 9
                     THEN extract(year from now())::int
                     ELSE extract(year from now())::int - 1 END;
  v_years := GREATEST(0, v_now_sy - v_entry_sy);

  IF v_years = 0 THEN
    RETURN v_canon;
  END IF;

  v_idx := array_position(v_chain, v_canon);
  IF v_idx IS NULL THEN
    RETURN v_canon;
  END IF;

  RETURN v_chain[LEAST(array_length(v_chain,1), v_idx + v_years)];
END;
$$;

-- 2) compute_campaign_segment : utilise compute_niveau_actuel pour classe_in
CREATE OR REPLACE FUNCTION public.compute_campaign_segment(p_filters jsonb DEFAULT '{}'::jsonb, p_exclude_recent_days integer DEFAULT 7, p_manual_recipient_ids uuid[] DEFAULT NULL::uuid[])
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
  v_excluded_manual int := 0;
  v_first jsonb;
  v_excluded_emails text[];
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Accès refusé';
  END IF;

  SELECT count(*) INTO v_non_targetable
  FROM crm_talents
  WHERE data_quality_issue IN ('missing_email', 'invalid_email');

  IF p_filters ? 'excluded_emails' THEN
    SELECT array_agg(lower(btrim(e)))
    INTO v_excluded_emails
    FROM jsonb_array_elements_text(p_filters->'excluded_emails') AS e
    WHERE btrim(e) <> '';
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
           normalize_talent_source(t.t_source) AS source_bucket,
           compute_niveau_actuel(
             COALESCE(NULLIF(t.niveau_etudes,''), NULLIF(t.quelle_classe,''), NULLIF(c.classe,'')),
             t.t_created_at
           ) AS eff_classe,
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
            OR compute_niveau_actuel(
                 COALESCE(NULLIF(t.niveau_etudes,''), NULLIF(t.quelle_classe,''), NULLIF(c.classe,'')),
                 t.t_created_at
               ) = ANY(SELECT jsonb_array_elements_text(p_filters->'classe_in')))
          AND (NOT (p_filters ? 'created_from') OR t.t_created_at >= (p_filters->>'created_from')::timestamptz)
          AND (NOT (p_filters ? 'created_to')   OR t.t_created_at <  (p_filters->>'created_to')::timestamptz)
          AND (NOT (p_filters ? 'opened_campaign_id') OR EXISTS (
            SELECT 1 FROM email_campaign_recipients r
            WHERE r.contact_id = c.id
              AND r.campaign_id = (p_filters->>'opened_campaign_id')::uuid
              AND COALESCE(r.open_count, 0) >= COALESCE(NULLIF(p_filters->>'opened_min_count','')::int, 1)
          ))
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
  excluded_manual AS (
    SELECT count(DISTINCT base.id)::int AS n FROM base
    WHERE base.email !~* v_internal_regex
      AND base.unsubscribed = false
      AND v_excluded_emails IS NOT NULL
      AND lower(btrim(base.email)) = ANY(v_excluded_emails)
  ),
  final AS (
    SELECT * FROM base
    WHERE base.email !~* v_internal_regex
      AND base.unsubscribed = false
      AND NOT EXISTS (SELECT 1 FROM email_unsubscribes u WHERE lower(btrim(u.email)) = lower(btrim(base.email)))
      AND (v_excluded_emails IS NULL OR NOT (lower(btrim(base.email)) = ANY(v_excluded_emails)))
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
    (SELECT n FROM excluded_manual),
    (SELECT to_jsonb(f.*) FROM final f ORDER BY f.t_created_at ASC LIMIT 1)
  INTO v_unique_recipients, v_total_talents, v_internal_team, v_unsubscribed, v_recent, v_excluded_manual, v_first;

  v_dedup_count := 0;

  RETURN jsonb_build_object(
    'unique_recipients', v_unique_recipients,
    'total_talents_matching', v_total_talents,
    'duplicates_merged', v_dedup_count,
    'non_targetable_talents', v_non_targetable,
    'excluded_internal_team', v_internal_team,
    'excluded_unsubscribed', v_unsubscribed,
    'excluded_recent', v_recent,
    'excluded_manual', v_excluded_manual,
    'first_contact', v_first
  );
END;
$function$;

-- 3) get_campaign_segment_sample : même logique sur le filtre classe_in + niveau affiché
CREATE OR REPLACE FUNCTION public.get_campaign_segment_sample(p_filters jsonb DEFAULT '{}'::jsonb, p_exclude_recent_days integer DEFAULT 7, p_limit integer DEFAULT 10)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_email_regex text := '^[^@\s]+@[^@\s]+\.[^@\s]+$';
  v_internal_regex text := '@(weid\.one|weid\.education|weid\.fr)$';
  v_result jsonb;
  v_excluded_emails text[];
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Accès refusé';
  END IF;

  IF p_filters ? 'excluded_emails' THEN
    SELECT array_agg(lower(btrim(e)))
    INTO v_excluded_emails
    FROM jsonb_array_elements_text(p_filters->'excluded_emails') AS e
    WHERE btrim(e) <> '';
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
           t.niveau_etudes AS t_niveau, t.quelle_classe AS t_classe, t.discipline AS t_discipline,
           compute_niveau_actuel(
             COALESCE(NULLIF(t.niveau_etudes,''), NULLIF(t.quelle_classe,''), NULLIF(c.classe,'')),
             t.t_created_at
           ) AS eff_classe_actuelle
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
        OR compute_niveau_actuel(
             COALESCE(NULLIF(t.niveau_etudes,''), NULLIF(t.quelle_classe,''), NULLIF(c.classe,'')),
             t.t_created_at
           ) = ANY(SELECT jsonb_array_elements_text(p_filters->'classe_in')))
      AND (NOT (p_filters ? 'created_from') OR t.t_created_at >= (p_filters->>'created_from')::timestamptz)
      AND (NOT (p_filters ? 'created_to')   OR t.t_created_at <  (p_filters->>'created_to')::timestamptz)
      AND (NOT (p_filters ? 'opened_campaign_id') OR EXISTS (
        SELECT 1 FROM email_campaign_recipients r
        WHERE r.contact_id = c.id
          AND r.campaign_id = (p_filters->>'opened_campaign_id')::uuid
          AND COALESCE(r.open_count, 0) >= COALESCE(NULLIF(p_filters->>'opened_min_count','')::int, 1)
      ))
  ),
  final AS (
    SELECT * FROM base
    WHERE base.email !~* v_internal_regex
      AND base.unsubscribed = false
      AND NOT EXISTS (SELECT 1 FROM email_unsubscribes u WHERE lower(btrim(u.email)) = lower(btrim(base.email)))
      AND (v_excluded_emails IS NULL OR NOT (lower(btrim(base.email)) = ANY(v_excluded_emails)))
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
           f.eff_classe_actuelle AS classe,
           f.t_discipline AS discipline,
           f.eff_classe_actuelle AS niveau_etudes,
           f.t_source AS talent_source
    FROM final f
    ORDER BY random()
    LIMIT GREATEST(p_limit, 1)
  )
  SELECT coalesce(jsonb_agg(to_jsonb(s.*)), '[]'::jsonb) INTO v_result FROM sample s;

  RETURN v_result;
END;
$function$;

-- 4) enqueue_campaign_recipients : filtre classe_in + personnalisation utilisent compute_niveau_actuel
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
  IF NOT is_admin() THEN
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
