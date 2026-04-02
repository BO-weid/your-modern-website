
-- Delete related data first, then contacts imported in bulk on April 1st (14:14 to 14:23)
-- These are CSV-imported contacts, not organic ones

-- Delete interactions linked to bulk-imported contacts
DELETE FROM interactions WHERE contact_id IN (
  SELECT id FROM contacts 
  WHERE created_at::date = '2026-04-01' 
  AND created_at >= '2026-04-01 14:14:00+00' 
  AND created_at <= '2026-04-01 14:23:00+00'
  AND source NOT IN ('brochure', 'candidature', 'jpo', 'JPO', 'contact', 'stage_checkout', 'Nous contacter')
);

-- Delete email_events linked to bulk-imported contacts
DELETE FROM email_events WHERE contact_id IN (
  SELECT id FROM contacts 
  WHERE created_at::date = '2026-04-01' 
  AND created_at >= '2026-04-01 14:14:00+00' 
  AND created_at <= '2026-04-01 14:23:00+00'
  AND source NOT IN ('brochure', 'candidature', 'jpo', 'JPO', 'contact', 'stage_checkout', 'Nous contacter')
);

-- Delete candidatures linked to bulk-imported contacts
DELETE FROM candidatures WHERE contact_id IN (
  SELECT id FROM contacts 
  WHERE created_at::date = '2026-04-01' 
  AND created_at >= '2026-04-01 14:14:00+00' 
  AND created_at <= '2026-04-01 14:23:00+00'
  AND source NOT IN ('brochure', 'candidature', 'jpo', 'JPO', 'contact', 'stage_checkout', 'Nous contacter')
);

-- Delete brochure_follow_ups linked to bulk-imported contacts
DELETE FROM brochure_follow_ups WHERE contact_id IN (
  SELECT id FROM contacts 
  WHERE created_at::date = '2026-04-01' 
  AND created_at >= '2026-04-01 14:14:00+00' 
  AND created_at <= '2026-04-01 14:23:00+00'
  AND source NOT IN ('brochure', 'candidature', 'jpo', 'JPO', 'contact', 'stage_checkout', 'Nous contacter')
);

-- Delete email_reminders linked to bulk-imported contacts
DELETE FROM email_reminders WHERE contact_id IN (
  SELECT id FROM contacts 
  WHERE created_at::date = '2026-04-01' 
  AND created_at >= '2026-04-01 14:14:00+00' 
  AND created_at <= '2026-04-01 14:23:00+00'
  AND source NOT IN ('brochure', 'candidature', 'jpo', 'JPO', 'contact', 'stage_checkout', 'Nous contacter')
);

-- Delete contact_activity_logs
DELETE FROM contact_activity_logs WHERE contact_id IN (
  SELECT id FROM contacts 
  WHERE created_at::date = '2026-04-01' 
  AND created_at >= '2026-04-01 14:14:00+00' 
  AND created_at <= '2026-04-01 14:23:00+00'
  AND source NOT IN ('brochure', 'candidature', 'jpo', 'JPO', 'contact', 'stage_checkout', 'Nous contacter')
);

-- Finally, delete the bulk-imported contacts themselves
DELETE FROM contacts 
WHERE created_at::date = '2026-04-01' 
AND created_at >= '2026-04-01 14:14:00+00' 
AND created_at <= '2026-04-01 14:23:00+00'
AND source NOT IN ('brochure', 'candidature', 'jpo', 'JPO', 'contact', 'stage_checkout', 'Nous contacter');
