UPDATE public.jpo_dates
SET description = CASE
  WHEN date_evenement = '2026-07-01' THEN 'Journée Portes Ouvertes — Élèves de Première'
  WHEN date_evenement = '2026-07-02' THEN 'Réunion d''information en ligne — Élèves de Première'
END
WHERE date_evenement IN ('2026-07-01', '2026-07-02');