## Diagnostic

- Moëka BAINVEL-SATO a **1 seule candidature** en base : `prepa-ecg`.
- Elle a **1 inscription au test de maths** (`math_test_inscriptions`) avec `program = 'prepa-mpsi'`, mais `candidature_id = NULL` (pas reliée à sa candidature ECG).
- Conséquence : les écrans qui regroupent / scorent par `candidature.program` la classent en **ECG**, donc avec le **barème ECG**. C'est ce qui apparaît dans l'onglet **Candidatures** et dans l'onglet **Classement**.
- Il existe déjà la logique `useEffectiveMathTestProgram` (dans `src/components/math-test/MathTestTab.tsx`) qui, en saisie individuelle, détecte ce cas et bascule sur MPSI. Mais cette logique n'est pas utilisée par les autres vues.

## Objectif

Faire en sorte que, partout dans l'admin Test de maths, la filière retenue pour Moëka (et tout cas identique) soit celle de **l'inscription au test**, pas celle de la candidature — et donc que l'on puisse saisir et voir ses résultats avec le **barème MPSI**.

## Plan

### 1. Helper partagé `resolveEffectiveProgram`

Nouveau fichier `src/lib/mathTestEffectiveProgram.ts` :
- Construit une fois un index des inscriptions au test (clé par `candidature_id` quand renseigné, et clé par `email lowercased` en secours).
- Expose `resolveEffectiveProgram(candidature, inscriptionsIndex) → 'prepa-ecg' | 'prepa-mpsi' | program`.
- Règle : si la candidature est `prepa-ecg` mais qu'une inscription liée (par id ou email) est `prepa-mpsi`, on renvoie `prepa-mpsi`. Sinon on garde la filière de la candidature.
- Symétrique pour le cas inverse, en gardant la même logique simple.

### 2. Onglet Classement (`src/components/admin/MathTestClassementTab.tsx`)

- En plus de `candidatures`, `math_test_reponses` et `math_test_config`, charger `math_test_inscriptions` (paginé).
- Construire l'index puis, pour chaque candidature, appeler `resolveEffectiveProgram` pour décider du bucket (ECG vs MPSI) **et** du barème utilisé par `computeMathScore`.
- Résultat : Moëka apparaît dans le classement MPSI, scorée avec le barème MPSI.

### 3. Onglet Candidatures (`src/pages/admin/AdminTestMaths.tsx`)

- Charger en parallèle les inscriptions, construire le même index, le passer à `CandidatureRow`.
- `CandidatureRow` :
  - Reçoit l'index → calcule la filière effective de cette candidature.
  - Utilise cette filière pour `useMathTestConfig` et pour `computeMathScore` (badge filière et score inline alignés sur la filière du test).
- Regroupement ECG / MPSI / Autres (`ecgCandidatures`, `mpsiCandidatures`, `otherCandidatures`) basé sur la filière effective.
- Filtre déroulant "Programme" basé aussi sur la filière effective.

### 4. Sheet de détail candidature

- Lorsque le sheet s'ouvre sur Moëka, la saisie de réponses utilise déjà la bonne filière via `useEffectiveMathTestProgram` (existant). Aucune modification.
- Vérifier que `MathTestTab` (vues "Résultat" et "Réponses détaillées") utilisent aussi `useEffectiveMathTestProgram` pour le barème ; les ajuster si elles utilisent encore `candidature.program` directement (lignes ~309 et ~530).

### 5. Cas Moëka — liaison inscription ↔ candidature

- L'inscription de Moëka a `candidature_id = NULL`. Le matching par email suffit pour les vues, mais pour fiabiliser et éviter des écarts si elle change d'email, une migration de données ponctuelle remplit `candidature_id` en se basant sur l'email :
  - `update math_test_inscriptions set candidature_id = c.id from candidatures c join contacts ct on ct.id = c.contact_id where math_test_inscriptions.candidature_id is null and lower(math_test_inscriptions.email) = lower(ct.email);`
- À faire en migration de données (insert/update) une seule fois.

### Hors scope

- Pas de changement de schéma DB.
- Pas de changement du parcours candidat public.
- Pas de modification de la logique de saisie déjà fonctionnelle dans `SaisieReponses`.

### Validation

- Onglet **Classement** : Moëka apparaît dans le bloc Prépa MPSI (et plus du tout dans ECG), avec un score calculé sur le barème MPSI dès que ses réponses seront saisies.
- Onglet **Candidatures** : Moëka apparaît dans le groupe MPSI ; le score inline (et le badge filière) sont alignés sur MPSI.
- Saisie de ses réponses depuis le sheet : utilise MPSI (déjà OK).
- Les autres candidats non concernés ne changent pas de filière ni de score.