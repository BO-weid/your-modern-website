-- Mise à jour de la JPO "Dédiée aux élèves de Première" :
-- - Changement de date : 1er juillet -> 8 juillet 2026
-- - Mise à jour du titre

UPDATE public.jpo_dates
SET 
  date_evenement = '2026-07-08',
  description = 'Journée Portes Ouvertes — Dédiée aux élèves de Première'
WHERE date_evenement = '2026-07-01';

UPDATE public.jpo_dates
SET 
  description = 'Réunion d''information en ligne — Dédiée aux élèves de Première'
WHERE date_evenement = '2026-07-02';