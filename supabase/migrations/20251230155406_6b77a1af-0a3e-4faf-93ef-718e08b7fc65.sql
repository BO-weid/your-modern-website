-- 1. Transférer les témoignages des doublons vers les profils complets

-- Témoignage de M. Avila-Martinez (a0dceb9b-2fce-40ae-9f23-0f6c940371f2) → Jaime Avila-Martínez (00dd6a29-7563-4306-a654-f60729e778b0)
UPDATE professor_testimonials 
SET professor_id = '00dd6a29-7563-4306-a654-f60729e778b0'
WHERE professor_id = 'a0dceb9b-2fce-40ae-9f23-0f6c940371f2';

-- Témoignages de Mme Ourbak (9069a091-80d2-421f-8644-e083123d922d) → Bénédicte Ourbak (d7b7fc44-ddc2-4cd6-abb8-ce22bac6d10b)
UPDATE professor_testimonials 
SET professor_id = 'd7b7fc44-ddc2-4cd6-abb8-ce22bac6d10b'
WHERE professor_id = '9069a091-80d2-421f-8644-e083123d922d';

-- Témoignage de M. Cailleux (3649199a-bd5a-464f-8364-299a1b710cdf) → Jean-François Cailleux (abe207c9-61de-4f55-9634-4610dd6e952c)
UPDATE professor_testimonials 
SET professor_id = 'abe207c9-61de-4f55-9634-4610dd6e952c'
WHERE professor_id = '3649199a-bd5a-464f-8364-299a1b710cdf';

-- 2. Supprimer les doublons (profils sans bio complet)
DELETE FROM professors WHERE id = 'a0dceb9b-2fce-40ae-9f23-0f6c940371f2'; -- M. Avila-Martinez
DELETE FROM professors WHERE id = '9069a091-80d2-421f-8644-e083123d922d'; -- Mme Ourbak
DELETE FROM professors WHERE id = '3649199a-bd5a-464f-8364-299a1b710cdf'; -- M. Cailleux (sans prénom)