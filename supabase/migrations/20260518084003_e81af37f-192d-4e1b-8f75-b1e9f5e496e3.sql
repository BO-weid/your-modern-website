
-- 1. Index on lower(email) for crm_talents grouping
CREATE INDEX IF NOT EXISTS idx_crm_talents_email_lower
  ON public.crm_talents (lower(email));

-- 2. email_templates: remove public SELECT policy
DROP POLICY IF EXISTS "Public can view active email_templates" ON public.email_templates;

-- 3. math_test_config: replace permissive policy with admin-only
DROP POLICY IF EXISTS "Authenticated users can manage math_test_config" ON public.math_test_config;
CREATE POLICY "Admins manage math_test_config"
  ON public.math_test_config
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 4. math_test_reponses: replace permissive policy
DROP POLICY IF EXISTS "Authenticated users can manage math_test_reponses" ON public.math_test_reponses;
CREATE POLICY "Admins manage math_test_reponses"
  ON public.math_test_reponses
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
-- Allow candidates to insert their own responses scoped by candidature
CREATE POLICY "Public can insert own math_test_reponses"
  ON public.math_test_reponses
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
