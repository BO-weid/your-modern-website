
CREATE TABLE IF NOT EXISTS public.backfill_talents_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  started_at timestamptz NOT NULL,
  ended_at timestamptz NOT NULL,
  duration_ms numeric NOT NULL,
  result jsonb NOT NULL
);
ALTER TABLE public.backfill_talents_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read backfill_talents_runs"
  ON public.backfill_talents_runs FOR SELECT USING (is_admin());

DO $$
DECLARE
  v_start timestamptz := clock_timestamp();
  v_result jsonb;
  v_end timestamptz;
BEGIN
  v_result := public.backfill_talents_real();
  v_end := clock_timestamp();
  INSERT INTO public.backfill_talents_runs (started_at, ended_at, duration_ms, result)
  VALUES (v_start, v_end, EXTRACT(EPOCH FROM (v_end - v_start)) * 1000, v_result);
END$$;
