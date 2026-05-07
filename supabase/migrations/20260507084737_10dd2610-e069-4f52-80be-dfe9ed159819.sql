ALTER TABLE public.interactions
ADD COLUMN IF NOT EXISTS user_type text,
ADD COLUMN IF NOT EXISTS student_level text;