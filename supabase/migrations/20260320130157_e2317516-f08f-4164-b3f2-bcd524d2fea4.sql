UPDATE landing_pages
SET sections = jsonb_set(
  sections::jsonb,
  (
    SELECT ARRAY[(idx - 1)::text, 'items']
    FROM jsonb_array_elements(sections::jsonb) WITH ORDINALITY AS t(elem, idx)
    WHERE elem->>'type' = 'stats'
    LIMIT 1
  ),
  '[
    {"value": "28", "label": "étudiants maximum par classe"},
    {"value": "Henri IV", "label": "Louis Le Grand, Ginette : la provenance de nos professeurs"},
    {"value": "100%", "label": "transparents sur nos résultats"},
    {"value": "24H/7J", "label": "accès aux locaux"}
  ]'::jsonb
)
WHERE slug = 'prepa-scientifique';