-- Create a table for JPO and event dates
CREATE TABLE public.jpo_dates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_type TEXT NOT NULL DEFAULT 'jpo', -- jpo, reunion_info, assister_cours
  program TEXT, -- prepa-ecg, prepa-mpsi, school-talents, tous
  date_evenement DATE NOT NULL,
  heure_debut TEXT DEFAULT '14h30',
  heure_fin TEXT DEFAULT '17h',
  lieu TEXT DEFAULT 'Campus WeiD - 67 avenue Raymond Poincaré, 75016 Paris',
  description TEXT,
  max_participants INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.jpo_dates ENABLE ROW LEVEL SECURITY;

-- Allow public read access for active events
CREATE POLICY "Anyone can view active JPO dates"
ON public.jpo_dates
FOR SELECT
USING (is_active = true);

-- Allow authenticated users to manage JPO dates (admins)
CREATE POLICY "Authenticated users can manage JPO dates"
ON public.jpo_dates
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Insert the current JPO dates
INSERT INTO public.jpo_dates (event_type, program, date_evenement, heure_debut, heure_fin, description) VALUES
  ('jpo', 'tous', '2026-01-10', '14h30', '17h', 'Journée Portes Ouvertes - Découvrez nos formations'),
  ('jpo', 'tous', '2026-03-14', '14h30', '17h', 'Journée Portes Ouvertes - Découvrez nos formations'),
  ('jpo', 'tous', '2026-05-30', '14h30', '17h', 'Journée Portes Ouvertes - Découvrez nos formations');

-- Add trigger for updated_at
CREATE TRIGGER update_jpo_dates_updated_at
BEFORE UPDATE ON public.jpo_dates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();