
-- Insert new contacts (skip if email already exists)
INSERT INTO public.contacts (first_name, last_name, email, phone, classe, lycee_origine, status, source)
SELECT v.first_name, v.last_name, v.email, v.phone, v.classe, v.lycee_origine, 'new', 'jpo_manuel'
FROM (VALUES
  ('Jessica','Roux','jessicaroux1639@gmail.com','+33769361904','Post-Bac','Léonard de Vinci'),
  ('Joys','Ralit','jralit2006@gmail.com','+33782934485','Post-Bac','Maurice Genevoix'),
  ('Eleonore','Lansac','leonorlansac136@gmail.com','+33695550872','Première','Bernard de Ventadour'),
  ('Raissa','Eckert','eckert.raissa@orange.fr','+33631860071','Autre','Collège des Ménétriers'),
  ('Maiwenn','Le Clanche','maiwennlc07@icloud.com','+33782818022','Autre','Sainte Anne D''Auray'),
  ('Fatma','Elabed','fatma.ela216@gmail.com','+33610784390','Autre','Nicolas Appert'),
  ('Clarence','Rouhier','clarencerouhier@gmail.com','+33767818866','CPGE 1ère année','Saint Erembert'),
  ('Gabriel','Bareux','gabriel.bareux@neuf.fr','+33760910417','Première','Paul Langevin'),
  ('Marion','Idiart','marion.idiart@gmail.com','+33667130504','Terminale','(inconnu)'),
  ('Clemence','Priod','clemencepriod@me.com','+33626262961','Première','Franklin Saint-Louis de Gonzague'),
  ('Guillaume','Rameau','guillaume.rameau@yahoo.fr','+33637705402','Première','Pierre Corneille La Celle-Saint-Cloud')
) AS v(first_name, last_name, email, phone, classe, lycee_origine)
WHERE NOT EXISTS (
  SELECT 1 FROM public.contacts c WHERE lower(btrim(c.email)) = lower(btrim(v.email))
);

-- Insert JPO interactions for all 11 (skip if same contact already has a JPO on 2026-05-30)
INSERT INTO public.interactions (
  contact_id, interaction_type, event_type, event_date, form_source, program,
  call_confirmed, no_response, comments, submitted_at
)
SELECT
  c.id, 'jpo', 'portes-ouvertes', '2026-05-30'::timestamptz, 'portes-ouvertes', 'prepa-ecg',
  false, false, 'Nombre de personnes: ' || v.nb, now()
FROM (VALUES
  ('jessicaroux1639@gmail.com', 1),
  ('jralit2006@gmail.com', 2),
  ('leonorlansac136@gmail.com', 2),
  ('eckert.raissa@orange.fr', 1),
  ('maiwennlc07@icloud.com', 1),
  ('fatma.ela216@gmail.com', 1),
  ('clarencerouhier@gmail.com', 3),
  ('gabriel.bareux@neuf.fr', 2),
  ('marion.idiart@gmail.com', 1),
  ('clemencepriod@me.com', 4),
  ('guillaume.rameau@yahoo.fr', 2)
) AS v(email, nb)
JOIN public.contacts c ON lower(btrim(c.email)) = lower(btrim(v.email))
WHERE NOT EXISTS (
  SELECT 1 FROM public.interactions i
  WHERE i.contact_id = c.id
    AND i.interaction_type = 'jpo'
    AND i.event_date::date = '2026-05-30'
);
