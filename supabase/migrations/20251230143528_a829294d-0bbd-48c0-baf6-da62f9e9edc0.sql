-- Migrer les témoignages de professor_testimonials vers testimonials
INSERT INTO testimonials (author_first_name, author_last_name, quote, role, school_integrated, category, program, professor_id, featured, year, sort_order, status)
SELECT 
  SPLIT_PART(pt.student_name, ' ', 1) as author_first_name,
  COALESCE(NULLIF(SUBSTRING(pt.student_name FROM POSITION(' ' IN pt.student_name) + 1), ''), pt.student_name) as author_last_name,
  pt.quote,
  pt.student_role as role,
  pt.school_integrated,
  'student' as category,
  'prepa-ecg' as program,
  pt.professor_id,
  pt.featured,
  pt.year,
  pt.sort_order + 100 as sort_order,
  pt.status
FROM professor_testimonials pt
WHERE pt.status = 'active';

-- Mettre à jour les photos des témoignages existants (correspondance par nom)
-- Benjamin Mephon
UPDATE testimonials SET photo_url = '/src/assets/testimonial-benjamin-mephon.png' 
WHERE author_first_name = 'Benjamin' AND author_last_name = 'Mephon';

-- Adrien Hajeri  
UPDATE testimonials SET photo_url = '/src/assets/testimonial-adrien-hajeri.png'
WHERE author_first_name = 'Adrien' AND author_last_name = 'Hajeri';

-- Jeanne Février
UPDATE testimonials SET photo_url = '/src/assets/testimonial-jeanne-fevrier.png'
WHERE author_first_name = 'Jeanne' AND author_last_name = 'Février';

-- Jaime Carneiro
UPDATE testimonials SET photo_url = '/src/assets/testimonial-jaime-carneiro.png'
WHERE author_first_name = 'Jaime' AND author_last_name = 'Carneiro';

-- Lazare Hochet-Raab
UPDATE testimonials SET photo_url = '/src/assets/testimonial-lazare-hochet-raab.png'
WHERE author_first_name = 'Lazare' AND author_last_name = 'Hochet-Raab';

-- Roman Blanchard
UPDATE testimonials SET photo_url = '/src/assets/testimonial-roman-blanchard.png'
WHERE author_first_name ILIKE 'Roman%' OR author_first_name ILIKE 'Román%';

-- Christophe Stener
UPDATE testimonials SET photo_url = '/src/assets/testimonial-christophe-stener.png'
WHERE author_first_name = 'Christophe' AND author_last_name = 'Stener';

-- Sophie Aurant
UPDATE testimonials SET photo_url = '/src/assets/testimonial-sophie-aurant.png'
WHERE author_first_name = 'Sophie' AND author_last_name = 'Aurant';

-- Thierry Louzier
UPDATE testimonials SET photo_url = '/src/assets/testimonial-thierry-louzier.png'
WHERE author_first_name = 'Thierry' AND author_last_name = 'Louzier';

-- Samantha Cabarrus
UPDATE testimonials SET photo_url = '/src/assets/testimonial-samantha-cabarrus.png'
WHERE author_first_name = 'Samantha' AND author_last_name = 'Cabarrus';

-- Christophe Simond
UPDATE testimonials SET photo_url = '/src/assets/testimonial-christophe-simond.png'
WHERE author_first_name = 'Christophe' AND author_last_name = 'Simond';