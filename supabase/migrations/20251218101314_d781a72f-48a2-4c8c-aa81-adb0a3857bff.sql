-- Insertion des professeurs
INSERT INTO public.professors (name, slug, title, subject, program, status, sort_order) VALUES
('M. Avila-Martinez', 'avila-martinez', 'Professeur d''Espagnol', 'Espagnol', 'prepa-ecg', 'active', 1),
('M. Matterra', 'matterra', 'Professeur de Mathématiques Appliquées', 'Mathématiques Appliquées', 'prepa-ecg', 'active', 2),
('Mme Ourbak', 'ourbak', 'Professeur de Géopolitique', 'Géopolitique / HGG', 'prepa-ecg', 'active', 3),
('M. Daniel Saadoun', 'daniel-saadoun', 'Professeur', NULL, 'prepa-ecg', 'active', 4),
('M. Cailleux', 'cailleux', 'Professeur d''Allemand', 'Allemand', 'prepa-ecg', 'active', 5);

-- Insertion des témoignages
INSERT INTO public.professor_testimonials (professor_id, student_name, quote, school_integrated, student_role, year, featured, status, sort_order)
SELECT 
  p.id,
  'Aissatou Ba',
  'M. Avila-Martinez m''a fait énormément progresser en espagnol. C''est un professeur très exigeant sur la méthode, et grâce à lui, j''ai vraiment appris à travailler l''espagnol, ma LV2, avec rigueur. Il m''a aidée à structurer ma pensée et à exprimer mes idées de façon plus claire et précise, aussi bien à l''oral qu''à l''écrit. Je suis passée de 7,1 avec lui en classe à 14,2 à l''écrit au concours.',
  NULL,
  'Étudiante',
  '2025',
  true,
  'active',
  1
FROM public.professors p WHERE p.slug = 'avila-martinez';

INSERT INTO public.professor_testimonials (professor_id, student_name, quote, school_integrated, student_role, year, featured, status, sort_order)
SELECT 
  p.id,
  'Jaime Carneiro',
  'J''aimerais parler de Monsieur Matterra, professeur de mathématiques appliquées. Monsieur Matterra est sûrement l''un des meilleurs professeurs de maths que j''ai eu, son approche des maths priorise la compréhension vraiment des maths dans son ensemble (applications dans la vie courante notamment) plutôt qu''un apprentissage bête de milliers de formules. Il donne goût aux mathématiques et nous apprend une nouvelle manière de les traiter. Mon plus grand progrès cette année fut en maths grâce à Monsieur Matterra. Toujours souriant et blagueur dès 8h du matin, il n''hésitera pas à prendre son temps sur un point du cours qui bloque, pour être sûr que nous suivons tous en même temps : personne n''est laissé derrière. Je dois en partie mon admissibilité à l''ESSEC à lui, et je lui en remercie du fond du cœur.',
  'ESSEC 2025',
  'Maths Appli / HGG',
  '2025',
  true,
  'active',
  1
FROM public.professors p WHERE p.slug = 'matterra';

INSERT INTO public.professor_testimonials (professor_id, student_name, quote, school_integrated, student_role, year, featured, status, sort_order)
SELECT 
  p.id,
  'Farah Benamer',
  'Madame Ourbak a été plus qu''une professeur de géopolitique tout au long de l''année. En plus des cours physiques qui étaient d''une grande qualité, elle nous a fourni un grand nombre de ressources pour nous faciliter la préparation aux écrits ainsi qu''aux oraux. Elle nous a également transmis tous ses conseils d''ancienne préparationnaire afin de nous aider au mieux. Un grand merci à elle.',
  NULL,
  'Étudiante',
  '2025',
  true,
  'active',
  1
FROM public.professors p WHERE p.slug = 'ourbak';

INSERT INTO public.professor_testimonials (professor_id, student_name, quote, school_integrated, student_role, year, featured, status, sort_order)
SELECT 
  p.id,
  'Farah Benamer',
  'Parmi les rencontres marquantes de mon année de cube chez WeiD, celle avec Monsieur Saadoun a été déterminante. C''est un enseignant passionné, profondément investi dans la réussite de ses étudiants, qui ne se contente pas de "faire cours", mais qui accompagne, motive et pousse chacun à se dépasser.',
  NULL,
  'Étudiante',
  '2025',
  true,
  'active',
  1
FROM public.professors p WHERE p.slug = 'daniel-saadoun';

INSERT INTO public.professor_testimonials (professor_id, student_name, quote, school_integrated, student_role, year, featured, status, sort_order)
SELECT 
  p.id,
  'Lazare Hochet-Raab',
  'Monsieur Cailleux m''a permis d''avoir un véritable déclic en allemand. Cette langue que j''évitais est devenue un plaisir à étudier grâce à ses conseils, encouragements et méthodes.',
  'ESSEC 2025',
  'Maths Appli / HGG',
  '2025',
  true,
  'active',
  1
FROM public.professors p WHERE p.slug = 'cailleux';

INSERT INTO public.professor_testimonials (professor_id, student_name, quote, school_integrated, student_role, year, featured, status, sort_order)
SELECT 
  p.id,
  'Lazare Hochet-Raab',
  'Les cours complets, tant en précision qu''en méthode, de Madame Ourbak sont des mines d''or de connaissances absolument essentielles aux concours. Sans elle, mon niveau en géopolitique aurait sûrement stagné, alors qu''il a grimpé tout au long de l''année.',
  'ESSEC 2025',
  'Maths Appli / HGG',
  '2025',
  true,
  'active',
  2
FROM public.professors p WHERE p.slug = 'ourbak';

INSERT INTO public.professor_testimonials (professor_id, student_name, quote, school_integrated, student_role, year, featured, status, sort_order)
SELECT 
  p.id,
  'Lazare Hochet-Raab',
  'Monsieur Matterra rend accessible à tous les mathématiques, matière essentielle en prépa. Son approche ludique et instructive permet à tous les élèves de comprendre et aborder les maths, et m''a permis de prendre confiance en moi face aux sujets.',
  'ESSEC 2025',
  'Maths Appli / HGG',
  '2025',
  true,
  'active',
  2
FROM public.professors p WHERE p.slug = 'matterra';