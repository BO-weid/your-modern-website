Bug confirmé sur l'onglet Brochures du CRM : la colonne « Dernier appel » affiche « il y a X jours » sur des fiches qui n'ont jamais été appelées pour cette brochure.

## Cause

Dans `BrochureLeadsTable.tsx` (lignes ~182-201), `lastCallDate` est construit à partir de **deux** sources :

1. `followUp.call_date` — date d'appel propre à cette brochure (correct).
2. `lastActivityByContact.get(cid)` — dernière activité d'appel du **contact**, **toutes brochures et programmes confondus**.

La 2e source pollue la valeur : si un contact a été appelé pour une autre brochure, une candidature, un événement, etc., toutes ses fiches brochures héritent de cette date d'appel — y compris celles sans `brochure_follow_ups` (donc jamais appelées dans ce contexte).

Vérifié en base : on trouve des interactions brochure sans `brochure_follow_ups` mais avec une activité `appel_sortant` récente sur le même contact pour une autre raison.

## Correction

Dans la construction du lead (lignes ~182-201, fichier `BrochureLeadsTable.tsx`) :

- Supprimer l'utilisation de `lastActivityByContact` pour `lastCallDate`.
- `lastCallDate` = uniquement `followUp?.call_date` (présent seulement si un appel a été enregistré pour cette brochure).
- Ne plus charger ni construire `lastActivityByContact` / `activityLogs` si plus utilisé ailleurs (à vérifier avec une recherche sur la variable). S'il n'est plus référencé, retirer aussi la requête `contact_activity_logs` du `Promise.all` pour alléger.

Effets :
- Les fiches sans appel pour cette brochure n'afficheront plus « il y a X jours » → affichent « Jamais » comme prévu (branche `else` du rendu ligne ~696).
- Les fiches avec un appel enregistré gardent leur date correcte.
- La logique `getDerivedStatus` qui s'appuie sur `lead.lastCallDate` reste cohérente : « À rappeler aujourd'hui » ne se déclenchera plus à cause d'un appel cross-programme.

## Fichier modifié

- `src/components/admin/BrochureLeadsTable.tsx` — restriction de `lastCallDate` à `followUp.call_date`, retrait éventuel de la requête `contact_activity_logs` si devenue inutile.

Aucun changement de schéma, aucune migration.