-- Ajouter la colonne scheduled_at pour la planification de publication
ALTER TABLE public.blog_posts
ADD COLUMN IF NOT EXISTS scheduled_at timestamp with time zone DEFAULT NULL;