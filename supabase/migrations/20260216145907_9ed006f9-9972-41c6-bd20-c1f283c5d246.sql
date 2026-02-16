
UPDATE landing_pages 
SET sections = jsonb_set(
  jsonb_set(
    jsonb_set(
      jsonb_set(
        jsonb_set(
          sections,
          '{0,image_url}', '"/images/landing/campus-classroom-1.jpg"'
        ),
        '{2,image_url}', '"/images/landing/mathematiques-tableau-vert.jpg"'
      ),
      '{3,image_url}', '"/images/landing/campus-conference.jpg"'
    ),
    '{4,image_url}', '"/images/landing/professeur-correction-copies.jpg"'
  ),
  '{5,image_url}', '"/images/landing/campus-working-1.jpg"'
)
WHERE slug = 'prepa-scientifique';
