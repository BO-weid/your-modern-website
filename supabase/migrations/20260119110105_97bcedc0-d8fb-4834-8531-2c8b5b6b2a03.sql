-- Mettre à jour les photo_url pour les témoignages WeiD Talents
UPDATE testimonials 
SET photo_url = '/src/assets/talents-action/imad-course.jpg'
WHERE author_first_name = 'Imad' AND program = 'talents';

UPDATE testimonials 
SET photo_url = '/src/assets/talents-action/margaux-equitation.jpg'
WHERE author_first_name = 'Margaux' AND program = 'talents';

UPDATE testimonials 
SET photo_url = '/src/assets/talents-action/melvin-volley.jpg'
WHERE author_first_name = 'Melvin' AND program = 'talents';

UPDATE testimonials 
SET photo_url = '/src/assets/talents-action/martin-kayak.jpg'
WHERE author_first_name = 'Martin' AND program = 'talents';