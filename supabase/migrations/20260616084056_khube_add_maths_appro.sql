-- Filière maths des candidats Khûbe : true = Maths Approfondies, false = Maths Appliquées, null = inconnu
ALTER TABLE public.khube_candidates ADD COLUMN maths_appro boolean;
COMMENT ON COLUMN public.khube_candidates.maths_appro IS 'true = Maths Approfondies, false = Maths Appliquées, null = inconnu';
