# Corriger "appelés" + conversion mensuelle

## Problème identifié

Dans `CRMDashboard.tsx` (ligne 112), la requête `brochure_follow_ups` **ne sélectionne pas `call_notes`**. Résultat : le filtre "a une note d'appel" est toujours faux, et il ne reste plus que `first_call_status='done'` → exactement **75** en base. D'où la persistance du chiffre.

Vérifications en base (contacts prépa depuis le 1er sept. 2025) :
- Avec seulement `first_call_status='done'` → 75 ✅ (ce qui s'affiche)
- En ajoutant `second_call_status='done'` + `call_notes` non vide → **102**
- En ajoutant aussi les statuts contact `called`/`qualified`/`follow_up`/`lost` → **105**

## Changements

### 1. Élargir la définition d'un "appel effectué" (`CRMDashboard.tsx`)

**a)** Ajouter `call_notes` à la sélection ligne 112 :
```
'… second_call_status, call_notes, manual_to_follow, …'
```

**b)** Étendre `isRealCall` (lignes 339-342) pour considérer comme "appelé" :
- `first_call_status='done'` OU `second_call_status='done'`
- OU `call_notes` non vide
- OU `call_status` ∈ `{called, qualified, follow_up, lost}` (le contact est explicitement marqué comme "appelé / qualifié / à suivre / perdu" — on a forcément eu un échange)

Attendu après correction : **~105 appelés** au lieu de 75.

### 2. Passer la conversion appels de hebdo → mensuel (`CRMDashboard.tsx` lignes 386-408)

Remplacer la fenêtre "semaine fixe lundi→dim" par une fenêtre **mois calendaire** :
- `monthStart` = 1er du mois en cours à 00h
- `prevMonthStart` = 1er du mois précédent
- `prevMonthSameMoment` = `prevMonthStart + (now - monthStart)` (même nombre de jours écoulés)
- `callsThisMonth` / `callsLastMonth` → `monthlyDelta`
- `monthlyCallConversionRate` = candidatures parmi contacts appelés ce mois-ci

### 3. Mettre à jour les libellés dans le KPI (composant qui affiche ces métriques)

- "Cette semaine" → "Ce mois-ci"
- Renommer les variables `weekly*` → `monthly*` pour cohérence
- Le tooltip/définition reste : "appelé = statut `done`, note d'appel renseignée, ou contact marqué `called/qualified/follow_up/lost`"

## Hors scope

- Aucun changement de schéma DB, RLS, ou edge function.
- `email_workflow_nodes` et le moteur d'exécution ne sont pas touchés.
- Le périmètre prépa et la période "depuis la rentrée" restent inchangés pour le compteur principal "appelés".
