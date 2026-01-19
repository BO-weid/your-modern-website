-- Mettre Catherine Velay en premier et surligner la phrase sur Louis-le-Grand
UPDATE professors 
SET sort_order = 1,
    bio = 'Catherine Velay, diplômée de l''École normale supérieure de Lyon, est une figure de référence de l''enseignement de la physique en classes préparatoires scientifiques. <strong class="text-primary">Elle a exercé pendant près de quarante ans au lycée Louis-le-Grand</strong>, où elle a enseigné la physique en MPSI en chaire supérieure, formant plusieurs générations d''étudiants au plus haut niveau d''exigence académique. Cette longévité exceptionnelle au sein de l''un des lycées les plus sélectifs de France lui confère une expérience pédagogique rare et une connaissance absolument approfondie des programmes et des attentes des concours des écoles d''ingénieurs.

Agrégée de physique, elle a également été responsable pendant de nombreuses années de la préparation des élèves de Louis-le-Grand aux Olympiades internationales de physique, participant directement à la formation des candidats français aux épreuves nationale et internationale. Son enseignement s''appuie sur des supports de cours reconnus pour leur rigueur, leur clarté et leur efficacité, largement réputés dans le monde des classes préparatoires. Sa maîtrise parfaite des épreuves écrites et orales, alliée à une exigence intellectuelle constante, permet aux étudiants de construire des bases solides, une méthode précise et une compréhension fine des raisonnements attendus aux concours.'
WHERE id = '521758a9-3419-4154-904e-8c0586d8a8e7';

-- Mettre Pierre Rizkallah en deuxième position
UPDATE professors 
SET sort_order = 2
WHERE id = '12dfcb70-a933-4a93-98c7-87d7a5fb9bc4';