Deux compteurs faussés sur `/admin/crm`. Deux corrections distinctes, sans toucher à la logique des autres cartes.

## 1. Onglet Brochures : « À rappeler » gonflé, « À relancer » à 0

Dans `BrochureLeadsTable.tsx`, `getDerivedStatus()` applique la règle « À rappeler aujourd'hui » même quand le statut brut est déjà `follow_up` (À relancer) ou `no_answer` (Pas de réponse). Résultat : toute fiche `follow_up` qui a déjà été appelée est reclassée en `pending` → la carte « À relancer » tombe à 0 et la carte « À rappeler » de l'onglet Brochures gonfle.

Correction ciblée, ligne ~346 :
- La règle `isToCallToday` ne doit s'appliquer que si `raw === 'pending'`.
- Tous les autres statuts bruts (`follow_up`, `no_answer`, `called`, etc.) passent directement au `return raw` final.

Effets :
- Carte **« À relancer »** (onglet Brochures) : remonte au vrai nombre de `follow_up`.
- Carte **« À rappeler »** (onglet Brochures) : ne contient plus que les vrais pending. Baisse mécaniquement.
- Cartes **« À suivre »**, **« Qualifiés »**, **« Candidat »**, **« Pas de réponse »** : inchangées.
- Carte **« À rappeler aujourd'hui »** du dashboard CRM (composant séparé `CRMDashboard.tsx`) : **non touchée**, elle reste basée sur `next_follow_up_date` due/échue.

## 2. Dashboard CRM : Conversion Brochure bloquée à 0 %

Dans `CRMDashboard.tsx`, les requêtes brochures et candidatures filtrent sur `since = new Date(new Date().getFullYear(), 8, 1)`. En mai 2026 ça donne **1er sept 2026** (futur) → 0 brochure, 0 candidature, 0 %.

Correction : calculer le début d'année académique correctement.
- Si mois courant ≥ septembre → 1er sept de l'année courante.
- Sinon → 1er sept de l'année précédente.

À appliquer aux 4 endroits qui utilisent ce `since` (`brochureInteractions`, `candidatures`, `allEventRegistrations`, `contacts`). Idéalement extrait dans un petit helper local `getAcademicYearStart()`.

Vérifié en base : 246 brochures et 234 candidatures depuis sept 2025, donc le taux passera à une valeur réaliste.

## Fichiers modifiés
- `src/components/admin/BrochureLeadsTable.tsx` — ajustement de la règle `isToCallToday` dans `getDerivedStatus`.
- `src/components/admin/CRMDashboard.tsx` — helper `getAcademicYearStart()` + remplacement des 4 occurrences du `since`.

Aucun changement de schéma, aucune migration.