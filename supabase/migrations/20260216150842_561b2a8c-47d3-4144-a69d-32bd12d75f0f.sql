UPDATE landing_pages 
SET sections = jsonb_set(
  jsonb_set(
    sections,
    '{5,image_url}', '"/images/landing/etudiantes-travail-binome.jpg"'
  ),
  '{5,text}', '"<p>Un effectif réduit, <strong>28 maximum</strong>, avec un <strong>mentor diplômé de Grandes Écoles attitré par étudiant</strong>, garantissant de <strong>meilleures interactions</strong> des professeurs et des étudiants, <strong>davantage de khôlles</strong> et de <strong>préparations aux oraux</strong> durant l''année, des classes construites pour <strong>l''émulation.</strong></p>"'
)
WHERE slug = 'prepa-scientifique';