-- Add allow_registration column to evenements table
ALTER TABLE public.evenements 
ADD COLUMN allow_registration boolean NOT NULL DEFAULT false;

-- Add allow_registration column to jpo_dates table
ALTER TABLE public.jpo_dates 
ADD COLUMN allow_registration boolean NOT NULL DEFAULT true;

-- Add comment for documentation
COMMENT ON COLUMN public.evenements.allow_registration IS 'Whether this event allows public registration';
COMMENT ON COLUMN public.jpo_dates.allow_registration IS 'Whether this JPO/reunion date allows public registration';