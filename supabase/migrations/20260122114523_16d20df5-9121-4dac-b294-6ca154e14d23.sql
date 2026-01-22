-- Add columns for partial candidature tracking and School Talents profile
ALTER TABLE public.candidatures 
ADD COLUMN IF NOT EXISTS current_step integer DEFAULT 1,
ADD COLUMN IF NOT EXISTS profil_type text,
ADD COLUMN IF NOT EXISTS profil_details text,
ADD COLUMN IF NOT EXISTS discipline_artistique text,
ADD COLUMN IF NOT EXISTS heures_pratique_semaine integer,
ADD COLUMN IF NOT EXISTS niveau_pratique text,
ADD COLUMN IF NOT EXISTS objectifs_professionnels text;

-- Add comment for clarity
COMMENT ON COLUMN public.candidatures.current_step IS 'Current step in the application form (1-4)';
COMMENT ON COLUMN public.candidatures.profil_type IS 'For School Talents: artistique or sportif';
COMMENT ON COLUMN public.candidatures.profil_details IS 'Additional details about the artistic/sports profile';
COMMENT ON COLUMN public.candidatures.discipline_artistique IS 'Specific discipline (dance, music, tennis, etc.)';
COMMENT ON COLUMN public.candidatures.heures_pratique_semaine IS 'Hours of practice per week';
COMMENT ON COLUMN public.candidatures.niveau_pratique IS 'Current level (competition, conservatory, etc.)';
COMMENT ON COLUMN public.candidatures.objectifs_professionnels IS 'Professional objectives';