-- Create videos table for Actualités section
CREATE TABLE public.videos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  youtube_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'Actualités',
  start_time INTEGER DEFAULT NULL,
  sort_order INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;

-- Admins can manage videos
CREATE POLICY "Admins can manage videos"
ON public.videos
FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

-- Public can view active videos
CREATE POLICY "Public can view active videos"
ON public.videos
FOR SELECT
USING (status = 'active');

-- Insert existing videos as initial data
INSERT INTO public.videos (youtube_id, title, description, category, start_time, sort_order) VALUES
('8JFPkk1wKVQ', 'Séminaire d''intégration 2025', 'Découvrez les moments forts du séminaire d''intégration de la promotion 2025.', 'Vie étudiante', NULL, 1),
('VGNt1x-vUPw', 'Concours d''éloquence', 'Revivez les meilleurs moments du concours d''éloquence WeiD.', 'Événements', NULL, 2),
('jzIECV8nmlE', 'Dans la peau de Martin Cornu', 'Suivez le quotidien de Martin, étudiant sportif de haut niveau à WeiD Talents.', 'WeiD Talents', 46, 3),
('lL9fjbXavpA', 'Séminaire INSEP - Retour d''Imad', 'Imad partage son expérience du séminaire à l''INSEP.', 'Séminaires', NULL, 4),
('ILh7qzxAbwA', 'Séminaire Leadership', 'Développer son leadership : immersion dans notre séminaire dédié.', 'Séminaires', NULL, 5);

-- Create trigger for updated_at
CREATE TRIGGER update_videos_updated_at
  BEFORE UPDATE ON public.videos
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();