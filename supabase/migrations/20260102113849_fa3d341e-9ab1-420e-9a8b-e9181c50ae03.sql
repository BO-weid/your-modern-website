-- Update before_description for Benjamin Mephon and Louis Rameix
UPDATE public.student_results 
SET before_description = 'Admissible Sciences Po'
WHERE student_name = 'Benjamin Mephon';

UPDATE public.student_results 
SET before_description = 'Aucune admission l''année précédente'
WHERE student_name = 'Louis Rameix';