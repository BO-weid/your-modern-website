-- École finalement intégrée + prépa d'origine des candidats Khûbe
ALTER TABLE public.khube_candidates ADD COLUMN ecole_integree text;
ALTER TABLE public.khube_candidates ADD COLUMN prepa_origine text;
COMMENT ON COLUMN public.khube_candidates.ecole_integree IS 'École de commerce finalement intégrée par le candidat';
COMMENT ON COLUMN public.khube_candidates.prepa_origine IS 'Prépa d''origine du candidat (avant WeiD)';
