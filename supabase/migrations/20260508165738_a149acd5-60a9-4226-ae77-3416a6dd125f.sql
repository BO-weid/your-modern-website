ALTER TABLE public.candidatures
  ADD COLUMN IF NOT EXISTS relance_envoyee_at timestamptz,
  ADD COLUMN IF NOT EXISTS relance_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS relance_par uuid;