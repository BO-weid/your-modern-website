
-- Trigger function: bump last_activity_at on crm_talents whenever a new activity log is inserted
CREATE OR REPLACE FUNCTION public.bump_talent_last_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.crm_talents
  SET last_activity_at = GREATEST(COALESCE(last_activity_at, NEW.occurred_at), NEW.occurred_at),
      updated_at = now()
  WHERE id = NEW.talent_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_bump_talent_last_activity ON public.talent_activity_logs;
CREATE TRIGGER trg_bump_talent_last_activity
AFTER INSERT ON public.talent_activity_logs
FOR EACH ROW
EXECUTE FUNCTION public.bump_talent_last_activity();

-- Retroactive recompute: take max(occurred_at) from logs, fallback to created_at
UPDATE public.crm_talents t
SET last_activity_at = sub.max_occurred
FROM (
  SELECT talent_id, MAX(occurred_at) AS max_occurred
  FROM public.talent_activity_logs
  GROUP BY talent_id
) sub
WHERE t.id = sub.talent_id
  AND (t.last_activity_at IS NULL OR sub.max_occurred > t.last_activity_at);

UPDATE public.crm_talents
SET last_activity_at = COALESCE(date_contact, created_at)
WHERE last_activity_at IS NULL;
