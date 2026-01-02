-- Create student_results table for storing student information
CREATE TABLE public.student_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_name TEXT NOT NULL,
  photo_url TEXT,
  year TEXT NOT NULL,
  student_type TEXT NOT NULL CHECK (student_type IN ('carre', 'khube')),
  school_integrated TEXT NOT NULL,
  before_description TEXT,
  after_description TEXT,
  detail TEXT,
  featured BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create student_result_grades table for storing grades/progressions per subject
CREATE TABLE public.student_result_grades (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_result_id UUID NOT NULL REFERENCES public.student_results(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  value TEXT NOT NULL,
  is_progression BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.student_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_result_grades ENABLE ROW LEVEL SECURITY;

-- RLS Policies for student_results
CREATE POLICY "Public can view active student results"
ON public.student_results
FOR SELECT
USING (status = 'active');

CREATE POLICY "Admins can manage student results"
ON public.student_results
FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

-- RLS Policies for student_result_grades
CREATE POLICY "Public can view student result grades"
ON public.student_result_grades
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.student_results
    WHERE id = student_result_id AND status = 'active'
  )
);

CREATE POLICY "Admins can manage student result grades"
ON public.student_result_grades
FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

-- Create indexes for performance
CREATE INDEX idx_student_results_type ON public.student_results(student_type);
CREATE INDEX idx_student_results_status ON public.student_results(status);
CREATE INDEX idx_student_results_featured ON public.student_results(featured);
CREATE INDEX idx_student_result_grades_student ON public.student_result_grades(student_result_id);

-- Create trigger for updated_at
CREATE TRIGGER update_student_results_updated_at
BEFORE UPDATE ON public.student_results
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();