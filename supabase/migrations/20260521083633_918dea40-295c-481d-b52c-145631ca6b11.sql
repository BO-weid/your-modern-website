
-- 1. Add tracking columns to crm_talents
ALTER TABLE public.crm_talents
  ADD COLUMN IF NOT EXISTS last_activity_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS reactivated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS interactions_count INT NOT NULL DEFAULT 1;

-- Backfill last_activity_at
UPDATE public.crm_talents
SET last_activity_at = COALESCE(updated_at, date_contact, created_at)
WHERE last_activity_at IS NULL;

ALTER TABLE public.crm_talents
  ALTER COLUMN last_activity_at SET DEFAULT now();

ALTER TABLE public.crm_talents
  ALTER COLUMN last_activity_at SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_crm_talents_last_activity_at
  ON public.crm_talents (last_activity_at DESC);

-- 2. Talent activity logs table
CREATE TABLE IF NOT EXISTS public.talent_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  talent_id UUID NOT NULL REFERENCES public.crm_talents(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  description TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_talent_activity_logs_talent_id
  ON public.talent_activity_logs (talent_id, occurred_at DESC);

ALTER TABLE public.talent_activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage talent_activity_logs"
  ON public.talent_activity_logs
  FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "System can insert talent_activity_logs"
  ON public.talent_activity_logs
  FOR INSERT
  WITH CHECK (true);

-- 3. Backfill an initial activity log for each existing talent
INSERT INTO public.talent_activity_logs (talent_id, action_type, description, occurred_at, metadata)
SELECT
  t.id,
  'brochure_request',
  'Première demande de brochure',
  COALESCE(t.date_contact, t.created_at),
  jsonb_build_object('backfilled', true, 'source', t.source)
FROM public.crm_talents t
WHERE NOT EXISTS (
  SELECT 1 FROM public.talent_activity_logs l WHERE l.talent_id = t.id
);
