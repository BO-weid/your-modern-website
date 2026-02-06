
-- Create landing_pages table for growth marketing landing pages
CREATE TABLE public.landing_pages (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'draft',

  -- Display options
  show_navbar boolean NOT NULL DEFAULT false,
  show_footer boolean NOT NULL DEFAULT false,

  -- Hero section
  hero_title text,
  hero_subtitle text,
  hero_image text,
  hero_cta_text text DEFAULT 'Télécharger la brochure',
  hero_images jsonb DEFAULT '[]'::jsonb,

  -- Dynamic content sections
  sections jsonb DEFAULT '[]'::jsonb,

  -- Form / brochure config
  form_program text,
  form_title text DEFAULT 'Recevoir la brochure',
  form_subtitle text,
  form_source text,
  email_template_id uuid REFERENCES public.email_templates(id) ON DELETE SET NULL,

  -- Tracking / Pixels
  meta_pixel_id text,
  google_ads_id text,
  google_ads_conversion_label text,
  custom_scripts text,

  -- Default UTM values
  default_utm_source text,
  default_utm_medium text,
  default_utm_campaign text,

  -- SEO
  meta_title text,
  meta_description text,

  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.landing_pages ENABLE ROW LEVEL SECURITY;

-- Public can view published landing pages
CREATE POLICY "Public can view published landing pages"
ON public.landing_pages
FOR SELECT
USING (status = 'published');

-- Admins can manage all landing pages
CREATE POLICY "Admins can manage landing pages"
ON public.landing_pages
FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

-- Create index on slug for fast lookups
CREATE INDEX idx_landing_pages_slug ON public.landing_pages(slug);

-- Create index on status for filtering
CREATE INDEX idx_landing_pages_status ON public.landing_pages(status);
