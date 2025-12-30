-- Create the testimonials table
CREATE TABLE public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Author information
  author_first_name TEXT NOT NULL,
  author_last_name TEXT NOT NULL,
  photo_url TEXT,
  
  -- Testimonial content
  quote TEXT NOT NULL,
  role TEXT,
  school_integrated TEXT,
  year TEXT,
  
  -- Categorization
  category TEXT NOT NULL DEFAULT 'student',
  program TEXT,
  
  -- Optional link to a professor
  professor_id UUID REFERENCES public.professors(id) ON DELETE SET NULL,
  
  -- Display settings
  featured BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active',
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

-- Policy: Public can view active testimonials
CREATE POLICY "Public can view active testimonials"
ON public.testimonials
FOR SELECT
USING (status = 'active');

-- Policy: Admins can manage all testimonials
CREATE POLICY "Admins can manage testimonials"
ON public.testimonials
FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

-- Create trigger for updated_at
CREATE TRIGGER update_testimonials_updated_at
BEFORE UPDATE ON public.testimonials
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for testimonials photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('testimonials-photos', 'testimonials-photos', true);

-- Storage policies for testimonials-photos bucket
CREATE POLICY "Public can view testimonial photos"
ON storage.objects
FOR SELECT
USING (bucket_id = 'testimonials-photos');

CREATE POLICY "Admins can upload testimonial photos"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'testimonials-photos' AND is_admin());

CREATE POLICY "Admins can update testimonial photos"
ON storage.objects
FOR UPDATE
USING (bucket_id = 'testimonials-photos' AND is_admin());

CREATE POLICY "Admins can delete testimonial photos"
ON storage.objects
FOR DELETE
USING (bucket_id = 'testimonials-photos' AND is_admin());