-- Add inscription_finalisee column to candidatures table
ALTER TABLE public.candidatures
ADD COLUMN inscription_finalisee boolean DEFAULT false;