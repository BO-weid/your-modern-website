UPDATE landing_pages 
SET sections = jsonb_set(sections, '{0,image_url}', '"/images/landing/etudiants-classe-hero.jpg"')
WHERE slug = 'prepa-scientifique';