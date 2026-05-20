# Ajout du déroulé dans le mail de relance JPO

## Fichier concerné

`supabase/functions/send-jpo-reminder/index.ts` — c'est l'edge function qui envoie le mail « J-X — confirmez votre présence » déclenché depuis l'admin (table JPOConfirmation).

## Changement

Dans la variable `emailContent` (lignes 140-171), **insérer un nouveau bloc HTML « Déroulé de l'après-midi » entre l'encart date (ligne 149) et la phrase « Pour nous aider à bien vous accueillir… » (ligne 151)**.

Le bloc reprendra fidèlement le texte fourni :

- 14h30 — Accueil (David Colle et Simon Chaussende, fondateurs)
- 15h00 — Le mot des professeurs
- 15h45 — Questions / Réponses (3 sous-puces : la prépa au quotidien, nos spécificités, les candidatures)
- 16h00 — Khôlle en direct
- 16h30 — Échange avec nos étudiants & visite du campus

## Style

- Cohérent avec le reste du mail : `font-family: Georgia, serif`, couleurs sobres (texte `#333`, accent navy `#1a1a2e` pour les horaires, séparateurs légers).
- Heures en **gras** sur la même ligne que le titre de l'étape, description en dessous.
- Sous-puces du Q/R en liste à puces indentée.
- Padding/margin cohérents avec les autres blocs (≈24px de marge verticale).
- Compatible mails (HTML inline, pas de flex/grid, tables si nécessaire).

## Hors scope

- Pas de modification du sujet, des CTAs, du token de confirmation, ni du tracking `email_events`.
- Pas de changement aux autres edge functions (`send-manual-reminder`, `process-email-reminders`).
- Pas de migration DB.

## Vérification

Re-lecture visuelle du HTML rendu (l'edge function est déployée automatiquement). Test via l'admin sur un contact JPO de test.
