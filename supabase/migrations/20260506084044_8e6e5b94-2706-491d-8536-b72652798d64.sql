
-- 1) Identify deletable contacts: only school-talents brochure interactions, no other CRM data
WITH st_contacts AS (
  SELECT DISTINCT contact_id AS id
  FROM interactions
  WHERE interaction_type = 'brochure' AND program = 'school-talents'
),
deletable AS (
  SELECT s.id FROM st_contacts s
  WHERE NOT EXISTS (SELECT 1 FROM interactions i WHERE i.contact_id = s.id AND NOT (i.interaction_type='brochure' AND i.program='school-talents'))
    AND NOT EXISTS (SELECT 1 FROM candidatures c WHERE c.contact_id = s.id)
    AND NOT EXISTS (SELECT 1 FROM enrollments e WHERE e.contact_id = s.id)
    AND NOT EXISTS (SELECT 1 FROM hr_applications h WHERE h.contact_id = s.id)
    AND NOT EXISTS (SELECT 1 FROM inscriptions_finales f WHERE f.contact_id = s.id)
    AND NOT EXISTS (SELECT 1 FROM contact_stage_interests x WHERE x.contact_id = s.id)
    AND NOT EXISTS (SELECT 1 FROM inbox_emails ie WHERE ie.contact_id = s.id)
)
DELETE FROM email_open_history
WHERE email_event_id IN (SELECT id FROM email_events WHERE contact_id IN (SELECT id FROM deletable));

WITH st_contacts AS (
  SELECT DISTINCT contact_id AS id
  FROM interactions
  WHERE interaction_type = 'brochure' AND program = 'school-talents'
),
deletable AS (
  SELECT s.id FROM st_contacts s
  WHERE NOT EXISTS (SELECT 1 FROM interactions i WHERE i.contact_id = s.id AND NOT (i.interaction_type='brochure' AND i.program='school-talents'))
    AND NOT EXISTS (SELECT 1 FROM candidatures c WHERE c.contact_id = s.id)
    AND NOT EXISTS (SELECT 1 FROM enrollments e WHERE e.contact_id = s.id)
    AND NOT EXISTS (SELECT 1 FROM hr_applications h WHERE h.contact_id = s.id)
    AND NOT EXISTS (SELECT 1 FROM inscriptions_finales f WHERE f.contact_id = s.id)
    AND NOT EXISTS (SELECT 1 FROM contact_stage_interests x WHERE x.contact_id = s.id)
    AND NOT EXISTS (SELECT 1 FROM inbox_emails ie WHERE ie.contact_id = s.id)
)
DELETE FROM email_events WHERE contact_id IN (SELECT id FROM deletable);

DELETE FROM brochure_follow_ups
WHERE interaction_id IN (
  SELECT id FROM interactions WHERE interaction_type='brochure' AND program='school-talents'
);

DELETE FROM interactions
WHERE interaction_type='brochure' AND program='school-talents';

WITH st_contacts AS (
  SELECT id FROM contacts
),
remaining AS (
  -- contacts that still appear in any meaningful CRM Prepa table
  SELECT contact_id AS id FROM interactions
  UNION SELECT contact_id FROM candidatures
  UNION SELECT contact_id FROM enrollments
  UNION SELECT contact_id FROM hr_applications
  UNION SELECT contact_id FROM inscriptions_finales WHERE contact_id IS NOT NULL
  UNION SELECT contact_id FROM contact_stage_interests
  UNION SELECT contact_id FROM inbox_emails WHERE contact_id IS NOT NULL
  UNION SELECT contact_id FROM email_events
)
DELETE FROM contacts c
WHERE c.id IN (
  -- only delete contacts that came in via crm_talents (linked by email)
  SELECT c2.id FROM contacts c2
  JOIN crm_talents t ON lower(trim(t.email)) = lower(trim(c2.email))
  WHERE c2.id NOT IN (SELECT id FROM remaining WHERE id IS NOT NULL)
);
