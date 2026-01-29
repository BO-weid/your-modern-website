

## Rendre les informations du representant legal obligatoires pour WeiD Prepa

### Modifications a effectuer

#### 1. Mettre a jour la fonction `validatePrepaForm()` (lignes 421-438)

Ajouter la verification des 5 champs du representant legal :
- Civilite du representant
- Prenom du representant
- Nom du representant
- Email du representant
- Telephone du representant

```typescript
// Ajouter dans validatePrepaForm() avant le return
// Step 4 - Legal representative (required)
if (!formData.parent1Civilite) errors.push('Civilité du représentant légal');
if (!formData.parent1Prenom?.trim()) errors.push('Prénom du représentant légal');
if (!formData.parent1Nom?.trim()) errors.push('Nom du représentant légal');
if (!formData.parent1Email?.trim()) errors.push('Email du représentant légal');
if (!formData.parent1Telephone?.trim()) errors.push('Téléphone du représentant légal');
```

#### 2. Mettre a jour le texte descriptif (lignes 1391-1394)

Remplacer le texte indiquant que les informations sont optionnelles par un texte obligatoire :

**Avant** :
```text
Ces informations sont optionnelles mais nous permettent de mieux accompagner votre candidature.
```

**Apres** :
```text
Ces informations sont obligatoires.
```

#### 3. Ajouter les asterisques aux labels (lignes 1399-1447)

Modifier les labels pour afficher l'asterisque dans tous les cas (pas seulement pour School Talents) :

| Ligne | Avant | Apres |
|-------|-------|-------|
| 1399 | `Civilité {isSchoolTalents && '*'}` | `Civilité *` |
| 1409 | `Prénom {isSchoolTalents && '*'}` | `Prénom *` |
| 1418 | `Nom {isSchoolTalents && '*'}` | `Nom *` |
| 1430 | `Email {isSchoolTalents && '*'}` | `Email *` |
| 1440 | `Téléphone {isSchoolTalents && '*'}` | `Téléphone *` |

#### 4. Mettre a jour les attributs `required` des inputs

Supprimer la condition `required={isSchoolTalents}` et la remplacer par `required` pour tous les champs du representant legal.

### Fichier modifie

| Fichier | Modifications |
|---------|---------------|
| `src/pages/Candidature.tsx` | Validation + UI des champs parent |

### Resultat attendu

Si un candidat Prepa (ECG ou MPSI) soumet sa candidature sans remplir les informations du representant legal, un message d'erreur s'affichera :

```text
Candidature incomplète

Veuillez compléter les champs suivants :
- Civilité du représentant légal
- Prénom du représentant légal
- Nom du représentant légal
- Email du représentant légal
- Téléphone du représentant légal
```

