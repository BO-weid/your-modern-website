
CREATE TABLE public.crm_talents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date_contact TIMESTAMP WITH TIME ZONE DEFAULT now(),
  prenom TEXT,
  nom TEXT,
  commentaire TEXT,
  nature_lead TEXT,
  discipline TEXT,
  niveau_etudes TEXT,
  statut_contact TEXT,
  qualification TEXT,
  source TEXT,
  artiste_sportif TEXT,
  email TEXT,
  telephone TEXT,
  commentaires TEXT,
  date_next_step DATE,
  artiste_ou_sportif TEXT,
  dernier_contact DATE,
  next_step TEXT,
  quelle_classe TEXT,
  boucle_mail TEXT,
  priorite TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.crm_talents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage crm_talents" ON public.crm_talents
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
