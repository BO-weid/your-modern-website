-- 1. Désactiver M. Matterra (ne plus l'afficher sur le site)
UPDATE public.professors 
SET status = 'inactive', updated_at = now()
WHERE id = '4d84126e-01ba-4303-b4b1-4087ae8ce7b3';

-- 2. Changer le subject de Blaise Bachofen de "Philosophie" à "Lettres et Philosophie"
UPDATE public.professors 
SET subject = 'Lettres et Philosophie', updated_at = now()
WHERE id = '9d27da33-351e-4aee-af77-8aad653b01c8';

-- 3. Assigner "Lettres et Philosophie" à Daniel Saadoun
UPDATE public.professors 
SET subject = 'Lettres et Philosophie', updated_at = now()
WHERE id = '83b5089d-5cf0-4344-958c-fe1ba7127afe';