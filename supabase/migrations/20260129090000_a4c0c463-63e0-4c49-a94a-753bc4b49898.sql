-- Add 6 missing motivation columns for School Talents candidatures
ALTER TABLE public.candidatures
ADD COLUMN IF NOT EXISTS motivation_weid text,
ADD COLUMN IF NOT EXISTS equilibre_etudes_pratique text,
ADD COLUMN IF NOT EXISTS enseignement_debutant text,
ADD COLUMN IF NOT EXISTS objectifs_discipline text,
ADD COLUMN IF NOT EXISTS objectifs_academiques text,
ADD COLUMN IF NOT EXISTS qualite_atout text;