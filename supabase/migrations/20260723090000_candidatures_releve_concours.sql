-- Candidatures 5/2 & MP : relevé de notes de concours (BCE pour les khûbes ECG,
-- CCINP/Mines-Ponts/Centrale-Supélec/X-ENS pour les 5/2 scientifiques)
-- + lettre de recommandation optionnelle pour les profils déjà en prépa.
ALTER TABLE public.candidatures
  ADD COLUMN IF NOT EXISTS releve_concours_url text,
  ADD COLUMN IF NOT EXISTS lettre_recommandation_url text;
