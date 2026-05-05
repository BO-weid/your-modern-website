## Bugs à corriger

1. **Données manquantes** : la table `math_test_reponses` contient 1685 lignes alors que la requête Supabase est limitée à 1000 par défaut → certains candidats (notamment ceux du 15 avril) sont absents du classement.
2. **Classement non rafraîchi** après saisie d'une note dans l'onglet Candidatures.
3. **Décimales inutiles** sur les scores (ex. "61,5") — l'utilisateur veut des entiers.

## Modifications

### `src/components/admin/MathTestClassementTab.tsx`
- Charger `math_test_reponses` (et `candidatures`) avec **pagination `.range()` récursive** (par paquets de 1000) pour récupérer toutes les lignes. `math_test_config` reste petit, pas besoin.
- Afficher tous les scores **sans décimales** (`Math.round(score_total)` au lieu de `.toFixed(1)`), idem pour moyenne / médiane / min / max et `score_max`.

### `src/hooks/useMathTest.ts`
- Dans `useSaveAllReponses.onSuccess`, invalider en plus la query `['math-test-classement']` pour que le classement soit rafraîchi automatiquement à chaque sauvegarde.

Aucun changement de schéma DB.
