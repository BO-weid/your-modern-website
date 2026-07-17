-- Codes promo à montant fixe + restriction par stage
-- (remises internes étudiants WeiD : -100 € pré-rentrée, -60 € maths appli 2A)

ALTER TABLE public.promo_codes
  ALTER COLUMN discount_percent DROP NOT NULL;

ALTER TABLE public.promo_codes
  ADD COLUMN discount_amount_cents integer,
  ADD COLUMN stage_slug text;

-- Exactement un des deux types de remise doit être renseigné
ALTER TABLE public.promo_codes
  ADD CONSTRAINT promo_codes_discount_type_check
  CHECK (num_nonnulls(discount_percent, discount_amount_cents) = 1);

-- Le type de retour change -> DROP puis CREATE
DROP FUNCTION IF EXISTS public.validate_promo_code(text);

CREATE OR REPLACE FUNCTION public.validate_promo_code(p_code text, p_stage_slug text DEFAULT NULL)
 RETURNS TABLE(code text, discount_percent integer, discount_amount_cents integer, stage_slug text, partner_name text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT pc.code, pc.discount_percent, pc.discount_amount_cents, pc.stage_slug, pc.partner_name
  FROM public.promo_codes pc
  WHERE upper(pc.code) = upper(trim(p_code))
    AND pc.active
    AND (pc.valid_from IS NULL OR pc.valid_from <= current_date)
    AND (pc.valid_until IS NULL OR pc.valid_until >= current_date)
    -- Code restreint à un stage : rejeté si le stage demandé ne correspond pas.
    -- Si l'appelant ne fournit pas de slug (ancien front), on renvoie la ligne,
    -- l'edge function ré-applique la restriction côté serveur.
    AND (pc.stage_slug IS NULL OR p_stage_slug IS NULL OR pc.stage_slug = p_stage_slug);
$function$;

GRANT EXECUTE ON FUNCTION public.validate_promo_code(text, text) TO anon, authenticated;
