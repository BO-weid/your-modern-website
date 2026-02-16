UPDATE landing_pages 
SET sections = jsonb_set(
  sections,
  '{6,items}',
  '[
    {"name": "Simon Chaussende", "photo_url": "https://cdn.prod.website-files.com/679cadfa885a5f937441a046/679cadfa885a5f937441a0cc_Frame%2025.webp", "role": "Co-fondateur de WeiD", "subtitle": "Polytechnique - HEC", "badge": "Polytechnique"},
    {"name": "David Colle", "photo_url": "https://cdn.prod.website-files.com/679cadfa885a5f937441a046/679cadfa885a5f937441a0ce_Frame%2028.webp", "role": "Co-fondateur de WeiD", "subtitle": "Professeur en classes préparatoires", "badge": "WeiD"},
    {"name": "Dan Sarfati", "role": "Mathématiques", "subtitle": "Polytechnique, ENS, Agrégé", "badge": "Polytechnique"},
    {"name": "Catherine Velay", "role": "Physique-Chimie", "subtitle": "Agrégée de physique", "badge": "Louis Le Grand"},
    {"name": "Philippe Gallic", "role": "Mathématiques", "badge": "Henri IV"},
    {"name": "Pierre Rizkallah", "role": "Physique-Chimie", "badge": "Ginette"},
    {"name": "Samy Sissaid", "role": "Informatique", "subtitle": "Polytechnique, Mines de Paris", "badge": "Polytechnique"},
    {"name": "Axel Delmotte", "role": "Anglais", "subtitle": "Docteur (Ph.D.) en linguistique", "badge": "WeiD"},
    {"name": "Daniel Saadoun", "role": "Lettres et Philosophie", "subtitle": "Agrégé de philosophie", "badge": "WeiD"}
  ]'::jsonb
)
WHERE slug = 'prepa-scientifique';