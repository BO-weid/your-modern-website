
-- 1. Add retry / unsubscribe columns
ALTER TABLE public.email_campaign_recipients
  ADD COLUMN IF NOT EXISTS retry_count int NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS next_retry_at timestamptz,
  ADD COLUMN IF NOT EXISTS unsubscribe_token text;

-- 2. Unique indexes for idempotence
CREATE UNIQUE INDEX IF NOT EXISTS uq_ecr_campaign_contact
  ON public.email_campaign_recipients (campaign_id, contact_id)
  WHERE contact_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_ecr_campaign_email
  ON public.email_campaign_recipients (campaign_id, lower(btrim(email)));

-- 3. Picker index for batch processor
CREATE INDEX IF NOT EXISTS idx_ecr_pending_pickup
  ON public.email_campaign_recipients (status, next_retry_at, created_at)
  WHERE status = 'pending';

-- 4. Enqueue function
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
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Campagne introuvable';
  END IF;

  IF v_campaign.status NOT IN ('draft', 'scheduled', 'sending') THEN
    RAISE EXCEPTION 'campaign_already_dispatched: statut = %', v_campaign.status
      USING ERRCODE = 'P0001';
  END IF;

  v_filters := COALESCE(v_campaign.segment_filters, '{}'::jsonb);

  -- Build segment in CTE then count and insert
  WITH base AS (
    SELECT c.id, c.email, c.first_name, c.last_name, c.classe,
           c.discipline_artistique, c.nature_lead, c.artiste_ou_sportif, c.civilite
    FROM contacts c
    WHERE
      (c.email IS NOT NULL AND c.email ~* v_email_regex)
      AND c.email !~* v_internal_regex
      AND c.unsubscribed = false
      AND EXISTS (SELECT 1 FROM crm_talents t WHERE t.contact_id = c.id)
      AND NOT EXISTS (SELECT 1 FROM email_unsubscribes u WHERE lower(btrim(u.email)) = lower(btrim(c.email)))
      AND (NOT (v_filters ? 'source_in') OR c.source = ANY(SELECT jsonb_array_elements_text(v_filters->'source_in')))
      AND (NOT (v_filters ? 'nature_lead_in') OR c.nature_lead = ANY(SELECT jsonb_array_elements_text(v_filters->'nature_lead_in')))
      AND (NOT (v_filters ? 'artiste_ou_sportif_in') OR c.artiste_ou_sportif = ANY(SELECT jsonb_array_elements_text(v_filters->'artiste_ou_sportif_in')))
      AND (NOT (v_filters ? 'classe_in') OR c.classe = ANY(SELECT jsonb_array_elements_text(v_filters->'classe_in')))
      AND (NOT (v_filters ? 'created_from') OR c.created_at >= (v_filters->>'created_from')::timestamptz)
      AND (NOT (v_filters ? 'created_to') OR c.created_at < (v_filters->>'created_to')::timestamptz)
      AND NOT EXISTS (
        SELECT 1 FROM email_campaign_recipients r
        WHERE r.contact_id = c.id
          AND r.sent_at > now() - (v_exclude_recent_days || ' days')::interval
          AND r.campaign_id <> p_campaign_id
      )
  ),
  enriched AS (
    SELECT b.*,
           (SELECT t.niveau_etudes FROM crm_talents t WHERE t.contact_id = b.id ORDER BY t.created_at DESC LIMIT 1) AS t_niveau,
           (SELECT t.discipline FROM crm_talents t WHERE t.contact_id = b.id ORDER BY t.created_at DESC LIMIT 1) AS t_discipline
    FROM base b
  )
  SELECT count(*) INTO v_total FROM enriched;

  IF v_total > 5000 THEN
    RAISE EXCEPTION 'campaign_too_large: % destinataires (max 5000)', v_total
      USING ERRCODE = 'P0001';
  END IF;

  IF v_total = 0 THEN
    RAISE EXCEPTION 'campaign_empty_segment: aucun destinataire' USING ERRCODE = 'P0001';
  END IF;

  -- Insert recipients (idempotent via ON CONFLICT)
  WITH base AS (
    SELECT c.id, c.email, c.first_name, c.last_name, c.classe,
           c.discipline_artistique, c.nature_lead, c.artiste_ou_sportif, c.civilite
    FROM contacts c
    WHERE
      (c.email IS NOT NULL AND c.email ~* v_email_regex)
      AND c.email !~* v_internal_regex
      AND c.unsubscribed = false
      AND EXISTS (SELECT 1 FROM crm_talents t WHERE t.contact_id = c.id)
      AND NOT EXISTS (SELECT 1 FROM email_unsubscribes u WHERE lower(btrim(u.email)) = lower(btrim(c.email)))
      AND (NOT (v_filters ? 'source_in') OR c.source = ANY(SELECT jsonb_array_elements_text(v_filters->'source_in')))
      AND (NOT (v_filters ? 'nature_lead_in') OR c.nature_lead = ANY(SELECT jsonb_array_elements_text(v_filters->'nature_lead_in')))
      AND (NOT (v_filters ? 'artiste_ou_sportif_in') OR c.artiste_ou_sportif = ANY(SELECT jsonb_array_elements_text(v_filters->'artiste_ou_sportif_in')))
      AND (NOT (v_filters ? 'classe_in') OR c.classe = ANY(SELECT jsonb_array_elements_text(v_filters->'classe_in')))
      AND (NOT (v_filters ? 'created_from') OR c.created_at >= (v_filters->>'created_from')::timestamptz)
      AND (NOT (v_filters ? 'created_to') OR c.created_at < (v_filters->>'created_to')::timestamptz)
      AND NOT EXISTS (
        SELECT 1 FROM email_campaign_recipients r
        WHERE r.contact_id = c.id
          AND r.sent_at > now() - (v_exclude_recent_days || ' days')::interval
          AND r.campaign_id <> p_campaign_id
      )
  ),
  enriched AS (
    SELECT b.*,
           (SELECT t.niveau_etudes FROM crm_talents t WHERE t.contact_id = b.id ORDER BY t.created_at DESC LIMIT 1) AS t_niveau,
           (SELECT t.discipline FROM crm_talents t WHERE t.contact_id = b.id ORDER BY t.created_at DESC LIMIT 1) AS t_discipline
    FROM base b
  ),
  ins AS (
    INSERT INTO email_campaign_recipients (
      campaign_id, contact_id, email, status, personalization_data
    )
    SELECT
      p_campaign_id, e.id, e.email, 'pending',
      jsonb_build_object(
        'prenom', COALESCE(e.first_name, ''),
        'nom', COALESCE(e.last_name, ''),
        'niveau_etudes', COALESCE(NULLIF(e.classe, ''), e.t_niveau, ''),
        'discipline', COALESCE(NULLIF(e.discipline_artistique, ''), e.t_discipline, ''),
        'nature_lead', COALESCE(e.nature_lead, ''),
        'artiste_ou_sportif', COALESCE(e.artiste_ou_sportif, ''),
        'civilite', COALESCE(e.civilite, '')
      )
    FROM enriched e
    ON CONFLICT (campaign_id, contact_id) DO NOTHING
    RETURNING 1
  )
  SELECT count(*) INTO v_inserted FROM ins;

  -- Activity log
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

  -- Update campaign status
  UPDATE email_campaigns
  SET status = 'sending',
      sending_started_at = COALESCE(sending_started_at, now()),
      recipient_count = v_total,
      updated_at = now()
  WHERE id = p_campaign_id;

  RETURN jsonb_build_object(
    'inserted', v_inserted,
    'total', v_total,
    'campaign_id', p_campaign_id
  );
END;
$$;

-- 5. Finalize function
CREATE OR REPLACE FUNCTION public.finalize_campaign_if_done(p_campaign_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pending int;
  v_total int;
BEGIN
  SELECT
    count(*) FILTER (WHERE status = 'pending'),
    count(*)
  INTO v_pending, v_total
  FROM email_campaign_recipients
  WHERE campaign_id = p_campaign_id;

  IF v_pending = 0 AND v_total > 0 THEN
    UPDATE email_campaigns
    SET status = 'sent',
        sent_at = COALESCE(sent_at, now()),
        recipient_count = v_total,
        updated_at = now()
    WHERE id = p_campaign_id
      AND status = 'sending';
    RETURN true;
  END IF;
  RETURN false;
END;
$$;
