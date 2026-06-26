-- Aide à la décision recrutement Khûbe
-- Tables: khube_coefficients (grilles de pondération éditables) + khube_candidates (historique + nouveaux candidats)

-- 1. Coefficients (4 grilles éditables: HEC, ESSEC, EML, EDHEC)
CREATE TABLE public.khube_coefficients (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  grille TEXT NOT NULL UNIQUE,
  libelle TEXT,
  ordre INTEGER NOT NULL DEFAULT 0,
  coef_synthese NUMERIC NOT NULL DEFAULT 0,
  coef_lva NUMERIC NOT NULL DEFAULT 0,
  coef_lvb NUMERIC NOT NULL DEFAULT 0,
  coef_cg_eml NUMERIC NOT NULL DEFAULT 0,
  coef_cg_essec NUMERIC NOT NULL DEFAULT 0,
  coef_maths1 NUMERIC NOT NULL DEFAULT 0,
  coef_maths_em NUMERIC NOT NULL DEFAULT 0,
  coef_maths_edhec NUMERIC NOT NULL DEFAULT 0,
  coef_maths2 NUMERIC NOT NULL DEFAULT 0,
  coef_esh_escp NUMERIC NOT NULL DEFAULT 0,
  coef_esh_essec NUMERIC NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 2. Candidats (notes du concours écrit + issue du recrutement)
CREATE TABLE public.khube_candidates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nom TEXT NOT NULL,
  prenom TEXT,
  annee INTEGER,
  approche BOOLEAN NOT NULL DEFAULT false,
  proposition TEXT,
  acceptation TEXT,
  note_synthese NUMERIC,
  note_lva NUMERIC,
  note_lvb NUMERIC,
  note_cg_eml NUMERIC,
  note_cg_essec NUMERIC,
  note_maths1 NUMERIC,
  note_maths_em NUMERIC,
  note_maths_edhec NUMERIC,
  note_maths2 NUMERIC,
  note_esh_escp NUMERIC,
  note_esh_essec NUMERIC,
  est_historique BOOLEAN NOT NULL DEFAULT false,
  notes_admin TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_khube_candidates_est_historique ON public.khube_candidates(est_historique);
CREATE INDEX idx_khube_candidates_annee ON public.khube_candidates(annee);

-- 3. RLS (admin uniquement)
ALTER TABLE public.khube_coefficients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.khube_candidates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage khube_coefficients"
ON public.khube_coefficients FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Admins can manage khube_candidates"
ON public.khube_candidates FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- 4. Triggers updated_at
CREATE TRIGGER update_khube_coefficients_updated_at
BEFORE UPDATE ON public.khube_coefficients
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_khube_candidates_updated_at
BEFORE UPDATE ON public.khube_candidates
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 5. Seed des 4 grilles de pondération (valeurs de l'Excel "Aide à la décision")
INSERT INTO public.khube_coefficients
  (grille, libelle, ordre, coef_synthese, coef_lva, coef_lvb, coef_cg_eml, coef_cg_essec, coef_maths1, coef_maths_em, coef_maths_edhec, coef_maths2, coef_esh_escp, coef_esh_essec)
VALUES
  ('HEC',   'Coefficients HEC',   1, 3, 6, 4, 4, 4, 5, 4, 4, 5, 6, 5),
  ('ESSEC', 'Coefficients ESSEC', 2, 2, 4, 2, 0, 5, 6, 0, 0, 5, 0, 6),
  ('EML',   'Coefficients EML',   3, 2, 4, 2, 5, 0, 0, 8, 0, 3, 6, 0),
  ('EDHEC', 'Coefficients EDHEC', 4, 2, 5, 2, 0, 4, 0, 0, 8, 2, 0, 7);

-- 6. Import des candidats historiques (concours 2024-2025)
INSERT INTO public.khube_candidates (nom, prenom, annee, approche, proposition, acceptation, note_synthese, note_lva, note_lvb, note_cg_eml, note_cg_essec, note_maths1, note_maths_em, note_maths_edhec, note_maths2, note_esh_escp, note_esh_essec, est_historique) VALUES
('DALVERNY', 'Oriane', NULL, false, NULL, 'Elle ne khube pas', 11.0, 16.55, 11.5, 17.0, 13.0, 15.5, 15.5, 15.8, 15.8, 17.0, 13.0, true),
('BOUBLIL', 'Mathilde', NULL, false, NULL, NULL, 10.0, 15.45, 9.3, 11.0, 12.0, 16.43, 17.3, 19.9, 13.64, 13.0, 15.0, true),
('CHEKROUN', 'Hugo', NULL, false, NULL, NULL, 7.0, 8.98, 16.1, 8.0, 8.0, 18.63, 17.0, 19.6, 16.75, 18.0, 13.5, true),
('FEVRIER', 'Jeanne', NULL, false, NULL, NULL, 16.0, 8.5, 15.6, 13.0, 11.0, 15.33, 20.0, 19.9, 17.13, 12.0, 7.0, true),
('PIRES DA SILVA', 'Eve-Marie', NULL, false, 'Oui', 'Oui', 14.0, 12.5, 9.7, 6.0, 12.0, 16.73, 17.7, 18.9, 12.67, 12.0, 17.0, true),
('VINCENTY', 'Hugo', NULL, false, 'Oui', 'Ne khube pas -> Go EML', 12.0, 16.03, 13.8, 16.0, 11.0, 13.33, 12.0, 14.2, 12.44, 11.0, 10.0, true),
('ZERBIB', 'Anaelle', NULL, false, 'Oui', 'Va LPA', 10.0, 15.8, 14.8, 11.0, 8.0, 13.67, 12.5, 16.5, 14.2, 13.0, 7.0, true),
('JEFFROY', 'Paul', NULL, true, 'Oui', 'Attend admissions', 9.0, 9.2, 8.15, 10.0, 11.0, 15.6, 15.4, 17.1, 18.71, 12.0, 11.0, true),
('MEPHON', 'Benjamin', NULL, false, NULL, NULL, 17.0, 7.2, 13.4, 11.0, 8.0, 11.71, 18.4, 15.1, 17.5, 10.0, 10.0, true),
('DELECROIX', 'Charles', NULL, true, 'Oui', 'Non', 14.0, 16.9, 8.8, 15.0, 9.0, 16.57, 10.9, 13.6, 8.0, 10.0, 11.0, true),
('BOUSSINESQ', 'Arthur', NULL, false, 'Oui', 'Non -> Va à l''EM Lyon', 8.0, 9.6, 7.8, 14.5, 12.0, 12.0, 17.5, 19.4, 14.2, 11.0, 9.0, true),
('TORUNCZYK', 'Gabriel', NULL, false, 'Oui', 'Décliné (reste à Picpus)', 14.0, 9.9, 13.35, 9.0, 11.0, 14.75, 16.5, 19.4, 10.25, 11.0, 7.0, true),
('GUEMMAZ', 'Achraf', NULL, false, 'Oui', 'Non -> IPESUP', 17.0, 10.2, 10.0, 11.0, 14.0, 10.33, 16.0, 12.3, 12.0, 12.0, 11.0, true),
('MORONI', 'Romain', NULL, false, NULL, NULL, 10.0, 9.15, 14.3, 13.0, 10.0, 11.71, 12.0, 16.9, 9.14, 17.0, 9.0, true),
('FILIPPI', 'Carla', NULL, false, NULL, NULL, 15.0, 13.15, 16.3, 9.0, 13.0, 9.67, 10.5, 7.1, 13.45, 11.0, 12.0, true),
('EFREMOV', 'Anna (Maroussya)', NULL, false, 'Oui', 'Oui', 9.0, 17.05, 16.6, 14.0, 16.0, 4.67, 8.3, 5.8, 7.5, 14.0, 14.0, true),
('NEBOUT', 'Charles', NULL, false, 'Oui', 'Non', 11.0, 10.5, 12.05, 8.0, 11.0, 13.0, 15.5, 13.1, 12.89, 12.0, 8.0, true),
('BASTOS DA SILVA', 'Dylan', NULL, false, 'Process avorté', NULL, 11.0, 10.88, 11.6, 8.0, 12.5, 9.2, 9.1, 10.6, 13.11, 12.0, 17.0, true),
('XU', 'Léa', NULL, true, 'Oui', 'Oui', 10.0, 13.5, 9.4, 10.0, 15.0, 8.29, 13.8, 14.4, 9.43, 13.0, 9.0, true),
('BEN SAÏD', 'Eva', NULL, false, NULL, NULL, 7.0, 15.55, 10.45, 14.0, 13.0, 8.86, 7.3, 11.6, 12.1, 13.0, 10.0, true),
('JAQUES', 'Raphael', NULL, true, 'Oui', 'Attend admissions', 8.0, 14.9, 12.2, 10.0, 8.0, 10.0, 14.5, 11.1, 12.0, 9.0, 14.0, true),
('TASSAFOUT', 'Zayneb', NULL, true, NULL, NULL, 8.0, 13.25, 11.2, 13.0, 13.0, 4.0, 13.8, 13.4, 13.33, 12.0, 10.0, true),
('GAYE', 'Mouhamed', NULL, false, NULL, NULL, 2.0, 15.2, 7.4, 13.0, 9.0, 14.33, 12.9, 16.1, 8.57, 10.0, 12.5, true),
('VAN DE FLAES', 'Cloé', NULL, false, 'Oui', 'Ghost', 12.0, 10.95, 12.5, 9.0, 12.0, 8.0, 13.3, 16.1, 11.25, 13.0, 8.0, true),
('LOUZIER', 'Flore-Maï', NULL, false, NULL, NULL, 9.0, 10.85, 12.3, 9.0, 10.0, 12.5, 12.1, 13.3, 9.25, 14.0, 10.5, true),
('DA COSTA CARNEIRO', 'Jaime Kiamy', NULL, false, NULL, NULL, 13.0, 15.8, 8.95, 14.0, 10.0, 3.5, 11.2, 10.1, 7.33, 18.0, 10.0, true),
('SACREZ', 'Louis (2025)', 2025, false, NULL, NULL, 12.0, 10.5, 9.0, 7.0, 9.0, 12.0, 10.5, 9.4, 10.25, 15.0, 16.0, true),
('DESRUES-KERNEIS', 'Ildiko', NULL, true, 'Oui', 'Non', 13.0, 9.53, 11.1, 10.0, 9.0, 12.0, 8.6, 12.7, 7.67, 14.0, 15.0, true),
('ETTAHRI', 'Zaid', NULL, true, 'Oui', 'Oui', 12.0, 12.2, 11.6, 14.0, 12.0, 8.22, 10.5, 8.5, 10.0, 12.0, 11.0, true),
('CASTANON', 'Emile', NULL, false, 'Oui', 'Non', 6.0, 6.6, 13.3, 6.0, 6.0, 12.33, 13.6, 19.6, 17.85, 11.0, 9.0, true),
('BELHOCINE', 'Illi', NULL, false, 'Oui', 'Oui', 9.0, 10.9, 9.3, 15.0, 15.5, 9.2, 10.7, 10.0, 9.71, 12.0, 10.0, true),
('KONE', 'Sié paul-josé ismael', NULL, true, 'Oui', 'Oui', 12.0, 11.15, 16.25, 13.0, 9.0, 8.44, 8.6, 9.5, 9.25, 13.0, 11.0, true),
('HAYAT', 'Jérémie', NULL, false, NULL, NULL, 8.0, 13.1, 12.4, 13.0, 9.0, 9.33, 9.1, 12.3, 13.27, 9.0, 11.0, true),
('RAMEIX', 'Louis', NULL, false, NULL, NULL, 8.0, 15.8, 9.9, 12.0, 14.5, 9.43, 8.6, 13.1, 10.89, 10.0, 7.0, true),
('BLANC', 'Remi', NULL, true, 'Oui', 'Oui', 12.0, 14.05, 10.8, 10.0, 10.0, 4.67, 10.0, 12.1, 10.33, 14.0, 11.0, true),
('LEGAULT', 'Bastien', NULL, false, 'Oui', 'Non', 9.0, 10.77, 9.3, 9.0, 9.0, 8.8, 13.8, 16.3, 10.75, 9.0, 14.0, true),
('BONNET', 'Charles', NULL, false, 'Oui', 'Oui', 12.0, 16.85, 15.8, 13.0, 11.0, 2.8, 11.4, 8.9, 8.29, 9.0, 11.0, true),
('BA', 'Aïssatou', NULL, true, NULL, NULL, 11.0, 10.83, 14.2, 15.0, 8.0, 9.33, 11.9, 6.8, 12.33, 7.0, 14.0, true),
('SEBAI', 'Yanis (2024)', 2024, false, NULL, NULL, 8.0, 9.3, 9.7, 8.0, 9.0, 12.0, 10.6, 12.4, 12.0, 15.0, 10.0, true),
('SEBBAR', 'El Houssine', NULL, false, NULL, NULL, 7.0, 14.1, 10.0, 6.0, 9.0, 13.33, 15.3, 13.4, 8.86, 11.0, 8.0, true),
('Buzenet-SId', 'Noé', NULL, false, NULL, NULL, 8.0, 8.2, 7.55, 10.0, 12.0, 11.0, 12.7, 11.0, 15.55, 11.0, 10.0, true),
('Buzenet-SId', 'Noé', NULL, false, NULL, NULL, 8.0, 8.2, 7.55, 10.0, 12.0, 11.0, 12.7, 11.0, 15.5, 11.0, 10.0, true),
('CROUZET', 'Ambre', NULL, true, 'Oui', 'Oui', 10.0, 14.15, 13.5, 7.0, 12.0, 7.33, 8.6, 11.9, 11.0, 11.0, 10.0, true),
('BOIDEVEZI', 'Rodolphe', NULL, false, 'Liste d''attente', NULL, 8.0, 13.4, 11.2, 7.0, 13.0, 5.67, 13.0, 12.4, 9.14, 11.0, 12.0, true),
('KRAMER', 'William', NULL, false, NULL, NULL, 10.0, 12.0, 11.1, 9.0, 8.0, 7.2, 11.4, 11.9, 10.75, 13.0, 11.0, true),
('LEGAY', 'Blandine', NULL, false, 'Non', NULL, 7.0, 9.38, 12.05, 7.0, 9.0, 5.67, 10.6, 16.1, 11.5, 13.0, 14.0, true),
('DUJARDIN', 'Typhaine', NULL, false, NULL, NULL, 11.0, 10.6, 12.3, 18.0, 10.0, 7.75, 8.2, 8.7, 7.67, 12.0, 10.0, true),
('GRIVEAU', 'Mathlide', NULL, false, 'Non', NULL, 16.0, 8.3, 10.6, 9.0, 8.0, 6.4, 11.4, 11.3, 10.5, 13.0, 12.0, true),
('DE CASTRO', 'Melvil', NULL, true, 'Oui', NULL, 13.0, 15.02, 12.7, 7.0, 9.0, 8.67, 9.6, 9.9, 9.25, 9.0, 11.0, true),
('CHANTREL', 'Lisa (2025)', 2025, false, NULL, NULL, 12.0, 12.7, 10.0, 8.0, 13.0, 5.33, 9.9, 7.1, 10.5, 12.0, 13.0, true),
('FANKAM', 'Océane', NULL, false, NULL, NULL, 15.0, 13.75, 16.55, 15.0, 13.0, 8.29, 5.4, 6.0, 4.29, 10.0, 9.0, true),
('GRIFFON', 'Arthur', NULL, false, 'Non', NULL, 14.0, 10.73, 10.75, 3.0, 8.0, 6.8, 13.7, 17.6, 11.25, 10.0, 10.0, true),
('EL HARIZ', 'Zakaria', NULL, true, 'Process avorté', NULL, 8.0, 9.55, 14.85, 8.0, 11.0, 9.33, 16.0, 14.0, 9.75, 7.0, 8.5, true),
('CHEN', 'Cecilia', NULL, false, 'Oui', 'Oui', 12.0, 9.6, 18.2, 8.0, 10.0, 6.4, 12.0, 10.0, 8.29, 10.0, 11.0, true),
('VALLE', 'Victoire', NULL, false, NULL, NULL, 8.0, 13.0, 15.75, 7.0, 9.0, 7.14, 6.7, 9.0, 11.78, 13.0, 10.0, true),
('BENICHOU', 'Erikah', NULL, false, NULL, NULL, 12.0, 14.0, 5.8, 9.0, 13.0, 8.4, 12.3, 8.1, 7.0, 14.0, 8.0, true),
('SALIC', 'Constans', NULL, false, 'Oui', 'Oui', 9.0, 7.1, 13.1, 7.0, 12.0, 9.6, 13.0, 11.5, 9.71, 10.0, 12.0, true),
('DE POMMEREAU', 'Margaud', NULL, false, NULL, NULL, 13.0, 12.8, 6.65, 12.0, 7.0, 11.71, 10.5, 11.9, 11.33, 8.0, 7.0, true),
('BENALLA', 'Samy', NULL, true, 'Oui', 'Oui', 6.0, 7.3, 11.83, 8.0, 9.0, 10.0, 11.9, 12.1, 9.0, 12.0, 13.0, true),
('XIA', 'Theresa', NULL, false, 'Non', NULL, 11.0, 17.43, 5.3, 12.0, 15.5, 8.0, 7.3, 6.9, 5.6, 11.0, 9.0, true),
('POIDVIN', 'Mathis', NULL, false, 'Non', NULL, 7.0, 9.3, 10.8, 13.0, 15.0, 4.0, 11.1, 12.7, 8.86, 7.0, 14.0, true),
('COUPÉ', 'Dorian', NULL, false, NULL, NULL, 13.0, 9.95, 5.95, 9.0, 8.0, 6.57, 15.1, 11.0, 11.11, 8.0, 14.0, true),
('HOCHET--RAAB', 'Lazare', NULL, false, NULL, NULL, 13.0, 13.6, 4.7, 7.0, 8.0, 12.86, 12.3, 9.4, 9.71, 11.0, 7.0, true),
('BEKX', 'Maxence', NULL, false, NULL, NULL, 10.0, 14.9, 12.1, 8.0, 7.5, 6.0, 14.1, 11.9, 8.29, 9.0, 8.0, true),
('BOUDIER', 'Sophie (2025)', 2025, false, NULL, NULL, 12.5, 10.6, 14.8, 10.0, 12.0, 9.2, 7.2, 4.2, 5.6, 10.0, 14.0, true),
('BARBIER', 'Thibault (2025)', 2025, false, NULL, NULL, 13.0, 6.9, 8.55, 9.0, 11.0, 6.4, 8.3, 8.2, 11.0, 11.0, 16.0, true),
('GYARMATHY', 'Esther', NULL, false, NULL, NULL, 10.0, 16.8, 8.55, 13.0, 12.0, 7.43, 5.7, 6.8, 8.86, 8.0, 9.5, true),
('WEINZOPLOEN', 'Aubin', NULL, false, NULL, NULL, 15.0, 8.8, 10.6, 6.0, 11.0, 10.0, 10.8, 14.8, 9.71, 7.0, 8.0, true),
('LAMBERT', 'Gaspard', NULL, true, 'Oui', 'Attend admissions', 7.0, 10.85, 13.1, 11.0, 13.0, 7.0, 9.8, 10.5, 7.67, 12.0, 6.0, true),
('JOHANSEN', 'Marc', NULL, true, 'Non', NULL, 12.0, 15.05, 17.05, 10.0, 11.0, 2.86, 8.3, 6.3, 4.0, 11.0, 10.0, true),
('BLANCHARD', 'Roman', NULL, false, NULL, NULL, 8.0, 10.0, 11.5, 16.0, 10.0, 5.0, 12.0, 8.0, 8.0, 11.0, 8.0, true),
('MARCHANT', 'Yasmine', NULL, true, 'Oui', 'Oui', 6.0, 13.3, 8.5, 7.0, 8.0, 9.78, 10.9, 11.2, 9.5, 7.0, 13.0, true),
('HACINI', 'Camélia', NULL, true, 'Non', NULL, 12.0, 12.68, 9.3, 8.0, 10.0, 6.33, 10.0, 7.4, 6.67, 12.0, 11.0, true),
('KARMASYN', 'Ulysse', NULL, false, NULL, NULL, 9.0, 13.0, 12.4, 15.0, 14.0, 1.0, 4.8, 4.4, 5.2, 13.0, 13.0, true),
('CHAABANI', 'Riyad', NULL, true, 'Non', NULL, 8.0, 8.05, 6.2, 10.0, 11.0, 7.33, 10.0, 12.0, 9.25, 9.0, 15.0, true),
('MARTINOT', 'Timon (2025)', 2025, false, NULL, NULL, 14.0, 13.0, 11.5, 10.0, 14.0, 3.6, 5.6, 5.6, 2.0, 16.0, 10.0, true),
('SALEH', 'Yasmeen', NULL, true, 'Oui', 'Non', 13.0, 15.4, 16.0, 9.0, 10.0, 4.67, 6.0, 7.1, 4.57, 10.0, 10.0, true),
('GLORIEUX', 'Jules (2025)', 2025, false, NULL, NULL, 9.0, 11.55, 9.0, 9.0, 8.0, 9.6, 7.5, 8.1, 9.43, 12.0, 9.0, true),
('BOUQUET', 'Arthur', NULL, false, 'Non', NULL, 8.0, 12.5, 10.1, 6.0, 9.0, 3.6, 6.5, 7.6, 11.0, 12.0, 14.0, true),
('ETCHEBERRIGARAY', 'Mathieu', NULL, false, 'Non', NULL, 5.0, 10.88, 6.4, 5.0, 9.0, 11.43, 10.9, 16.8, 13.11, 6.0, 7.0, true),
('SENNI', 'Raffaele', NULL, false, 'Non', NULL, 10.0, 14.03, 8.9, 10.0, 16.0, 4.0, 7.8, 5.5, 6.5, 9.0, 10.0, true),
('FAURE', 'Yannis', NULL, false, 'OUI', 'OUI', 8.0, 6.96, 5.0, 15.0, 7.0, 9.33, 17.4, 13.8, 12.33, 5.0, 5.0, true),
('Pierre-Antoine', 'Banka', NULL, true, NULL, NULL, 10.0, 9.6, 14.1, 11.0, 8.0, 8.22, 8.1, 8.9, 2.0, 9.0, 13.0, true),
('CHRISTIN', 'Victor', NULL, true, 'Non', NULL, 7.0, 10.15, 10.3, 13.0, 15.0, 4.67, 10.5, 7.0, 4.57, 11.0, 8.0, true),
('GISLCON', 'Victoria', NULL, false, 'Non', NULL, 8.0, 10.43, 14.2, 9.0, 12.0, NULL, 8.5, 8.1, 8.86, 9.0, 13.0, true),
('Abdullah', 'Idris', NULL, false, NULL, NULL, 11.0, 12.7, 6.5, 6.0, 7.0, 5.67, 12.2, 13.9, 9.71, 8.0, 8.0, true),
('SIMONIAN', 'Eléonore', NULL, false, NULL, NULL, 10.0, 7.88, 10.7, 7.0, 7.0, 6.0, 8.2, 9.0, 14.0, 11.0, 9.0, true),
('HAYOTH', 'Lily', NULL, false, NULL, NULL, 9.0, 8.3, 9.5, 13.0, 8.0, 9.33, 10.9, 10.2, 8.0, 7.0, 7.0, true),
('ANCHKAR', 'Hedi', NULL, true, 'Non', NULL, 11.0, 6.8, 12.9, 8.0, 7.0, 5.0, 10.2, 11.1, 6.67, 11.0, 10.0, true),
('CAO THAI', 'Mathieu', NULL, false, NULL, NULL, 7.0, 12.7, 7.8, 10.0, 10.0, 4.0, 4.0, 7.5, 6.0, 13.0, 12.0, true),
('KNANI', 'Ilhan', NULL, true, 'Non', NULL, 2.0, 13.03, 12.4, 6.0, 13.0, 3.71, 7.2, 9.9, 6.67, 11.0, 8.0, true),
('MAITTE', 'Matthieu', NULL, false, 'Non', NULL, 5.0, 11.43, 12.6, 12.0, 6.0, 5.0, 10.9, 7.7, 7.0, 8.0, 8.0, true),
('BENAMER', 'Farah', NULL, false, NULL, NULL, 4.5, 9.1, 6.15, 9.0, 11.0, 5.43, 10.6, 11.9, 8.57, 10.0, 7.0, true),
('MOREL', 'Adrien', NULL, false, NULL, NULL, 7.0, 9.7, 8.4, 13.0, 9.0, 4.22, 4.9, 5.4, 9.71, 10.0, 11.0, true),
('Wang', 'Cédrique', NULL, false, 'Non', NULL, 9.0, 15.6, 10.25, 6.0, 6.5, 2.6, 8.7, 11.9, 9.43, 7.0, 6.0, true),
('BOUDIER', 'Sophie (2024)', 2024, false, NULL, NULL, 14.0, 10.9, 9.1, 7.0, 11.0, 6.57, 8.7, 5.0, 2.5, 12.0, 7.0, true),
('DURBIGNY', 'Ines', NULL, false, 'Non', NULL, 13.0, 5.2, 11.1, 10.0, 10.0, 4.33, 6.9, 3.2, 6.0, 9.0, 16.0, true),
('HOMEYER', 'Vladimir', NULL, true, 'Non', NULL, 5.0, 9.5, 8.95, 11.0, 7.0, 5.67, 7.8, 9.2, 8.75, 6.0, 9.0, true),
('TESSIER', 'Hanna', NULL, false, NULL, NULL, 8.0, 8.92, 7.85, 15.0, 9.0, 6.0, 7.7, 7.2, 7.0, 6.0, 6.0, true),
('DUPÉRAT', 'Claire-Marie', NULL, true, 'Non', NULL, 9.0, 9.33, 11.8, 6.0, 6.0, 5.67, 7.2, 5.9, 5.43, 10.0, 8.0, true),
('BOURGEOIS', 'Océane', NULL, false, NULL, NULL, 9.0, 11.2, 12.25, 9.0, 8.0, 2.5, 5.1, 3.4, 3.71, 7.0, 12.0, true),
('LEOUTRE', 'Simon', NULL, true, 'Non', NULL, 10.0, 8.9, 7.4, 8.0, 8.0, 7.0, 3.5, 3.4, 1.2, 12.0, 12.0, true),
('WIDEHEM', 'Paul (2025)', 2025, false, NULL, NULL, 16.0, 10.0, 9.4, 10.0, 7.0, 0.5, 5.2, 4.8, 2.0, 6.0, 7.0, true),
('HANAFI', 'Noor', NULL, false, 'Non', NULL, 8.0, 3.9, 8.2, 5.0, 8.0, 5.0, 8.9, 7.3, 7.0, 9.0, 5.0, true),
('ADEBIDY', 'Rekiath', NULL, false, NULL, NULL, 7.0, 8.0, 9.7, 7.0, 8.0, 2.22, 5.7, 4.7, 3.0, 6.0, 5.0, true),
('ITOUA', 'Schekina', NULL, true, NULL, NULL, 5.0, 3.5, 3.55, 6.0, 7.0, 0.67, 1.6, 1.2, 0.1, 11.0, 11.0, true),
('LE FLOCH', 'Tifenn', NULL, true, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, true),
('RAMEL', 'Sacha', NULL, false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, true),
('ROCHEFORT', 'Augustin', NULL, false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, true);