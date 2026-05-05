## Objectif

Dans `/admin/test-maths`, ajouter un nouvel onglet **Classement** affichant deux tableaux (ECG et MPSI) où chaque ligne correspond à un candidat ayant passé le test, classé par score décroissant. Au-dessus de chaque tableau : la **moyenne** et la **médiane** des scores de la filière, plus quelques indicateurs (nb de candidats, meilleur score, plus bas score).

## Emplacement UI

Nouveau `TabsTrigger` "Classement" (icône `Trophy`) ajouté dans `src/pages/admin/AdminTestMaths.tsx`, placé entre "Candidatures" et "Barème & Correction".

## Composant à créer

`src/components/admin/MathTestClassementTab.tsx`

### Données récupérées (en une seule passe, sans N requêtes)
- Toutes les `candidatures` (id, program, contacts) où `program` ∈ {prepa-ecg, prepa-mpsi}.
- Toutes les `math_test_reponses` (jointes via `candidature_id`).
- Toutes les `math_test_config` (les deux programmes, toutes versions).

Puis pour chaque candidature ayant des réponses :
- Détecter `bareme_version` depuis ses réponses.
- Calculer le score via `computeMathScore(config, reponses, program)` (réutilisé tel quel).
- Conserver `{ nom, prénom, email, score_total, score_max, percent, bareme_version }`.

### Rendu par filière (ECG / MPSI)

```
┌─ Prépa ECG ──────────────────────────────────────────┐
│ 12 candidats | Moyenne 28.4/150 (19%) | Médiane 26  │
│ Min 4 · Max 84                                       │
├──────────────────────────────────────────────────────┤
│ #1  Nom Prénom        82 / 150  (55%)  ▓▓▓▓░░░       │
│ #2  ...                                               │
└──────────────────────────────────────────────────────┘
```

- Tri par `score_total` décroissant.
- Barre de progression colorée (vert ≥ 70%, ambre ≥ 50%, rouge sinon — mêmes seuils que `CandidatureRow` existant).
- Cliquer sur une ligne ouvre la même `Sheet` que l'onglet Candidatures (saisie/résultats), donc on remonte le `selectedCandidature` au parent OU on duplique l'état localement (préférence : remonter via prop `onSelect`).

### Statistiques
- **Moyenne** = `sum(score_total) / n` (arrondi 1 décimale).
- **Médiane** = valeur centrale après tri (moyenne des 2 centrales si pair).
- Affichées en valeur absolue ET en pourcentage du `score_max` (constant par filière : 150 pour ECG = 50q × 3, 165 pour MPSI = 55q × 3).
- Filtrage : seuls les candidats avec au moins 1 réponse saisie ET un barème valide (`score_max > 0`) sont inclus dans les stats et le classement. Les autres listés en dessous dans une section "Test non passé" repliable (optionnel — par défaut masqué).

## Détails techniques

- Une seule `useQuery` `['math-test-classement']` qui exécute en parallèle :
  ```ts
  const [c, r, cfg] = await Promise.all([
    supabase.from('candidatures').select('id,program,contacts(first_name,last_name,email)').in('program', [...]),
    supabase.from('math_test_reponses').select('*'),
    supabase.from('math_test_config').select('*'),
  ]);
  ```
- Calcul réalisé côté client avec `computeMathScore` existant (importé depuis `@/hooks/useMathTest`).
- Helpers `mean(arr)` / `median(arr)` définis localement dans le composant.

## Fichiers modifiés

- **Créé** : `src/components/admin/MathTestClassementTab.tsx`
- **Édité** : `src/pages/admin/AdminTestMaths.tsx` — ajout du TabsTrigger + TabsContent "classement", import de `Trophy`, et passage d'un callback `onSelect` au composant pour ouvrir la `Sheet` existante.

Aucun changement de schéma de base de données nécessaire.
