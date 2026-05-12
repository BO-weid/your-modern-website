# Fix dashboard CRM — Conversion Brochure & À rappeler aujourd'hui

Deux KPIs du `CRMDashboard` (haut de la page `/admin/crm`) sont incohérents avec les compteurs de l'onglet **Brochures** affichés juste en dessous (252 / 36 / 24 / 3 / 43 / 4). Cette plan corrige les deux pour qu'ils soient calculés sur les mêmes règles dynamiques que `BrochureLeadsTable`.

## Problème 1 — Conversion Brochure (13 % = 251 brochures → 33 candidatures)

**État actuel (`src/components/admin/CRMDashboard.tsx`)**
- Dénominateur = nombre de `contact_id` uniques dans `interactions` (brochures) → **251**
- Numérateur = nombre de lignes `candidatures` dont `contact_id` est dans la liste brochure OU `source_type='brochure'` → **33**

**État attendu (cohérent avec le tableau Brochures juste en dessous)**
- Dénominateur = **nombre de demandes de brochures** (lignes `interactions` de type brochure de l'année académique) → **252**
- Numérateur = **nombre de demandes de brochures dont le contact a au moins une candidature** (= `stats.candidate` du tableau) → **36**
- Taux affiché = `36 / 252 = 14 %`

Si une personne a fait 2 brochures et 1 candidature, elle compte pour 2/2 (mêmes règles que le tableau).

## Problème 2 — À rappeler aujourd'hui (33) > À rappeler du tableau (24)

**État actuel** : la carte additionne tous les `brochure_follow_ups` avec `call_status = 'pending'` + une règle de date, sans tenir compte du statut **dérivé**. Du coup elle inclut des leads qui sont en réalité « À suivre », « À relancer », « Qualifié » ou « Pas de réponse » dans le tableau.

**État attendu** : appliquer exactement la même cascade de statut dérivé que `getDerivedStatus()` dans `BrochureLeadsTable.tsx` :

```text
candidate > lost > follow_up > qualified > to_follow > no_answer > pending > raw
```

Un lead n'est compté dans « À rappeler aujourd'hui » **que si** son statut dérivé final = `pending`, c'est-à-dire :
- pas candidat, pas perdu, pas à relancer, pas qualifié, pas à suivre, pas pas-de-réponse
- raw `call_status = 'pending'`
- a déjà été appelé OU demande créée avant aujourd'hui
- dernier appel strictement antérieur à aujourd'hui (donc pas déjà rappelé aujourd'hui)

Résultat attendu : carte = `stats.pending` du tableau (24 dans la capture).

## Implémentation technique

Fichier impacté : `src/components/admin/CRMDashboard.tsx` uniquement (UI/calcul, pas de changement DB).

1. **Enrichir les requêtes existantes** pour disposer des mêmes signaux que `BrochureLeadsTable` :
   - `interactions` (type brochure, année académique, paginé) : ajouter `id`, `contact_id`, `created_at`
   - `brochure_follow_ups` : ajouter `interaction_id`, `call_status`, `qualification`, `first_call_status`, `second_call_status`, `manual_to_follow`, `call_date`
   - `candidatures` : déjà OK (utilisé pour `candidateSet`)
   - `contact_tasks` (status `pending`), `contact_reminders` (status `pending`), `contact_scheduled_activities` (status `scheduled`) sur les `contact_id` brochure → `plannedSet`

2. **Reproduire `getDerivedStatus`** dans le hook `useMemo` (ou extraire la fonction dans `src/lib/brochureLeadStatus.ts` partagé entre les deux composants pour éviter la duplication — **recommandé**).

3. **Recalculer les KPIs** :
   - `totalBrochures = interactions.length` (toutes les demandes, pas les contact_ids uniques)
   - `candidaturesFromBrochure = interactions.filter(derived === 'candidate').length`
   - `conversionRate = round(candidaturesFromBrochure / totalBrochures * 100)`
   - `todayFollowUps = interactions.filter(derived === 'pending')`

4. **Vérifier dynamiquement** : recharger `/admin/crm`, vérifier que la carte « Conversion Brochure » affiche 252 / 36 / 14 % et que « À rappeler aujourd'hui » = 24 (= compteur du tableau).

## Hors scope

- Pas de changement aux autres cartes (JPO, Réunions, Sans réponse +21j, Leads chauds).
- Pas de migration DB.
- Pas de modification du tableau Brochures.
