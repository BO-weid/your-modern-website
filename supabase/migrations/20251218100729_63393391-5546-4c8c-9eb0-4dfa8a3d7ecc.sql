-- Table des professeurs
CREATE TABLE public.professors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  bio TEXT,
  photo_url TEXT,
  subject TEXT, -- ex: "Mathématiques", "ESH", "Culture Générale"
  program TEXT, -- ex: "prepa-ecg", "prepa-mpsi", "school-talents"
  title TEXT, -- ex: "Professeur de Mathématiques"
  qualifications TEXT, -- diplômes, parcours
  sort_order INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table des témoignages sur les professeurs
CREATE TABLE public.professor_testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  professor_id UUID NOT NULL REFERENCES public.professors(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL,
  student_photo_url TEXT,
  student_role TEXT, -- ex: "Maths Appli / HGG"
  school_integrated TEXT, -- ex: "ESSEC 2025"
  quote TEXT NOT NULL,
  year TEXT,
  featured BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.professors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professor_testimonials ENABLE ROW LEVEL SECURITY;

-- RLS policies for professors
CREATE POLICY "Public can view active professors"
ON public.professors
FOR SELECT
USING (status = 'active');

CREATE POLICY "Admins can manage professors"
ON public.professors
FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

-- RLS policies for professor_testimonials
CREATE POLICY "Public can view active professor testimonials"
ON public.professor_testimonials
FOR SELECT
USING (status = 'active');

CREATE POLICY "Admins can manage professor testimonials"
ON public.professor_testimonials
FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

-- Triggers for updated_at
CREATE TRIGGER update_professors_updated_at
  BEFORE UPDATE ON public.professors
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_professor_testimonials_updated_at
  BEFORE UPDATE ON public.professor_testimonials
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Index for faster queries
CREATE INDEX idx_professors_program ON public.professors(program);
CREATE INDEX idx_professors_status ON public.professors(status);
CREATE INDEX idx_professor_testimonials_professor_id ON public.professor_testimonials(professor_id);
CREATE INDEX idx_professor_testimonials_featured ON public.professor_testimonials(featured);