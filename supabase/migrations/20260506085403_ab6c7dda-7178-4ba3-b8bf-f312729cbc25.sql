
CREATE TABLE public.summer_camp_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  classe text NOT NULL,
  filiere_prepa text NOT NULL,
  formule text NOT NULL CHECK (formule IN ('aventure','tennis')),
  comments text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_adset text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.summer_camp_registrations ENABLE ROW LEVEL SECURITY;

-- Public can submit registrations
CREATE POLICY "Anyone can submit a summer camp registration"
ON public.summer_camp_registrations
FOR INSERT
WITH CHECK (true);

-- Only admins can view/manage
CREATE POLICY "Admins can view summer camp registrations"
ON public.summer_camp_registrations
FOR SELECT
USING (public.is_admin());

CREATE POLICY "Admins can update summer camp registrations"
ON public.summer_camp_registrations
FOR UPDATE
USING (public.is_admin());

CREATE POLICY "Admins can delete summer camp registrations"
ON public.summer_camp_registrations
FOR DELETE
USING (public.is_admin());

CREATE TRIGGER update_summer_camp_registrations_updated_at
BEFORE UPDATE ON public.summer_camp_registrations
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_summer_camp_registrations_email ON public.summer_camp_registrations(lower(email));
CREATE INDEX idx_summer_camp_registrations_created_at ON public.summer_camp_registrations(created_at DESC);
