-- 1. Corriger le prénom et l'année d'Adrien Hajeri
UPDATE public.student_results 
SET student_name = 'Adrien Hajeri', year = '2024', updated_at = now()
WHERE id = '5e3a268b-0c33-4fb9-98d3-25abdab1e46e';

-- 2. Corriger l'année de Quentin Brisemur
UPDATE public.student_results 
SET year = '2024', updated_at = now()
WHERE id = '43acc014-5d67-47c5-b4a0-e75110ad2225';