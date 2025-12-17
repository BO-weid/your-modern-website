-- ============================================
-- PHASE 1: SCHEMA BDD COMPLET - CRM WEID EDUCATION
-- ============================================

-- 1. SYSTÈME DE RÔLES SÉCURISÉ
-- ============================================

-- Créer l'enum pour les rôles
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

-- Table des rôles utilisateurs (séparée pour éviter les attaques d'escalade de privilèges)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Fonction sécurisée pour vérifier les rôles (SECURITY DEFINER évite la récursion RLS)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Fonction pour vérifier si l'utilisateur est admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = auth.uid()
      AND role = 'admin'
  )
$$;

-- Politiques RLS pour user_roles
CREATE POLICY "Admins can manage user_roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Migrer les admins existants depuis profiles vers user_roles
INSERT INTO public.user_roles (user_id, role)
SELECT user_id, 'admin'::app_role
FROM public.profiles
WHERE role = 'admin'
ON CONFLICT (user_id, role) DO NOTHING;

-- 2. ENRICHIR LA TABLE CONTACTS
-- ============================================

-- Créer l'enum pour les statuts CRM
CREATE TYPE public.contact_status AS ENUM (
  'nouveau',
  'a_contacter',
  'contacte',
  'froid',
  'tiede',
  'a_relancer',
  'prevoir_cours',
  'assister_cours',
  'reunion_info',
  'candidature',
  'candidature_partielle',
  'inscription',
  'liste_attente',
  'refus',
  'poubelle'
);

-- Ajouter les nouvelles colonnes à contacts
ALTER TABLE public.contacts
  ADD COLUMN IF NOT EXISTS civilite TEXT,
  ADD COLUMN IF NOT EXISTS date_naissance DATE,
  ADD COLUMN IF NOT EXISTS ville TEXT,
  ADD COLUMN IF NOT EXISTS code_postal TEXT,
  ADD COLUMN IF NOT EXISTS lycee_origine TEXT,
  ADD COLUMN IF NOT EXISTS classe TEXT,
  ADD COLUMN IF NOT EXISTS profil TEXT,
  ADD COLUMN IF NOT EXISTS specialites TEXT[],
  ADD COLUMN IF NOT EXISTS discipline_artistique TEXT,
  ADD COLUMN IF NOT EXISTS lv1 TEXT,
  ADD COLUMN IF NOT EXISTS lv2 TEXT,
  ADD COLUMN IF NOT EXISTS programs_interested TEXT[],
  ADD COLUMN IF NOT EXISTS first_interaction_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS utm_source TEXT,
  ADD COLUMN IF NOT EXISTS utm_medium TEXT,
  ADD COLUMN IF NOT EXISTS utm_campaign TEXT,
  ADD COLUMN IF NOT EXISTS utm_content TEXT,
  ADD COLUMN IF NOT EXISTS meta_campaign_id TEXT,
  ADD COLUMN IF NOT EXISTS fbclid TEXT;

-- Mettre à jour les politiques RLS de contacts pour utiliser is_admin()
DROP POLICY IF EXISTS "Admins can manage contacts" ON public.contacts;

CREATE POLICY "Admins can manage contacts"
ON public.contacts
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Public can insert contacts"
ON public.contacts
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- 3. TABLE INTERACTIONS
-- ============================================

CREATE TABLE public.interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id UUID REFERENCES public.contacts(id) ON DELETE CASCADE NOT NULL,
  interaction_type TEXT NOT NULL,
  form_source TEXT,
  program TEXT,
  needs_expressed TEXT,
  comments TEXT,
  event_type TEXT,
  event_date TIMESTAMPTZ,
  majeures_choisies TEXT[],
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  fbclid TEXT,
  raw_data JSONB,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage interactions"
ON public.interactions
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Public can insert interactions"
ON public.interactions
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Index pour les recherches fréquentes
CREATE INDEX idx_interactions_contact_id ON public.interactions(contact_id);
CREATE INDEX idx_interactions_type ON public.interactions(interaction_type);
CREATE INDEX idx_interactions_program ON public.interactions(program);

-- 4. TABLE CANDIDATURES
-- ============================================

CREATE TYPE public.candidature_status AS ENUM (
  'en_cours',
  'complete',
  'en_review',
  'entretien_planifie',
  'entretien_passe',
  'accepte',
  'refuse',
  'liste_attente',
  'inscrit',
  'abandonne'
);

CREATE TABLE public.candidatures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id UUID REFERENCES public.contacts(id) ON DELETE CASCADE NOT NULL,
  program TEXT NOT NULL,
  status public.candidature_status DEFAULT 'en_cours',
  niveau TEXT,
  majeures TEXT[],
  specialites TEXT[],
  bulletins_urls TEXT[],
  copies_bac_urls TEXT[],
  cv_url TEXT,
  lettre_motivation_url TEXT,
  motivation TEXT,
  notes_admin TEXT,
  tally_submission_id TEXT,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.candidatures ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage candidatures"
ON public.candidatures
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Public can insert candidatures"
ON public.candidatures
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Index
CREATE INDEX idx_candidatures_contact_id ON public.candidatures(contact_id);
CREATE INDEX idx_candidatures_program ON public.candidatures(program);
CREATE INDEX idx_candidatures_status ON public.candidatures(status);

-- Trigger pour updated_at
CREATE TRIGGER update_candidatures_updated_at
BEFORE UPDATE ON public.candidatures
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- 5. TABLE PARENTS
-- ============================================

CREATE TABLE public.parents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id UUID REFERENCES public.contacts(id) ON DELETE CASCADE NOT NULL,
  relation TEXT DEFAULT 'parent1',
  civilite TEXT,
  prenom TEXT,
  nom TEXT,
  email TEXT,
  telephone TEXT,
  ville TEXT,
  code_postal TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.parents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage parents"
ON public.parents
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Public can insert parents"
ON public.parents
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Index
CREATE INDEX idx_parents_contact_id ON public.parents(contact_id);

-- Trigger pour updated_at
CREATE TRIGGER update_parents_updated_at
BEFORE UPDATE ON public.parents
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- 6. TABLE HR_APPLICATIONS
-- ============================================

CREATE TYPE public.hr_status AS ENUM (
  'nouveau',
  'en_review',
  'entretien_planifie',
  'entretien_passe',
  'accepte',
  'refuse',
  'archive'
);

CREATE TABLE public.hr_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id UUID REFERENCES public.contacts(id) ON DELETE CASCADE NOT NULL,
  position_type TEXT,
  cv_url TEXT NOT NULL,
  motivation TEXT,
  qualifications TEXT,
  comments TEXT,
  status public.hr_status DEFAULT 'nouveau',
  notes_admin TEXT,
  tally_submission_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.hr_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage hr_applications"
ON public.hr_applications
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Public can insert hr_applications"
ON public.hr_applications
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Index
CREATE INDEX idx_hr_applications_contact_id ON public.hr_applications(contact_id);
CREATE INDEX idx_hr_applications_status ON public.hr_applications(status);

-- Trigger pour updated_at
CREATE TRIGGER update_hr_applications_updated_at
BEFORE UPDATE ON public.hr_applications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- 7. TABLE EMAIL_EVENTS
-- ============================================

CREATE TABLE public.email_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id UUID REFERENCES public.contacts(id) ON DELETE CASCADE NOT NULL,
  email_type TEXT NOT NULL,
  program TEXT,
  subject TEXT,
  recipient_email TEXT,
  resend_email_id TEXT,
  status TEXT DEFAULT 'sent',
  sent_at TIMESTAMPTZ DEFAULT now(),
  opened_at TIMESTAMPTZ,
  clicked_at TIMESTAMPTZ,
  bounced_at TIMESTAMPTZ,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.email_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage email_events"
ON public.email_events
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "System can insert email_events"
ON public.email_events
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Index
CREATE INDEX idx_email_events_contact_id ON public.email_events(contact_id);
CREATE INDEX idx_email_events_resend_id ON public.email_events(resend_email_id);

-- 8. METTRE À JOUR LES AUTRES TABLES POUR UTILISER is_admin()
-- ============================================

-- Analytics events
DROP POLICY IF EXISTS "Admins can view analytics" ON public.analytics_events;
CREATE POLICY "Admins can view analytics"
ON public.analytics_events
FOR SELECT
TO authenticated
USING (public.is_admin());

-- Blog posts
DROP POLICY IF EXISTS "Admins can manage blog posts" ON public.blog_posts;
CREATE POLICY "Admins can manage blog posts"
ON public.blog_posts
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Formations
DROP POLICY IF EXISTS "Admins can manage formations" ON public.formations;
CREATE POLICY "Admins can manage formations"
ON public.formations
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Enrollments
DROP POLICY IF EXISTS "Admins can manage enrollments" ON public.enrollments;
CREATE POLICY "Admins can manage enrollments"
ON public.enrollments
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Pages
DROP POLICY IF EXISTS "Admins can manage pages" ON public.pages;
CREATE POLICY "Admins can manage pages"
ON public.pages
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());