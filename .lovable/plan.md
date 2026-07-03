## Diagnostic

Sur l'onglet **Brochures** du CRM, la table charge 739 interactions brochure. Le code enchaîne ensuite plusieurs requêtes `.in('interaction_id', interactionIds)` / `.in('contact_id', uniqueContactIds)` avec 500 à 750 UUID dans l'URL.

PostgREST renvoie **HTTP 400 "URI too long"** (confirmé dans les logs Supabase) sur `brochure_follow_ups?interaction_id=in.(...)`. Le code fait `if (followUpsError) throw followUpsError` → la queryFn plante → `brochureLeads` reste `undefined` → toutes les cartes affichent 0 et le tableau "Aucune demande de brochure".

Cause probable du déclenchement récent : le nombre d'interactions a franchi la limite d'URL (~8 KB) ces derniers jours.

## Correctif

Dans `src/components/admin/BrochureLeadsTable.tsx`, découper toutes les requêtes `.in(...)` en lots pour rester sous la limite d'URL :

- Ajouter un helper `chunk<T>(arr, size)` (taille ~150).
- Remplacer les 5 requêtes concernées par une boucle `Promise.all(chunks.map(...))` puis concaténer les résultats :
  1. `brochure_follow_ups` (via `interaction_id`)
  2. `email_events` (via `contact_id`)
  3. `candidatures` (via `contact_id`)
  4. `contact_tasks` (via `contact_id`)
  5. `contact_reminders` (via `contact_id`)
  6. `contact_scheduled_activities` (via `contact_id`)
- Garder la gestion d'erreur, mais agréger proprement.

Aucun changement de schéma ni d'UI. Ensuite je vérifie via le réseau que les requêtes reviennent en 200 et que le tableau se remplit.

## Bonus (optionnel, à confirmer)

Auditer les autres écrans CRM (`AdminCRM.tsx`, `CandidatureSourceView`, `PriorityLeadsTable`) qui utilisent des `.in()` massifs — ils vont hitter le même bug quand les volumes grandiront.
