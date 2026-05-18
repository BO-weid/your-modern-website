# Plan

## 1. Onglet "Tous" — date visible

Dans `ContactRow` (src/pages/admin/AdminCRM.tsx), à droite, sous la pastille "il y a Xj", afficher la date absolue (format `12 mai 2026`) basée sur `signals.lastInteraction` (fallback : `contact.first_interaction_at` ou `contact.created_at`). Lecture seule, pas de tri ajouté.

## 2. Bouton "Prioriser" + onglet "À prioriser"

### Stockage (migration)

Ajouter une colonne `is_priority boolean default false` sur `public.contacts` (+ index partiel `WHERE is_priority = true`). Réversible : un simple toggle UI, jamais destructif.

### UI

- Dans `ContactRow`, à côté du bouton Eye, ajouter un bouton étoile (Star de lucide) :
  - vide si `is_priority = false`, plein doré sinon
  - clic (stopPropagation) → mutation Supabase `update contacts set is_priority = !current` + invalidation `crm-contacts`
- Nouveau `TabsTrigger` "À prioriser" placé juste après "Tous", avec compteur dynamique.
- Contenu de l'onglet = union dédupliquée (par contact.id) des leads suivants, triés par date d'interaction décroissante :
  1. `contact.is_priority = true` (manuels)
  2. Brochures qualifiées **chaud** ou **tiède** (statuts existants de `BrochureLeadsTable` / `brochureLeadStatus.ts`)
  3. Inscrits JPO (registrations existantes du hook `useJPORegistrations`)
  4. **Exclusion** : contacts déjà candidats (présents dans `candidatures`) — ils sont déjà "plus loin dans le funnel".
- Réutilise le même `ContactRow` + filtres (statut / univers).

## 3. Stat "Conversion appels" — 2 chiffres (semaine + total)

Dans `CRMDashboard.tsx` (lignes 303-355 et carte 590-618), aligner le format sur la carte "À recontacter" :

- **Chiffre principal** : conversion sur les 7 derniers jours (`calledThisWeek` → `candidatedThisWeek`, %).
- **Sous-ligne** : total cumulé inchangé (`{calledTotal} appelés → {calledThenCandidated} candidats · {callConversionRate}%`).
- **Évolution** : flèche ↑/↓ vs semaine précédente sur le nombre d'appels (vert si en hausse).

Le user remonte voir **>75 appels** : on vérifie côté calcul que `calledTotal` n'est pas tronqué par la limite Supabase 1000 lignes sur `brochureLeads` / `followUps`. Si c'est le cas, paginer comme déjà fait pour `interactions` (utilitaire `fetchAll` récursif `.range()`).

## Détails techniques

- Fichiers touchés : `src/pages/admin/AdminCRM.tsx`, `src/components/admin/CRMDashboard.tsx`, nouvelle migration SQL.
- Pas de modification de `EditTalentSheet`, ni de la déduplication CRM Talents.
- `is_priority` exposé via `select('*')` existant — pas de changement de hook.
- RLS : policy admin existante sur `contacts` couvre déjà l'UPDATE.

## Question rapide avant exécution

Confirme-tu :

- Champ persistant `is_priority` sur `contacts` (vs juste localStorage) ? → recommandé pour rester accessible multi-device.
- Pour l'onglet "À prioriser", exclure ou inclure les contacts déjà candidats ? exclure les candidats