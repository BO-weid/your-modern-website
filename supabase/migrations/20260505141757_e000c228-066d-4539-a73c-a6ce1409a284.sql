ALTER TABLE public.candidatures
ADD COLUMN IF NOT EXISTS parcoursup_relance boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_candidatures_parcoursup_relance
ON public.candidatures (parcoursup_relance)
WHERE parcoursup_relance = true;