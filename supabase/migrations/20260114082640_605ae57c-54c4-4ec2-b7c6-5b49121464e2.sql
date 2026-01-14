-- Create evenements table for events/actualités
CREATE TABLE public.evenements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  titre TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  type_evenement TEXT NOT NULL,
  resume TEXT,
  photo TEXT,
  date_evenement TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.evenements ENABLE ROW LEVEL SECURITY;

-- Public can view published events
CREATE POLICY "Public can view published events"
ON public.evenements
FOR SELECT
USING (status = 'published');

-- Admins can do everything
CREATE POLICY "Admins can manage events"
ON public.evenements
FOR ALL
USING (public.is_admin());

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_evenements_updated_at
BEFORE UPDATE ON public.evenements
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for better performance
CREATE INDEX idx_evenements_status ON public.evenements(status);
CREATE INDEX idx_evenements_date ON public.evenements(date_evenement);
CREATE INDEX idx_evenements_slug ON public.evenements(slug);