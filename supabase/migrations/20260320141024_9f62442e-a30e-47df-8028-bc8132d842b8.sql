UPDATE landing_pages SET sections = jsonb_set(
  sections,
  '{6,items,1,answer}',
  '"La prépa ECG WeiD est devenue l''une des meilleures de France dès sa première année (95% admis Top 8). Nous avons réuni exactement la même équipe, la même méthode et le même état d''esprit pour la prépa scientifique. Notre première promotion passera les concours en 2027, avec pour ambition d''intégrer les meilleures écoles d''ingénieurs."'::jsonb
) WHERE slug = 'prepa-scientifique';