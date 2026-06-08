
WITH activity AS (
  SELECT t.id AS talent_id, MAX(a.dt) AS last_dt
  FROM crm_talents t
  LEFT JOIN LATERAL (
    SELECT COALESCE(i.submitted_at, i.created_at) AS dt
      FROM interactions i WHERE i.contact_id = t.contact_id
    UNION ALL
    SELECT COALESCE(b.updated_at, b.created_at)
      FROM brochure_follow_ups b WHERE b.contact_id = t.contact_id
    UNION ALL
    SELECT l.created_at
      FROM contact_activity_logs l WHERE l.contact_id = t.contact_id
    UNION ALL
    SELECT COALESCE(c.submitted_at, c.updated_at, c.created_at)
      FROM candidatures c WHERE c.contact_id = t.contact_id
    UNION ALL
    SELECT e.created_at
      FROM email_events e
      JOIN contacts ct ON lower(btrim(ct.email)) = lower(btrim(e.recipient_email))
      WHERE ct.id = t.contact_id
  ) a ON TRUE
  WHERE t.contact_id IS NOT NULL
  GROUP BY t.id
)
UPDATE crm_talents t
SET last_activity_at = activity.last_dt
FROM activity
WHERE t.id = activity.talent_id
  AND activity.last_dt IS DISTINCT FROM t.last_activity_at;
