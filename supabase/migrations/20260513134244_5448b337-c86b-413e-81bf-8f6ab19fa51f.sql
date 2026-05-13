
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'campaign-images', 'campaign-images', true,
  5242880,
  ARRAY['image/jpeg','image/png','image/gif','image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY "Campaign images are publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'campaign-images');

CREATE POLICY "Admins can upload campaign images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'campaign-images' AND public.is_admin());

CREATE POLICY "Admins can update campaign images"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'campaign-images' AND public.is_admin());

CREATE POLICY "Admins can delete campaign images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'campaign-images' AND public.is_admin());
