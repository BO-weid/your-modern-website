-- Ajout de la fiche khûbe de Lazare Hochet-Raab (ESSEC 2025) — parcours Grenoble EM -> ESSEC
INSERT INTO public.student_results
  (id, student_name, year, student_type, school_integrated, before_description, featured, sort_order, status, photo_url)
VALUES
  ('f2a7c1e4-9b3d-4e6a-8c52-1d0b7a4e9f31', 'Lazare Hochet-Raab', '2025', 'khube', 'ESSEC', 'Admis à Grenoble EM en 2024', true, 6, 'active', NULL);

INSERT INTO public.student_result_grades
  (student_result_id, subject, value, is_progression, sort_order)
VALUES
  ('f2a7c1e4-9b3d-4e6a-8c52-1d0b7a4e9f31', 'Dissertation L&P',     '+9,5', true, 1),
  ('f2a7c1e4-9b3d-4e6a-8c52-1d0b7a4e9f31', 'HGG ESSEC',            '+9',   true, 2),
  ('f2a7c1e4-9b3d-4e6a-8c52-1d0b7a4e9f31', 'HGG ESCP',            '+8',   true, 3),
  ('f2a7c1e4-9b3d-4e6a-8c52-1d0b7a4e9f31', 'Maths 2 Appli ESSEC', '+7,9', true, 4),
  ('f2a7c1e4-9b3d-4e6a-8c52-1d0b7a4e9f31', 'Maths Appli ESSEC',   '+5,6', true, 5),
  ('f2a7c1e4-9b3d-4e6a-8c52-1d0b7a4e9f31', 'Synthèse',            '+4',   true, 6);
