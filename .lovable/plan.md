## Diagnostic — comment c'est calculé aujourd'hui

Fichier : `src/hooks/useDashboardData.ts` (hook `useWeeklyStats`).

```ts
supabase.from('brochure_follow_ups')
  .select('id', { count: 'exact', head: true })
  .neq('call_status', 'pending')
  .gte('created_at', thisWeek.start)
  .lte('created_at', thisWeek.end)
```

Affiché dans `WeeklyStatCards` sous le label **"Leads rappelés"**.

### Pourquoi le compteur est faux

1. Le filtre porte sur `created_at` de `brochure_follow_ups`, c.-à-d. **la date de création de la fiche** (≈ date de demande de brochure), **pas la date d'appel**. Les leads créés la semaine dernière mais rappelés cette semaine ne sont jamais comptés.
2. Le champ global `call_status` est devenu peu fiable (laissé à `pending` même quand un 1er/2e appel a été fait — visible en base : 29 fiches encore en `pending` malgré `first_call_status` rempli).
3. Aucune notion de transition "À rappeler → autre statut" n'est mesurée.

Vérifié en base : seulement **2** fiches matchent le filtre actuel pour la semaine en cours, alors qu'il y a **176** entrées `appel_sortant` au total dans `contact_activity_logs` et **25** contacts distincts avec un `call_date` cette semaine.

## Source de vérité retenue

La table `contact_activity_logs` enregistre déjà chaque appel avec un timestamp fiable :
- `action_type = 'appel_sortant'`
- `created_at` = moment réel de l'appel
- `contact_id` = lead concerné

C'est exactement le signal "un appel a réellement été passé cette semaine".

## Nouvelle définition

**Leads rappelés (semaine)** = nombre de **contacts distincts** ayant au moins une entrée `contact_activity_logs` avec `action_type = 'appel_sortant'` dont `created_at` tombe dans la semaine.

Cela revient bien à mesurer "les leads qui sont passés de À rappeler à autre chose cette semaine", puisque cette action n'est journalisée que lorsqu'un appel est effectivement enregistré dans le CRM.

Comparaison vs. semaine précédente : même calcul sur la plage S-1.

## Modifications

### 1. `src/hooks/useDashboardData.ts`

- Dans `useWeeklyStats`, remplacer les deux requêtes `brochure_follow_ups` par :
  ```ts
  supabase.from('contact_activity_logs')
    .select('contact_id')
    .eq('action_type', 'appel_sortant')
    .gte('created_at', start).lte('created_at', end)
  ```
  puis compter les `contact_id` distincts côté client (`new Set(...).size`).
- Même remplacement dans `useWeeklyChartData` pour la série `followUps` du graphique 8 semaines (récupérer `contact_id, created_at`, regrouper par semaine en comptant les contacts distincts par bucket).

### 2. Aucune modification UI

Le label "Leads rappelés" et la carte restent identiques — seule la valeur change. Le calcul reste 100 % dynamique (toujours requêté à chaque chargement, invalidation React Query inchangée).

### 3. Hors scope

- Pas de migration SQL.
- Pas de changement à `BrochureLeadsTable` ni à la logique d'appel.
- Pas de changement à `call_status` / `first_call_status` / `second_call_status`.

## Vérification après implémentation

- Recharger `/admin` : la carte "Leads rappelés" doit afficher ~25 (ou plus, selon nouvelles entrées) au lieu de 2.
- Le chart hebdo doit montrer une courbe `followUps` cohérente avec l'activité réelle.
