UPDATE landing_pages SET sections = jsonb_set(
  sections,
  '{6,items,3,answer}',
  '"L''ensemble des modalités liées aux frais de scolarité sont précisées dans la brochure. WeiD accueille des boursiers et travaille avec les familles sur les dispositifs d''aide disponibles."'::jsonb
) WHERE slug = 'prepa-scientifique';