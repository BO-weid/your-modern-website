-- Régie marketing Meta — extension additive de l'enum de rôles existant.
-- N'altère aucun utilisateur ni aucune donnée : ajoute seulement deux libellés de rôle.
-- (Doit committer AVANT la migration qui crée les fonctions qui s'y réfèrent.)
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'marketing_member';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'marketing_admin';
