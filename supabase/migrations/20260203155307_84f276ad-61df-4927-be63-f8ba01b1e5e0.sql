-- Ajouter la colonne interview_date à la table candidatures
ALTER TABLE candidatures 
ADD COLUMN interview_date TIMESTAMP WITH TIME ZONE;