-- Fiches khûbe 2025 : Yanis Sebai et Lili-Rose Boudrie (tous deux -> ESSEC, voie approfondie).
-- Chiffres vérifiés (points/20, épreuve parisienne ESSEC/HEC sauf mention), source : onglet
-- « Progression » NOTES BCE 2025 (cf. Refonte-Page-Khube-ECG.md §4.5). Les progressions de
-- chaque fiche sont saisies dans l'ordre décroissant (plus belle progression en premier).

-- On place les deux nouvelles cartes juste après Lazare (sort_order = 0) :
-- on décale les cartes existantes (sort_order >= 1) de +2, puis Sebai = 1, Boudrie = 2.
UPDATE public.student_results
SET sort_order = sort_order + 2
WHERE sort_order >= 1;

INSERT INTO public.student_results
  (id, student_name, year, student_type, school_integrated, before_description, featured, sort_order, status, photo_url)
VALUES
  ('a3c8d2f1-5e7b-4a9c-8b1d-2f4e8c0a7b53', 'Yanis Sebai',       '2025', 'khube', 'ESSEC', NULL, true, 1, 'active', NULL),
  ('b4d9e3a2-6f8c-4b1d-9c2e-3a5f9d1b8c64', 'Lili-Rose Boudrie', '2025', 'khube', 'ESSEC', NULL, true, 2, 'active', NULL);

-- Progressions Yanis Sebai (voie approfondie) — ordre décroissant
INSERT INTO public.student_result_grades
  (student_result_id, subject, value, is_progression, sort_order)
VALUES
  ('a3c8d2f1-5e7b-4a9c-8b1d-2f4e8c0a7b53', 'LVA',           '+7,7', true, 1),
  ('a3c8d2f1-5e7b-4a9c-8b1d-2f4e8c0a7b53', 'Maths II appro', '+7,3', true, 2),
  ('a3c8d2f1-5e7b-4a9c-8b1d-2f4e8c0a7b53', 'Maths I appro',  '+6',   true, 3),
  ('a3c8d2f1-5e7b-4a9c-8b1d-2f4e8c0a7b53', 'Synthèse',       '+5',   true, 4);

-- Progressions Lili-Rose Boudrie (voie approfondie) — ordre décroissant
INSERT INTO public.student_result_grades
  (student_result_id, subject, value, is_progression, sort_order)
VALUES
  ('b4d9e3a2-6f8c-4b1d-9c2e-3a5f9d1b8c64', 'Maths I appro', '+9,3', true, 1),
  ('b4d9e3a2-6f8c-4b1d-9c2e-3a5f9d1b8c64', 'ESH',           '+7',   true, 2);
