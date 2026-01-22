-- Supprimer l'ancienne contrainte si elle existe
ALTER TABLE jpo_dates 
DROP CONSTRAINT IF EXISTS jpo_dates_event_type_check;

-- Ajouter la nouvelle contrainte avec 'webinaire'
ALTER TABLE jpo_dates 
ADD CONSTRAINT jpo_dates_event_type_check 
CHECK (event_type IN ('jpo', 'reunion_info', 'webinaire'));

-- Ajouter des webinaires exemple pour School Talents
INSERT INTO jpo_dates (date_evenement, event_type, program, heure_debut, heure_fin, description, is_active, allow_registration)
VALUES 
  ('2025-02-15', 'webinaire', 'school-talents', '14:00', '15:00', 'Webinaire de présentation WeiD School Talents', true, true),
  ('2025-03-08', 'webinaire', 'school-talents', '14:00', '15:00', 'Webinaire de présentation WeiD School Talents', true, true),
  ('2025-03-22', 'webinaire', 'school-talents', '14:00', '15:00', 'Webinaire de présentation WeiD School Talents', true, true);