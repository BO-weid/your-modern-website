
-- Table for final enrollment registrations
CREATE TABLE public.inscriptions_finales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Personal info
  civilite text,
  prenom text NOT NULL,
  nom text NOT NULL,
  date_naissance date NOT NULL,
  lieu_naissance text NOT NULL,
  adresse text NOT NULL,
  ville text,
  code_postal text,
  telephone text,
  email text NOT NULL,
  etablissement_actuel text,
  -- Academic
  mention_bac text,
  programme text NOT NULL, -- ECG / MPSI
  niveau_inscription text NOT NULL, -- premiere_annee / carre / cube
  option_choisie text, -- ESH / HGG (only for ECG)
  lv1 text,
  lv2 text,
  option_maths_cube text, -- only for cube students
  majeures_interets text[], -- finance, technologie, droit, environnement, culture
  taille_tshirt text,
  -- Parents
  parent1_civilite text,
  parent1_prenom text,
  parent1_nom text,
  parent1_email text,
  parent1_telephone text,
  parent1_profession text,
  parent2_civilite text,
  parent2_prenom text,
  parent2_nom text,
  parent2_email text,
  parent2_telephone text,
  parent2_profession text,
  -- Photo
  photo_identite_url text,
  -- Extra
  passions text,
  commentaires text,
  -- Contact link (optional)
  contact_id uuid REFERENCES public.contacts(id),
  -- Metadata
  status text NOT NULL DEFAULT 'nouveau',
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.inscriptions_finales ENABLE ROW LEVEL SECURITY;

-- Public can insert (form submission)
CREATE POLICY "Public can insert inscriptions_finales"
  ON public.inscriptions_finales FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Admins can manage all
CREATE POLICY "Admins can manage inscriptions_finales"
  ON public.inscriptions_finales FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- Create storage bucket for identity photos
INSERT INTO storage.buckets (id, name, public) VALUES ('inscriptions-photos', 'inscriptions-photos', false);

-- Storage policies for inscriptions-photos bucket
CREATE POLICY "Anyone can upload inscription photos"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'inscriptions-photos');

CREATE POLICY "Admins can view inscription photos"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'inscriptions-photos' AND (SELECT is_admin()));

CREATE POLICY "Admins can delete inscription photos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'inscriptions-photos' AND (SELECT is_admin()));
