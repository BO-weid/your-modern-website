-- Step 1: Add programs column as array (keep program column for now for compatibility)
ALTER TABLE public.professors ADD COLUMN IF NOT EXISTS programs text[] DEFAULT '{}';

-- Step 2: Migrate existing program values to programs array
UPDATE public.professors SET programs = ARRAY[program] WHERE program IS NOT NULL AND (programs IS NULL OR array_length(programs, 1) IS NULL);

-- Step 3: Insert all missing ECG professors with their EXACT bios

-- Jacques Malet (Mathématiques ECG)
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'Jacques Malet',
  'jacques-malet',
  'Professeur de Mathématiques',
  'Mathématiques',
  'prepa-ecg',
  ARRAY['prepa-ecg'],
  'Agrégé de mathématiques, professeur de chaire supérieure au lycée Saint Louis de 2001 à 2014, Jacques Malet fut aussi concepteur de sujets, correcteur et interrogateur pour HEC de 2010 à 2020, fonction qu''il assume à l''université Claude Bernard de Lyon I dans le cadre du concours d''entrée dans les écoles d''actuariat et de statistique (BECEAS). Il est par ailleurs diplômé de l''ISUP et possède un PhD en statistiques de Rutgers University, New Jersey.',
  'active',
  1
)
ON CONFLICT (slug) DO UPDATE SET bio = EXCLUDED.bio, programs = EXCLUDED.programs;

-- Alban Moreau (Mathématiques ECG)
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'Alban Moreau',
  'alban-moreau',
  'Professeur de Mathématiques',
  'Mathématiques',
  'prepa-ecg',
  ARRAY['prepa-ecg'],
  'Après une math spé MP*, Alban Moreau est diplômé du magistère de mathématiques de l''ENS Ulm ainsi que d''un DEA de mathématiques pures de l''université d''Orsay. Il poursuit ses études de topologie algébrique et géométrie algébrique dans les universités de Paris 7, Nagoya et Munich (LMU) et a été reçu à l''agrégation externe de mathématiques. Il a enseigné à Ipesup en classe préparatoire HEC jusqu''en 2020 avant de rejoindre Intégrale et WeiD où il enseigne en première année.',
  'active',
  2
)
ON CONFLICT (slug) DO UPDATE SET bio = EXCLUDED.bio, programs = EXCLUDED.programs;

-- Philippe Gallic (Mathématiques ECG + MPSI)
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'Philippe Gallic',
  'philippe-gallic',
  'Professeur de Mathématiques',
  'Mathématiques',
  'prepa-ecg',
  ARRAY['prepa-ecg', 'prepa-mpsi'],
  'Philippe Gallic a enseigné la quasi totalité de sa carrière en classes préparatoires, d''abord en filière HEC puis en filière scientifique, en classe de mathématiques supérieures puis en mathématiques spéciales. Il a passé plus d''une vingtaine d''années au lycée Henri IV, a participé a de nombreux concours d''écoles d''ingénieurs, de recrutement de professeurs et a pendant une dizaine d''années, au tournant des années 2000, joué un rôle très actif au concours HEC. Il continue à garder le contact avec d''une part, les étudiants en effectuant des interrogations orales en MPSI et MP* dans les lycées du quartier latin, et, d''autre part, avec les lycéens, en participant au concours Tescia.',
  'active',
  3
)
ON CONFLICT (slug) DO UPDATE SET bio = EXCLUDED.bio, programs = EXCLUDED.programs;

-- Daniel Saadoun (Philosophie ECG)
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'Daniel Saadoun',
  'daniel-saadoun',
  'Professeur de Philosophie - Chaire Supérieure',
  'Philosophie',
  'prepa-ecg',
  ARRAY['prepa-ecg'],
  'Agrégé de philosophie, Professeur de philosophie et de culture générale - Chaire Supérieure, Daniel Saadoun a enseigné en classe préparatoire au Lycée Saint Louis à Paris de 1995 à 2018. Il a été correcteur de l''épreuve de culture générale du Concours d''entrée à l''ENA de 2000 à 2007, membre du jury de concours d''entrée aux écoles de commerce HEC School of Management – ESCP Business School 1985 à 2021. Maître de conférences à Sciences Po Paris en philosophie publique, en sciences politiques, en humanités, il fut Président de jury de Grand Oral de 1993 à 2002. Il est co-auteur de L''Amitié, de La Paix chez Hachette Livre Université, ainsi que du Mal chez DUNOD.',
  'active',
  10
)
ON CONFLICT (slug) DO UPDATE SET bio = EXCLUDED.bio, programs = EXCLUDED.programs;

-- Blaise Bachofen (Philosophie ECG)
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'Blaise Bachofen',
  'blaise-bachofen',
  'Professeur de Philosophie',
  'Philosophie',
  'prepa-ecg',
  ARRAY['prepa-ecg'],
  'Normalien, agrégé et docteur en philosophie, Blaise Bachofen a enseigné la culture générale et la philosophie jusqu''en 2022 en classes préparatoires à Ipesup-Prepasup. Il est maitre de conférences à Cergy Paris-Université et à l''IEP de Saint Germain-en-Laye. Spécialiste du XVIIIème siècle, il l''est plus encore de Rousseau auquel il a consacré sa thèse, publiée chez Payot, et une édition commentée du Discours sur l''inégalité chez Garnier Flammarion.',
  'active',
  11
)
ON CONFLICT (slug) DO UPDATE SET bio = EXCLUDED.bio, programs = EXCLUDED.programs;

-- Juliette de Dieuleveult (Lettres et Philosophie ECG)
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'Juliette de Dieuleveult',
  'juliette-de-dieuleveult',
  'Professeure de Lettres et Philosophie',
  'Lettres et Philosophie',
  'prepa-ecg',
  ARRAY['prepa-ecg'],
  'Normalienne (Ulm), agrégée de lettres modernes, Juliette de Dieuleveult a été plume en cabinets ministériels avant de rejoindre L''Oréal comme responsable marketing puis ressources humaines. Docteur en théologie et en études latines, elle enseigne dorénavant la philosophie et la théologie à l''Institut Catholique de Paris et au Collège des Bernardins. Ses recherches portent sur la patristique, en particulier sur l''œuvre de saint Augustin.',
  'active',
  12
)
ON CONFLICT (slug) DO UPDATE SET bio = EXCLUDED.bio, programs = EXCLUDED.programs;

-- David Colle (ESH - Fondateur)
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'David Colle',
  'david-colle',
  'Fondateur & Professeur d''ESH',
  'ESH',
  'prepa-ecg',
  ARRAY['prepa-ecg'],
  'Co-fondateur de WeiD, il a formé des générations d''étudiants aux concours des Grandes Écoles. Auteur de nombreux ouvrages de référence en économie et sociologie.',
  'active',
  20
)
ON CONFLICT (slug) DO UPDATE SET bio = EXCLUDED.bio, programs = EXCLUDED.programs;

-- François Ratte (Géopolitique ECG)
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'François Ratte',
  'francois-ratte',
  'Professeur de Géopolitique',
  'Géopolitique',
  'prepa-ecg',
  ARRAY['prepa-ecg'],
  'Normalien, agrégé d''Histoire, ancien élève du lycée Louis-le-Grand, François Ratte est rédacteur des comptes rendus à l''Assemblée nationale.',
  'active',
  30
)
ON CONFLICT (slug) DO UPDATE SET bio = EXCLUDED.bio, programs = EXCLUDED.programs;

-- Bénédicte Ourbak (Géopolitique ECG)
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'Bénédicte Ourbak',
  'benedicte-ourbak',
  'Professeure de Géopolitique',
  'Géopolitique',
  'prepa-ecg',
  ARRAY['prepa-ecg'],
  'Agrégée d''histoire (reçue 12ème au concours d''entrée en 2024), Bénédicte Ourbak est également diplômée d''HEC Paris, de l''Université Paris II Panthéon Assas et titulaire du CAPA. Dès son intégration en Grande École, elle s''est vu proposer d''être khôlleuse en Géopolitique au Lycée Saint Louis où elle avait effectué – et majoré le concours d''entrée à HEC – sa classe préparatoire. Elle est en charge du cours d''HGG en seconde année de la classe préparatoire ainsi qu''au sein du programme Talents.',
  'active',
  31
)
ON CONFLICT (slug) DO UPDATE SET bio = EXCLUDED.bio, programs = EXCLUDED.programs;

-- Charlotte Audiard (Anglais ECG) - update existing to add ECG
UPDATE public.professors 
SET programs = ARRAY['prepa-ecg', 'school-talents'],
    bio = 'Charlotte Audiard est normalienne, agrégée d''anglais et titulaire d''un DEA en littérature anglaise et arts du spectacle. Elle enseigne en classes préparatoires dans un grand lycée parisien, est membre de jurys de concours (écoles de commerce et d''ingénieurs) et régulièrement sollicitée pour des traductions. Elle est également musicienne, passionnée de cinéma et de pédagogie, outils qu''elle met au service de son enseignement dans une approche de coaching personnalisé.'
WHERE slug = 'charlotte-audiard';

-- If Charlotte Audiard doesn't exist, insert her
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'Charlotte Audiard',
  'charlotte-audiard',
  'Professeure d''Anglais',
  'Anglais',
  'prepa-ecg',
  ARRAY['prepa-ecg', 'school-talents'],
  'Charlotte Audiard est normalienne, agrégée d''anglais et titulaire d''un DEA en littérature anglaise et arts du spectacle. Elle enseigne en classes préparatoires dans un grand lycée parisien, est membre de jurys de concours (écoles de commerce et d''ingénieurs) et régulièrement sollicitée pour des traductions. Elle est également musicienne, passionnée de cinéma et de pédagogie, outils qu''elle met au service de son enseignement dans une approche de coaching personnalisé.',
  'active',
  40
)
ON CONFLICT (slug) DO NOTHING;

-- Jean-François Cailleux (Allemand ECG)
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'Jean-François Cailleux',
  'jean-francois-cailleux',
  'Professeur d''Allemand',
  'Allemand',
  'prepa-ecg',
  ARRAY['prepa-ecg'],
  'Jean-François est un ancien élève de l''Ecole Normale Supérieure de la rue d''Ulm, licencié d''anglais et agrégé de l''Université en allemand. Durant toute sa carrière, il a enseigné en classes préparatoires dans l''enseignement public aussi bien que privé. Jusqu''à son départ à la retraite de l''Education Nationale en 2017, il a été Professeur de Chaire Supérieure et enseigné la littérature allemande dans les classes d''hypokhagne et khâgne du Lycée Fénelon à Paris. Parallèlement, il a travaillé à IPESUP de 1978 à 2021.',
  'active',
  41
)
ON CONFLICT (slug) DO UPDATE SET bio = EXCLUDED.bio, programs = EXCLUDED.programs;

-- Jaime Avila-Martínez (Espagnol ECG)
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'Jaime Avila-Martínez',
  'jaime-avila-martinez',
  'Professeur d''Espagnol',
  'Espagnol',
  'prepa-ecg',
  ARRAY['prepa-ecg'],
  'Ancien élève de l''École normale supérieure de Lyon et professeur agrégé d''espagnol, Jaime Avila-Martínez a notamment enseigné à l''université de Paris I Panthéon-Sorbonne et Sciences-Po Paris. Il enseigne en classe préparatoire aux grandes écoles littéraire et commerciale au lycée Stanislas à Paris et à WeiD. Jaime participe à de nombreux jurys de concours (Agrégation externe d''espagnol, CAPES externe d''espagnol, Concours général des lycées). Il travaille en tandem avec Claudina Corel.',
  'active',
  42
)
ON CONFLICT (slug) DO UPDATE SET bio = EXCLUDED.bio, programs = EXCLUDED.programs;

-- Claudina Corel (Espagnol ECG)
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'Claudina Corel',
  'claudina-corel',
  'Professeure d''Espagnol',
  'Espagnol',
  'prepa-ecg',
  ARRAY['prepa-ecg'],
  'Agrégée d''espagnol, Claudina Corel a été jury aux concours du Capes et a participé au pilotage des nouveaux programmes LLCE. Elle a par ailleurs été formatrice à l''Agrégation interne à Paris IV Sorbonne et au collège Sévigné. Passionnée de cinéma, elle l''a enseigné dans le cadre des cours d''Arts Visuels et a animé un ciné-club au Studio des Ursulines pendant dix ans. Elle enseigne actuellement en CPGE à Sainte Croix à Neuilly et à WeiD et poursuit son travail de traductrice pour des revues de psychanalyse.',
  'active',
  43
)
ON CONFLICT (slug) DO UPDATE SET bio = EXCLUDED.bio, programs = EXCLUDED.programs;

-- Anne-Gaëlle Delhaye (Italien ECG)
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'Anne-Gaëlle Delhaye',
  'anne-gaelle-delhaye',
  'Professeure d''Italien',
  'Italien',
  'prepa-ecg',
  ARRAY['prepa-ecg'],
  'Agrégée d''italien, Anne-Gaëlle Delhaye enseigne depuis une vingtaine d''années, au lycée puis en classes préparatoires ECG ou dans le cadre de l''inter-scolarité pour des élèves d''Henri IV et de Louis le Grand. Elle est également directrice d''écoles bilingues, traductrice et auteur de Se préparer aux épreuves de traduction en italien (Ellipses, 2021).',
  'active',
  44
)
ON CONFLICT (slug) DO UPDATE SET bio = EXCLUDED.bio, programs = EXCLUDED.programs;

-- Kang Wang (Chinois ECG)
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'Kang Wang',
  'kang-wang',
  'Professeure de Chinois',
  'Chinois',
  'prepa-ecg',
  ARRAY['prepa-ecg'],
  'Enseignante de chinois en CPGE depuis 10 ans, elle intervient dans plusieurs classes préparatoires HEC à Paris. Ancienne professeure de chinois et de civilisation comparée à l''Université Paris-Sorbonne et dans des écoles de commerce, elle a également été conceptrice et membre de jury pour divers concours. Sa méthode pédagogique est à la fois rigoureuse et personnalisée, intégrant une riche dimension culturelle et civilisationnelle.',
  'active',
  45
)
ON CONFLICT (slug) DO UPDATE SET bio = EXCLUDED.bio, programs = EXCLUDED.programs;

-- Gabriel Koutchinsky (Informatique MPSI)
INSERT INTO public.professors (name, slug, title, subject, program, programs, bio, status, sort_order)
VALUES (
  'Gabriel Koutchinsky',
  'gabriel-koutchinsky',
  'Professeur d''Informatique & Python',
  'Informatique',
  'prepa-mpsi',
  ARRAY['prepa-mpsi', 'prepa-ecg'],
  'Diplômé d''HEC et data scientist, il apporte une vision pratique et professionnelle de l''informatique.',
  'active',
  50
)
ON CONFLICT (slug) DO UPDATE SET bio = EXCLUDED.bio, programs = EXCLUDED.programs;

-- Update Ambroise Soubrier to include MPSI
UPDATE public.professors 
SET programs = ARRAY['prepa-ecg', 'prepa-mpsi', 'school-talents']
WHERE slug = 'ambroise-soubrier';