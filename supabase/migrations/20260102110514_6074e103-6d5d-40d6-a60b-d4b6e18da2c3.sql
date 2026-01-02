-- Insert student results data

-- Carrés (featured, raw grades)
INSERT INTO public.student_results (student_name, year, student_type, school_integrated, featured, sort_order, status)
VALUES 
  ('Hadrien Hajeri', '2025', 'carre', 'HEC Paris', true, 1, 'active'),
  ('Quentin Brisemur', '2025', 'carre', 'HEC Paris', true, 2, 'active');

-- Khûbes (progressions)
INSERT INTO public.student_results (student_name, year, student_type, school_integrated, before_description, featured, sort_order, status, photo_url)
VALUES 
  ('Benjamin Mephon', '2024', 'khube', 'ESSEC', NULL, true, 3, 'active', '/testimonials/benjamin-mephon.png'),
  ('Louis Rameix', '2024', 'khube', 'ESSEC', NULL, true, 4, 'active', NULL),
  ('Jeanne Février', '2024', 'khube', 'ESSEC', 'Admissible Skema l''année précédente', true, 5, 'active', '/testimonials/jeanne-fevrier.png'),
  ('Fouad Nadra Ya', '2023', 'khube', 'EDHEC / EM Lyon', 'Aucune admission en 2022', false, 6, 'active', NULL),
  ('Céline Chen', '2023', 'khube', 'EDHEC / EM Lyon', 'Admise à Kedge en 2022', false, 7, 'active', NULL),
  ('Marie-Alice Gautier', '2023', 'khube', 'EDHEC / EM Lyon', 'Aucune admission en 2022', false, 8, 'active', NULL);