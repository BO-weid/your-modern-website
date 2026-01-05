-- Créer le bucket pour les images du blog (public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('blog-images', 'blog-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
ON CONFLICT (id) DO NOTHING;

-- Politique pour lecture publique des images
CREATE POLICY "Blog images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'blog-images');

-- Politique pour upload par les admins
CREATE POLICY "Admins can upload blog images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'blog-images' AND is_admin());

-- Politique pour suppression par les admins
CREATE POLICY "Admins can delete blog images"
ON storage.objects FOR DELETE
USING (bucket_id = 'blog-images' AND is_admin());

-- Ajouter la colonne formation_tags à la table blog_posts
ALTER TABLE public.blog_posts
ADD COLUMN IF NOT EXISTS formation_tags text[] DEFAULT '{}'::text[];