
-- 1. Make last_activity_at nullable and drop the now() default
ALTER TABLE public.crm_talents ALTER COLUMN last_activity_at DROP NOT NULL;
ALTER TABLE public.crm_talents ALTER COLUMN last_activity_at DROP DEFAULT;

-- 2. Recompute last_activity_at from real activity signals
WITH activity AS (
  SELECT t.id AS talent_id,
    GREATEST(
      (SELECT MAX(i.submitted_at) FROM public.interactions i WHERE i.contact_id = t.contact_id),
      (SELECT MAX(COALESCE(b.updated_at, b.created_at)) FROM public.brochure_follow_ups b WHERE b.contact_id = t.contact_id),
      (SELECT MAX(l.created_at) FROM public.contact_activity_logs l WHERE l.contact_id = t.contact_id),
      (SELECT MAX(COALESCE(c.submitted_at, c.updated_at, c.created_at)) FROM public.candidatures c WHERE c.contact_id = t.contact_id),
      (SELECT MAX(e.created_at) FROM public.email_events e
         JOIN public.contacts ct ON lower(btrim(ct.email)) = lower(btrim(e.recipient_email))
         WHERE ct.id = t.contact_id)
    ) AS new_last_activity
  FROM public.crm_talents t
)
UPDATE public.crm_talents t
SET last_activity_at = a.new_last_activity,
    updated_at = now()
FROM activity a
WHERE a.talent_id = t.id;
