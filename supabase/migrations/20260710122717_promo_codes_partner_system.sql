-- Codes promo partenaires (ex. HODEA10 — partenariat Hodéa) appliqués au checkout des stages
CREATE TABLE public.promo_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  partner_name text,
  description text,
  discount_percent integer NOT NULL CHECK (discount_percent BETWEEN 1 AND 100),
  active boolean NOT NULL DEFAULT true,
  valid_from date,
  valid_until date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;

-- Gestion réservée aux admins ; pas de SELECT public (la validation passe par la RPC)
CREATE POLICY "Admins can manage promo codes"
  ON public.promo_codes
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE TRIGGER update_promo_codes_updated_at
  BEFORE UPDATE ON public.promo_codes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Validation publique d'un code sans exposer la liste des codes
CREATE OR REPLACE FUNCTION public.validate_promo_code(p_code text)
RETURNS TABLE (code text, discount_percent integer, partner_name text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT pc.code, pc.discount_percent, pc.partner_name
  FROM public.promo_codes pc
  WHERE upper(pc.code) = upper(trim(p_code))
    AND pc.active
    AND (pc.valid_from IS NULL OR pc.valid_from <= current_date)
    AND (pc.valid_until IS NULL OR pc.valid_until >= current_date);
$$;

GRANT EXECUTE ON FUNCTION public.validate_promo_code(text) TO anon, authenticated;

-- Traçabilité du code utilisé sur chaque inscription (relevé mensuel partenaire)
ALTER TABLE public.stage_enrollments
  ADD COLUMN promo_code text,
  ADD COLUMN promo_discount_cents integer;

INSERT INTO public.promo_codes (code, partner_name, description, discount_percent)
VALUES ('HODEA10', 'Hodea', 'Partenariat Hodéa — réduction de 10% sur les stages', 10);
