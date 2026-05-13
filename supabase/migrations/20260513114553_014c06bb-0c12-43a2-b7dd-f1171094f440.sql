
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
  v_first jsonb;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Accès refusé';
  END IF;

  SELECT count(*) INTO v_non_targetable
  FROM crm_talents
  WHERE data_quality_issue IN ('missing_email', 'invalid_email');

  WITH base AS (
    SELECT c.*
    FROM contacts c
    WHERE
      (c.email IS NOT NULL AND c.email ~* v_email_regex)
      AND EXISTS (SELECT 1 FROM crm_talents t WHERE t.contact_id = c.id)
      AND (
        p_manual_recipient_ids IS NOT NULL
        OR (
          (NOT (p_filters ? 'source_in') OR c.source = ANY(SELECT jsonb_array_elements_text(p_filters->'source_in')))
          AND (NOT (p_filters ? 'nature_lead_in') OR c.nature_lead = ANY(SELECT jsonb_array_elements_text(p_filters->'nature_lead_in')))
          AND (NOT (p_filters ? 'artiste_ou_sportif_in') OR c.artiste_ou_sportif = ANY(SELECT jsonb_array_elements_text(p_filters->'artiste_ou_sportif_in')))
          AND (NOT (p_filters ? 'classe_in') OR c.classe = ANY(SELECT jsonb_array_elements_text(p_filters->'classe_in')))
          AND (NOT (p_filters ? 'created_from') OR c.created_at >= (p_filters->>'created_from')::timestamptz)
          AND (NOT (p_filters ? 'created_to') OR c.created_at < (p_filters->>'created_to')::timestamptz)
        )
      )
      AND (p_manual_recipient_ids IS NULL OR c.id = ANY(p_manual_recipient_ids))
  ),
  internal AS (
    SELECT count(*)::int AS n FROM base WHERE base.email ~* v_internal_regex
  ),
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
    (SELECT count(*) FROM crm_talents t JOIN final f ON t.contact_id = f.id),
    (SELECT n FROM internal),
    (SELECT n FROM unsub),
    (SELECT n FROM recent),
    (SELECT to_jsonb(f.*) FROM final f ORDER BY f.created_at ASC LIMIT 1)
  INTO v_unique_recipients, v_total_talents, v_internal_team, v_unsubscribed, v_recent, v_first;

  v_dedup_count := GREATEST(v_total_talents - v_unique_recipients, 0);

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

  WITH base AS (
    SELECT c.*
    FROM contacts c
    WHERE
      (c.email IS NOT NULL AND c.email ~* v_email_regex)
      AND EXISTS (SELECT 1 FROM crm_talents t WHERE t.contact_id = c.id)
      AND (NOT (p_filters ? 'source_in') OR c.source = ANY(SELECT jsonb_array_elements_text(p_filters->'source_in')))
      AND (NOT (p_filters ? 'nature_lead_in') OR c.nature_lead = ANY(SELECT jsonb_array_elements_text(p_filters->'nature_lead_in')))
      AND (NOT (p_filters ? 'artiste_ou_sportif_in') OR c.artiste_ou_sportif = ANY(SELECT jsonb_array_elements_text(p_filters->'artiste_ou_sportif_in')))
      AND (NOT (p_filters ? 'classe_in') OR c.classe = ANY(SELECT jsonb_array_elements_text(p_filters->'classe_in')))
      AND (NOT (p_filters ? 'created_from') OR c.created_at >= (p_filters->>'created_from')::timestamptz)
      AND (NOT (p_filters ? 'created_to') OR c.created_at < (p_filters->>'created_to')::timestamptz)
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
    SELECT f.id, f.first_name, f.last_name, f.email, f.source, f.classe,
           (SELECT t.discipline FROM crm_talents t WHERE t.contact_id = f.id LIMIT 1) AS discipline,
           (SELECT t.niveau_etudes FROM crm_talents t WHERE t.contact_id = f.id LIMIT 1) AS niveau_etudes,
           (SELECT t.source FROM crm_talents t WHERE t.contact_id = f.id LIMIT 1) AS talent_source
    FROM final f
    ORDER BY random()
    LIMIT GREATEST(p_limit, 1)
  )
  SELECT coalesce(jsonb_agg(to_jsonb(s.*)), '[]'::jsonb) INTO v_result FROM sample s;

  RETURN v_result;
END;
$$;
