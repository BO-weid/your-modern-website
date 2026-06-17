-- Fiche khûbe 2025 : Jaimé Da Costa Carneiro (-> ESSEC, voie appliquée).
-- On le place juste après Boudrie (sort_order = 2), avant les cartes 2024 :
-- on décale les cartes existantes (sort_order >= 3) de +1, puis Jaimé = 3.
-- Chiffres vérifiés (points/20, épreuve parisienne ESSEC/HEC sauf mention), source :
-- onglet « Progression » NOTES BCE 2025 (ligne DA COSTA CARNEIRO, voie appliquée).
-- Progressions saisies dans l'ordre décroissant (plus belle progression en premier).
UPDATE public.student_results
SET sort_order = sort_order + 1
WHERE sort_order >= 3;

INSERT INTO public.student_results
  (id, student_name, year, student_type, school_integrated, before_description, featured, sort_order, status, photo_url)
VALUES
  ('c5e0f4b3-7a9d-4c2e-ad3f-4b6a0e2c9d75', 'Jaimé Da Costa Carneiro', '2025', 'khube', 'ESSEC', NULL, true, 3, 'active', NULL);

-- Progressions Jaimé Da Costa Carneiro (voie appliquée) — ordre décroissant
INSERT INTO public.student_result_grades
  (student_result_id, subject, value, is_progression, sort_order)
VALUES
  ('c5e0f4b3-7a9d-4c2e-ad3f-4b6a0e2c9d75', 'Maths I appli',      '+12,3', true, 1),
  ('c5e0f4b3-7a9d-4c2e-ad3f-4b6a0e2c9d75', 'HGG ESSEC',          '+9',    true, 2),
  ('c5e0f4b3-7a9d-4c2e-ad3f-4b6a0e2c9d75', 'Maths II appli',     '+7,3',  true, 3),
  ('c5e0f4b3-7a9d-4c2e-ad3f-4b6a0e2c9d75', 'Dissertation ESSEC', '+6',    true, 4),
  ('c5e0f4b3-7a9d-4c2e-ad3f-4b6a0e2c9d75', 'LVB',                '+5,3',  true, 5);
