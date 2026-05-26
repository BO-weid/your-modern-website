
ALTER TABLE public.inscriptions_finales ALTER COLUMN niveau_inscription DROP NOT NULL;

ALTER TABLE public.inscriptions_finales
  ADD COLUMN IF NOT EXISTS frais_scolarite_cents bigint NULL,
  ADD COLUMN IF NOT EXISTS frais_scolarite_notes text NULL,
  ADD COLUMN IF NOT EXISTS structure_sport_art text NULL,
  ADD COLUMN IF NOT EXISTS referent_prenom text NULL,
  ADD COLUMN IF NOT EXISTS referent_nom text NULL,
  ADD COLUMN IF NOT EXISTS referent_email text NULL,
  ADD COLUMN IF NOT EXISTS referent_telephone text NULL;

CREATE TABLE IF NOT EXISTS public.inscriptions_finales_echeances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inscription_id uuid NOT NULL REFERENCES public.inscriptions_finales(id) ON DELETE CASCADE,
  libelle text NOT NULL DEFAULT '',
  pourcentage numeric(6,2) NULL,
  montant_cents bigint NULL,
  date_echeance date NULL,
  ordre integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_echeances_inscription ON public.inscriptions_finales_echeances(inscription_id);

ALTER TABLE public.inscriptions_finales_echeances ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage echeances" ON public.inscriptions_finales_echeances;
CREATE POLICY "Admins manage echeances"
  ON public.inscriptions_finales_echeances
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP TRIGGER IF EXISTS update_echeances_updated_at ON public.inscriptions_finales_echeances;
CREATE TRIGGER update_echeances_updated_at
  BEFORE UPDATE ON public.inscriptions_finales_echeances
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
