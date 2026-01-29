

## Modification du formulaire de candidature WeiD School Talents

### Changements a implementer

#### 1. Champ discipline en texte libre
Remplacer le Select par un Input texte libre.

**Avant** : `[Choisir votre discipline ▼]`

**Apres** : `[Saisissez votre discipline (ex: Tennis, Piano, Danse contemporaine...)]`

#### 2. Tous les champs obligatoires (sauf lettres de recommandation)
Ajout d'asterisques (*) a tous les labels des champs obligatoires :
- Etape 1 : civilite, prenom, nom, email, telephone, niveau
- Etape 2 : profilType, discipline, niveauPratique, heuresPratiqueSemaine, lycee, ville + les 6 questions de motivation
- Etape 3 : les 5 bulletins scolaires

#### 3. Textareas 4x plus grands
Les 6 questions de motivation passent de `rows={3}` a `rows={12}`.

#### 4. Simplification des libelles (uniquement la premiere question)
Seule la premiere question de motivation sera simplifiee :

| Question | Avant | Apres |
|----------|-------|-------|
| 1. Motivation WeiD | "Expliquez en quelques phrases pourquoi vous souhaitez rejoindre WeiD School Talents ?" | "Expliquez pourquoi vous souhaitez rejoindre WeiD School Talents ? *" |
| 2. Equilibre | (inchange) | "Comment gerez-vous actuellement l'equilibre entre vos etudes et vos engagements sportifs ou artistiques ? *" |
| 3. Enseignement | (inchange) | "Si vous deviez enseigner une chose que vous avez apprise dans votre parcours sportif ou artistique a un jeune debutant, quelle serait-elle et pourquoi ? *" |
| 4. Objectifs discipline | (inchange) | "Quels sont vos objectifs a court et a long terme dans votre discipline sportive ou artistique ? *" |
| 5. Objectifs academiques | (inchange) | "Quels sont vos objectifs academiques ? *" |
| 6. Qualite/Atout | (inchange) | "Quelle qualite exploitez-vous dans la pratique de votre activite artistique ou sportive qui pourrait, selon vous, constituer un atout dans votre parcours professionnel ? *" |

#### 5. Validation a la soumission avec message d'erreur detaille
Fonction `validateSchoolTalentsForm()` qui verifie tous les champs obligatoires et affiche une liste des elements manquants.

**Message d'erreur exemple** :
```text
Veuillez completer les champs suivants :
- Discipline
- Heures de pratique / semaine
- Bulletin 3
- Objectifs academiques
```

### Fichier a modifier

| Fichier | Modification |
|---------|--------------|
| `src/pages/Candidature.tsx` | Toutes les modifications ci-dessus |

### Resume des modifications

| Element | Avant | Apres |
|---------|-------|-------|
| Champ discipline | Select avec liste | Input texte libre |
| Textareas motivation | 3 lignes | 12 lignes |
| Libelle question 1 | "Expliquez en quelques phrases..." | "Expliquez pourquoi..." |
| Libelles questions 2-6 | Inchanges | Inchanges (avec asterisque) |
| Asterisques | Partiels | Sur tous les champs obligatoires |
| Validation | Basique | Liste detaillee des champs manquants |
| Lettres recommandation | Optionnel | Reste optionnel (seule exception) |

