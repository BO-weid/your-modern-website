-- Create stages table
CREATE TABLE public.stages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  target_audience TEXT,
  price_cents INTEGER,
  price_display TEXT,
  price_on_request BOOLEAN DEFAULT false,
  duration TEXT,
  duration_hours INTEGER,
  location TEXT,
  is_remote BOOLEAN DEFAULT false,
  address TEXT,
  dates_text TEXT,
  start_date DATE,
  end_date DATE,
  max_students INTEGER,
  features JSONB DEFAULT '[]'::jsonb,
  benefits JSONB DEFAULT '[]'::jsonb,
  calendly_url TEXT,
  form_url TEXT,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  stripe_product_id TEXT,
  stripe_price_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on stages
ALTER TABLE public.stages ENABLE ROW LEVEL SECURITY;

-- RLS policies for stages
CREATE POLICY "Public can view active stages" 
ON public.stages 
FOR SELECT 
USING (status = 'active');

CREATE POLICY "Admins can manage stages" 
ON public.stages 
FOR ALL 
USING (is_admin())
WITH CHECK (is_admin());

-- Create trigger for updated_at
CREATE TRIGGER update_stages_updated_at
BEFORE UPDATE ON public.stages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create stage_professors table
CREATE TABLE public.stage_professors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stage_id UUID NOT NULL REFERENCES public.stages(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  bio TEXT,
  photo_url TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on stage_professors
ALTER TABLE public.stage_professors ENABLE ROW LEVEL SECURITY;

-- RLS policies for stage_professors
CREATE POLICY "Public can view stage professors" 
ON public.stage_professors 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can manage stage professors" 
ON public.stage_professors 
FOR ALL 
USING (is_admin())
WITH CHECK (is_admin());

-- Create trigger for updated_at
CREATE TRIGGER update_stage_professors_updated_at
BEFORE UPDATE ON public.stage_professors
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create stage_enrollments table
CREATE TABLE public.stage_enrollments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stage_id UUID NOT NULL REFERENCES public.stages(id) ON DELETE RESTRICT,
  contact_id UUID NOT NULL REFERENCES public.contacts(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'pending',
  payment_status TEXT NOT NULL DEFAULT 'pending',
  stripe_session_id TEXT,
  stripe_payment_intent_id TEXT,
  invoice_number TEXT,
  invoice_url TEXT,
  amount_paid_cents INTEGER,
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on stage_enrollments
ALTER TABLE public.stage_enrollments ENABLE ROW LEVEL SECURITY;

-- RLS policies for stage_enrollments
CREATE POLICY "Admins can manage stage enrollments" 
ON public.stage_enrollments 
FOR ALL 
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "Public can insert stage enrollments" 
ON public.stage_enrollments 
FOR INSERT 
WITH CHECK (true);

-- Create trigger for updated_at
CREATE TRIGGER update_stage_enrollments_updated_at
BEFORE UPDATE ON public.stage_enrollments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert initial stage data from existing stages.ts
INSERT INTO public.stages (slug, title, subtitle, description, target_audience, price_cents, price_display, price_on_request, duration, duration_hours, location, is_remote, address, dates_text, features, benefits, calendly_url, status) VALUES
('pre-rentree', 'Stage Pré-rentrée', 'Préparer votre réussite en classe prépa ECG', 'Après avoir fait de sa classe préparatoire commerciale l''une des meilleures de France dès la première année d''existence, WeiD a rassemblé les professeurs les plus expérimentés pour lancer pour la première fois une offre de stage de pré-rentrée.', 'Le stage s''adresse aux étudiants de terminale qui vont rentrer en classe préparatoire et qui souhaitent arriver avec des bases solides et anticiper les notions essentielles en mathématiques. Ce stage est accessible aux étudiants se destinant aux mathématiques appliquées qu''approfondies.', 89000, '890€', false, '28 heures', 28, 'Distanciel', true, NULL, 'Du 18 au 31 août', '["2 semaines intensives en distanciel", "2 heures de cours de mathématiques par jour", "Travail personnel accompagné", "Accès aux replays de toutes les séances", "Documents récapitulatifs de séances", "Exercices supplémentaires pour maths approfondies"]'::jsonb, '["Gagner du temps à la rentrée et arriver serein en mathématiques", "Être au niveau sur la rigueur et rédaction", "Comprendre les attendus de précision des raisonnements en classe préparatoire", "Nos conseils méthodologiques pour progresser", "Profiter de cours dispensés par les professeurs de WeiD"]'::jsonb, 'https://calendly.com/simon-chaussende/rdv', 'active'),

('maths-appliquees-2a', 'Stage Maths Appliquées 2ème année', 'Pré-rentrée en mathématiques appliquées', 'Après avoir fait de sa classe préparatoire commerciale l''une des meilleures de France dès la première année d''existence, WeiD a rassemblé les professeurs les plus expérimentés pour un stage de pré-rentrée en mathématiques appliquées.', 'Le stage s''adresse aux étudiants de classe préparatoire (option mathématiques appliquées) qui passent en deuxième année et qui souhaitent arriver avec des bases solides et anticiper les notions essentielles du programme de deuxième année.', 65000, '650€', false, '15 heures', 15, '73 rue de Vaugirard, 75006 Paris', false, '73 rue de Vaugirard, 75006 Paris', 'Du 18 au 22 août', '["5 jours intensifs en présentiel", "3 heures de cours de mathématiques par jour", "Travail personnel accompagné", "Effectifs limités"]'::jsonb, '["Gagner du temps à la rentrée et arriver serein en mathématiques", "Être au niveau sur la rigueur et rédaction", "Anticiper les attendus de précision des raisonnements pour le concours", "Nos conseils méthodologiques pour progresser", "Profiter de cours dispensés par les professeurs de WeiD"]'::jsonb, 'https://calendly.com/vivien-blervacque-weid/30min', 'active'),

('weid-ascension', 'WeiD Ascension', 'L''accompagnement en maths qui fait la différence', 'Après avoir propulsé sa classe préparatoire ECG parmi les meilleures de France dès sa première année, WeiD va plus loin. Depuis 2022, nous rassemblons les meilleurs professeurs pour faire réussir chaque étudiant. Un programme hebdomadaire en mathématiques, en petits groupes, sur place ou à distance, renforcé par des sessions ciblées dans les autres matières.', 'Cet accompagnement complète votre formation principale et s''adresse aux étudiants de deuxième année et cubes qui visent l''excellence et veulent intégrer l''École de leurs rêves.', NULL, 'Sur demande', true, '22 semaines', NULL, 'Présentiel ou distanciel', false, NULL, 'Année scolaire complète', '["2h par semaine en présence ou à distance", "+30 annales corrigées (HEC, ESSEC, EM Lyon, EDHEC...)", "Un concours blanc corrigé par nos professeurs", "Sessions pour exceller dans les matières littéraires", "Accompagnement méthodologique tout au long de l''année", "Coaching individuel aux moments clés", "Accès aux replays et fiches récapitulatives"]'::jsonb, '["Maîtriser les fondamentaux en mathématiques", "Identifier et réussir les exercices qui font la différence aux concours", "Bénéficier de la méthode WeiD Prépa qui a déjà prouvé son efficacité", "Adopter un état d''esprit conquérant"]'::jsonb, 'https://calendly.com/simon-chaussende/rdv', 'active'),

('suivi-annuel', 'Suivi Annuel', 'Accompagnement personnalisé vers la prépa', 'Un programme d''accompagnement sur mesure pour les élèves souhaitant intégrer une classe préparatoire. Un suivi régulier et personnalisé pour préparer votre réussite dès le lycée.', 'Ce programme s''adresse aux lycéens en Première et Terminale souhaitant se préparer à l''exigence de la classe préparatoire et maximiser leurs chances de réussite.', NULL, 'À définir', true, 'Année scolaire', NULL, 'À définir', false, NULL, 'À définir', '["Suivi personnalisé régulier", "Préparation aux méthodes de travail de prépa", "Renforcement en mathématiques", "Conseils d''orientation personnalisés"]'::jsonb, '["Arriver préparé dès le premier jour de prépa", "Acquérir les bonnes méthodes de travail", "Renforcer vos bases en mathématiques", "Bénéficier d''un accompagnement personnalisé"]'::jsonb, NULL, 'active'),

('summer-school', 'Summer School Maths & Sport', 'Allier mathématiques et sport durant l''été', 'Une formule unique qui combine renforcement en mathématiques et activités sportives. Préparez-vous mentalement et physiquement à intégrer une classe préparatoire tout en profitant de l''été.', 'Ce programme s''adresse aux futurs préparationnaires souhaitant combiner préparation académique intensive et activités sportives pour arriver en forme physique et mentale à la rentrée.', NULL, 'À définir', true, 'À définir', NULL, 'À définir', false, NULL, 'Été', '["Cours de mathématiques intensifs le matin", "Activités sportives l''après-midi", "Hébergement sur place", "Encadrement par des professeurs WeiD"]'::jsonb, '["Renforcer vos bases en mathématiques", "Améliorer votre condition physique", "Développer un esprit d''équipe", "Profiter d''un cadre stimulant"]'::jsonb, NULL, 'active');

-- Insert professor for maths-appliquees-2a stage
INSERT INTO public.stage_professors (stage_id, name, bio) 
SELECT id, 'Jacques Mallet', 'Agrégé de mathématiques, professeur de chaire supérieure au lycée Saint Louis de 2001 à 2014, Jacques Malet fut aussi concepteur de sujets, correcteur et interrogateur pour HEC de 2010 à 2020, fonction qu''il assume à l''université Claude Bernard de Lyon I dans le cadre du concours d''entrée dans les écoles d''actuariat et de statistique (BECEAS). Il est par ailleurs diplômé de l''ISUP et possède un PhD en statistiques de Rutgers University, New Jersey.'
FROM public.stages WHERE slug = 'maths-appliquees-2a';