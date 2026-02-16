UPDATE landing_pages
SET sections = jsonb_set(
  sections,
  '{2, text}',
  '"<p>Pour la première année d''existence de sa classe préparatoire, WeiD Prépa recrute uniquement une classe préparatoire <strong>MPSI</strong> afin d''assurer un accompagnement irréprochable de nos étudiants vers le concours avec un nombre restreint d''étudiants.</p><p>WeiD assurera dès la rentrée 2026 une continuité de parcours avec la filière MP.</p>"'
)
WHERE slug = 'prepa-scientifique' AND status = 'published';