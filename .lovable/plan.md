## Problème

Dans le CRM admin, onglet **Priorité Parcoursup**, le badge ✅ Gagné s'affiche pour ~80+ leads. Or il ne devrait concerner que les personnes ayant réellement **complété/soumis** leur candidature entre le 2 juin 2026 et aujourd'hui.

## Cause

Dans `src/pages/admin/AdminCRM.tsx` (mémo `completeCandidatureContactIds`, lignes 538-589), la date de référence utilisée pour filtrer est :

```ts
const refIso = c.updated_at || c.submitted_at || c.created_at;
```

Conséquence : toute candidature dont on a simplement **modifié un champ** après le 2 juin (changement de statut manuel, fusion, note interne…) passe le filtre, même si elle n'a **jamais été soumise** ou si elle a été soumise avant la cutoff. Sur la base actuelle :

- Statuts « post-instruction » au total : ~150 candidatures
- Mais **23 seulement** ont `submitted_at >= 2026-06-02` (chiffre attendu).

Le fallback sur `updated_at` / `created_at` est donc la source du sur-comptage.

## Correctif

Dans `src/pages/admin/AdminCRM.tsx`, mémo `completeCandidatureContactIds` :

1. **Exiger `submitted_at` non null** : une candidature « gagnée » doit avoir été soumise.
2. **Filtrer uniquement sur `submitted_at >= 2026-06-02`** (plus de fallback sur `updated_at` ni `created_at`).
3. Conserver la liste actuelle des statuts « won » (déjà bonne : `complete`, `accepte`, `liste_attente`, `acompte_verse`, `proposition_acceptee`, `proposition_acceptation`, `entretien_fixe`, `a_ete_recontacte`, `delai_depasse`, `refuse` — `proposition_declinee` et `abandonne` restent exclus).
4. La date stockée dans `completeInfo` (utilisée pour l'affichage « Gagné famille ») devient `submitted_at` directement.

Aucune autre logique à toucher : `PriorityLeadsTable.tsx` consomme déjà `completeCandidatureContactIds` tel quel, et le badge ✅ Gagné disparaîtra automatiquement pour les leads qui ne respectent pas la nouvelle règle.

## Fichier modifié

- `src/pages/admin/AdminCRM.tsx` — resserrement du filtre dans le mémo `completeCandidatureContactIds`.

## Hors scope

- Pas de changement du composant `PriorityLeadsTable.tsx`.
- Pas de changement de la table `candidatures` ni des statuts.
- Pas de modification de la logique « partielle » ni de l'onglet Activité.

## Résultat attendu

Après correctif : ~23 leads affichent le badge ✅ Gagné (au lieu de 80+), correspondant aux candidatures réellement soumises depuis le 2 juin 2026.
