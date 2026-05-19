
-- Supprimer le doublon David Colle (david-colle-talents) qui a été remplacé par david-colle
DELETE FROM public.professor_testimonials WHERE professor_id = '3e63efe4-6262-48d1-a17c-067aa89c6d91';
DELETE FROM public.professors WHERE id = '3e63efe4-6262-48d1-a17c-067aa89c6d91';
