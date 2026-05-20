
-- 1. Settings singleton
CREATE TABLE public.email_template_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  greeting_template text NOT NULL DEFAULT 'Bonjour {{prenom}},',
  signature_html text NOT NULL DEFAULT '<p>À très bientôt,</p><p><strong>L''équipe WeiD School Talents</strong></p>',
  footer_address text NOT NULL DEFAULT '67 avenue Raymond Poincaré, 75016 Paris',
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.email_template_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read settings" ON public.email_template_settings FOR SELECT USING (public.is_admin());
CREATE POLICY "Admins update settings" ON public.email_template_settings FOR UPDATE USING (public.is_admin());
CREATE POLICY "Admins insert settings" ON public.email_template_settings FOR INSERT WITH CHECK (public.is_admin());
INSERT INTO public.email_template_settings DEFAULT VALUES;

-- 2. Wrapping toggle + body
ALTER TABLE public.email_templates
  ADD COLUMN IF NOT EXISTS body_html text,
  ADD COLUMN IF NOT EXISTS use_auto_wrapper boolean NOT NULL DEFAULT false;

-- 3. Attachments library
CREATE TABLE public.email_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  storage_path text NOT NULL UNIQUE,
  size_bytes integer NOT NULL,
  mime_type text NOT NULL DEFAULT 'application/pdf',
  uploaded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.email_attachments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage attachments" ON public.email_attachments FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE TABLE public.email_template_attachments (
  template_id uuid NOT NULL REFERENCES public.email_templates(id) ON DELETE CASCADE,
  attachment_id uuid NOT NULL REFERENCES public.email_attachments(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (template_id, attachment_id)
);
ALTER TABLE public.email_template_attachments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage template attachments" ON public.email_template_attachments FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 4. Bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('email-attachments', 'email-attachments', false) ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Admins read attachments storage" ON storage.objects FOR SELECT USING (bucket_id = 'email-attachments' AND public.is_admin());
CREATE POLICY "Admins upload attachments storage" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'email-attachments' AND public.is_admin());
CREATE POLICY "Admins delete attachments storage" ON storage.objects FOR DELETE USING (bucket_id = 'email-attachments' AND public.is_admin());
