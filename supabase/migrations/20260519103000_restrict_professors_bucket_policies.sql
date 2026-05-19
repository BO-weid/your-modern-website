DROP POLICY IF EXISTS "Authenticated can upload professors photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated can update professors photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated can delete professors photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload professors" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update professors" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete professors" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload professors" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update professors" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete professors" ON storage.objects;

DROP POLICY IF EXISTS "Admins upload professors" ON storage.objects;
DROP POLICY IF EXISTS "Admins update professors" ON storage.objects;
DROP POLICY IF EXISTS "Admins delete professors" ON storage.objects;

CREATE POLICY "Admins upload professors"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'professors' AND public.is_admin());

CREATE POLICY "Admins update professors"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'professors' AND public.is_admin())
  WITH CHECK (bucket_id = 'professors' AND public.is_admin());

CREATE POLICY "Admins delete professors"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'professors' AND public.is_admin());
