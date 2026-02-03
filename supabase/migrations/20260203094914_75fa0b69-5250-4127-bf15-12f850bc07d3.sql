-- Add math test tracking columns to candidatures
ALTER TABLE public.candidatures 
ADD COLUMN IF NOT EXISTS test_maths_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS test_maths_passed BOOLEAN DEFAULT NULL;

-- Add comment for clarity
COMMENT ON COLUMN public.candidatures.test_maths_date IS 'Date and time of the mathematics test';
COMMENT ON COLUMN public.candidatures.test_maths_passed IS 'Whether the candidate passed the math test (null = not evaluated yet)';