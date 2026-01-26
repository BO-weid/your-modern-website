-- Insert 3 WeiD School Talents webinars into evenements table for Actualités page
INSERT INTO public.evenements (titre, slug, type_evenement, date_evenement, resume, status, allow_registration)
VALUES 
  ('Webinaire WeiD School Talents - Mars 2026', 'webinaire-school-talents-mars-2026', 'Webinaire', '2026-03-04', 'Découvrez notre programme WeiD School Talents lors de ce webinaire de présentation. Un format 100% en ligne, de 18h à 19h.', 'published', true),
  ('Webinaire WeiD School Talents - Avril 2026', 'webinaire-school-talents-avril-2026', 'Webinaire', '2026-04-22', 'Découvrez notre programme WeiD School Talents lors de ce webinaire de présentation. Un format 100% en ligne, de 18h à 19h.', 'published', true),
  ('Webinaire WeiD School Talents - Mai 2026', 'webinaire-school-talents-mai-2026', 'Webinaire', '2026-05-26', 'Découvrez notre programme WeiD School Talents lors de ce webinaire de présentation. Un format 100% en ligne, de 18h à 19h.', 'published', true);