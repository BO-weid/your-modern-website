-- Backfill: unsubscribed_at + recipient status + campaign counter + activity log
-- for the test unsubscribe (nicolas.witjas@skema.edu, campaign 7bb94d85)

-- 1. Backfill contacts.unsubscribed_at from email_unsubscribes when missing
UPDATE public.contacts c
SET unsubscribed_at = u.unsubscribed_at,
    updated_at = now()
FROM public.email_unsubscribes u
WHERE c.id = u.contact_id
  AND c.unsubscribed = true
  AND c.unsubscribed_at IS NULL;

-- 2. Update recipient row status to 'unsubscribed' for any recipient whose contact is unsubscribed
--    AND that has an unsubscribe row referencing the same campaign
UPDATE public.email_campaign_recipients r
SET status = 'unsubscribed',
    updated_at = now()
FROM public.email_unsubscribes u
WHERE u.contact_id = r.contact_id
  AND u.source_campaign_id = r.campaign_id
  AND r.status NOT IN ('unsubscribed', 'bounced', 'complained');

-- 3. Recompute campaign unsubscribe_count from email_unsubscribes
UPDATE public.email_campaigns c
SET unsubscribe_count = sub.cnt,
    updated_at = now()
FROM (
  SELECT source_campaign_id AS cid, COUNT(*) AS cnt
  FROM public.email_unsubscribes
  WHERE source_campaign_id IS NOT NULL
  GROUP BY source_campaign_id
) sub
WHERE c.id = sub.cid
  AND c.unsubscribe_count <> sub.cnt;

-- 4. Activity log for past unsubscribes that don't already have one
INSERT INTO public.contact_activity_logs (contact_id, action_type, notes, metadata, created_at)
SELECT
  u.contact_id,
  'campaign_unsubscribed',
  CASE
    WHEN c.name IS NOT NULL THEN 'S''est désabonné via la campagne : ' || c.name
    ELSE 'S''est désabonné via un lien de campagne'
  END,
  jsonb_build_object(
    'campaign_id', u.source_campaign_id,
    'source', CASE u.source
      WHEN 'spam_complaint' THEN 'complaint'
      WHEN 'hard_bounce' THEN 'hard_bounce'
      ELSE 'unsubscribe_link'
    END
  ),
  u.unsubscribed_at
FROM public.email_unsubscribes u
LEFT JOIN public.email_campaigns c ON c.id = u.source_campaign_id
WHERE u.contact_id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM public.contact_activity_logs l
    WHERE l.contact_id = u.contact_id
      AND l.action_type = 'campaign_unsubscribed'
      AND COALESCE((l.metadata->>'campaign_id'), '') = COALESCE(u.source_campaign_id::text, '')
  );