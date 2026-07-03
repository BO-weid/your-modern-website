
## Diagnostic

Sur `src/components/admin/CRMDashboard.tsx`, la query `crm-dashboard-brochure-leads` récupère les 634 brochures puis fait :

```ts
supabase.from('brochure_follow_ups')
  .select(...)
  .in('interaction_id', interactionIds)   // 634 UUID
```

Avec 634 UUID, l'URL PostgREST dépasse la limite (~8 KB). La requête part en erreur silencieuse (le code fait juste `{ data: followUps }` sans check), donc `followUps = null`. Résultat :

- Aucun `followUp` n'est attaché aux leads → `getDerivedBrochureStatus` retombe systématiquement sur `pending` → **compteur "À recontacter" gonflé à 522** (au lieu de ~130).
- `realCallsByContact` reste vide → **"0 appels (30 j)", "0 appelés depuis la rentrée", "0 candidats · 0%"**.

Vérification DB : il y a bien 217 contacts prépa appelés depuis le 1er sept. et ~134 vrais pending. Les données existent, seule la lecture est cassée.

Les 3 autres `.in('contact_id', contactIds)` juste après (candidatures / tasks / reminders / scheduled) ont exactement le même problème avec 634 contact_id.

À noter, un commentaire dans le code (`// requête volontairement NON paginée (revert du hotfix)`) évoque un hotfix cassé précédemment — on remet une version correcte cette fois.

## Correction

Dans `src/components/admin/CRMDashboard.tsx`, query `crm-dashboard-brochure-leads` uniquement :

1. Ajouter un petit helper local `chunkedIn<T>(table, column, ids, select)` qui découpe la liste d'ids en morceaux de 200, fait un `.in(...)` par chunk et concatène les résultats.
2. Remplacer les 5 `.in(...)` (brochure_follow_ups sur `interaction_id`, puis candidatures / contact_tasks / contact_reminders / contact_scheduled_activities sur `contact_id`) par des appels via ce helper.
3. Garder tout le reste (mapping des leads, calcul des KPI, autres queries) inchangé — les hooks/composants voisins ne bougent pas.

## Vérification après implémentation

- Recharger `/admin/crm` :
  - "À recontacter" doit tomber à ~130 (au lieu de 522).
  - "Conversion appels" doit afficher un nombre non nul d'appelés depuis la rentrée et un ratio de conversion 30 j réel.
- Les autres compteurs (Confirmations JPO 573, Conversion Brochure 13 %, Leads chauds) doivent rester identiques.
- Aucune erreur PostgREST 414 / requête tronquée dans la console réseau.
