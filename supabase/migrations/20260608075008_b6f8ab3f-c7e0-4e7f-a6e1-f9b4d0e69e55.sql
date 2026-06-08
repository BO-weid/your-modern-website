ALTER TABLE public.inscriptions_finales_echeances
  ADD COLUMN IF NOT EXISTS paye boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS date_paiement date NULL;