-- ============================================
-- PHASE 2: STORAGE SUPABASE
-- ============================================

-- 1. BUCKET BROCHURES (public - lecture seule)
-- ============================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'brochures', 
  'brochures', 
  true,
  10485760, -- 10MB max
  ARRAY['application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- Politique lecture publique pour brochures
CREATE POLICY "Brochures are publicly accessible"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'brochures');

-- Politique admin pour upload/delete brochures
CREATE POLICY "Admins can manage brochures"
ON storage.objects
FOR ALL
TO authenticated
USING (bucket_id = 'brochures' AND public.is_admin())
WITH CHECK (bucket_id = 'brochures' AND public.is_admin());

-- 2. BUCKET CANDIDATURES-DOCUMENTS (privé)
-- ============================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'candidatures-documents', 
  'candidatures-documents', 
  false,
  20971520, -- 20MB max
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Politique upload public (pour les formulaires de candidature)
CREATE POLICY "Anyone can upload candidature documents"
ON storage.objects
FOR INSERT
TO public
WITH CHECK (bucket_id = 'candidatures-documents');

-- Politique lecture admin seulement
CREATE POLICY "Admins can view candidature documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'candidatures-documents' AND public.is_admin());

-- Politique gestion admin
CREATE POLICY "Admins can manage candidature documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'candidatures-documents' AND public.is_admin());

-- 3. BUCKET HR-DOCUMENTS (privé)
-- ============================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'hr-documents', 
  'hr-documents', 
  false,
  20971520, -- 20MB max
  ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
ON CONFLICT (id) DO NOTHING;

-- Politique upload public (pour les candidatures RH)
CREATE POLICY "Anyone can upload HR documents"
ON storage.objects
FOR INSERT
TO public
WITH CHECK (bucket_id = 'hr-documents');

-- Politique lecture admin seulement
CREATE POLICY "Admins can view HR documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'hr-documents' AND public.is_admin());

-- Politique gestion admin
CREATE POLICY "Admins can manage HR documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'hr-documents' AND public.is_admin());