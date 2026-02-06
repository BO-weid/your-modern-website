
# Plan : Options dynamiques pour le niveau de pratique School Talents

## Objectif

Modifier le champ "Niveau actuel" du formulaire WeiD School Talents pour afficher des options differentes selon le profil du candidat (sportif ou artiste), et ajouter un champ texte libre si l'artiste selectionne "Autre".

---

## Modifications a apporter

### 1. Base de donnees

Ajouter une nouvelle colonne a la table `candidatures` pour stocker le texte libre du niveau "autre" :

```sql
ALTER TABLE candidatures ADD COLUMN niveau_pratique_autre TEXT;
```

### 2. Fichier : `src/pages/Candidature.tsx`

#### a) Remplacer `niveauxPratique` par deux listes distinctes (lignes 92-99)

Supprimer l'ancienne liste unique et la remplacer par :

```text
niveauxSportifs :
- departementale -> "Departemental"
- regionale -> "Regional"
- nationale -> "National"
- internationale -> "International"

niveauxArtistiques :
- cnsm -> "CNSM"
- crr -> "CRR"
- crd -> "CRD"
- crc -> "CRC"
- cri -> "CRI"
- autre -> "Autre"
```

#### b) Ajouter `niveauPratiqueAutre` dans formData (ligne 155)

Nouveau champ apres `niveauPratique` :
```text
niveauPratique: '',
niveauPratiqueAutre: '',
```

#### c) Reinitialiser le niveau quand le profil change (lignes 1432-1434)

Quand `profilType` change, reinitialiser aussi `niveauPratique` et `niveauPratiqueAutre` car les options ne sont plus compatibles :
```text
onValueChange={v => {
  handleInputChange('profilType', v);
  handleInputChange('discipline', '');
  handleInputChange('niveauPratique', '');
  handleInputChange('niveauPratiqueAutre', '');
}}
```

#### d) Modifier le rendu du Select (lignes 1494-1501)

Le Select affiche les options selon `formData.profilType` :
- Si sportif : `niveauxSportifs`
- Si artiste : `niveauxArtistiques`

#### e) Ajouter le champ conditionnel "Autre" (apres le Select, ligne 1501)

Si `formData.profilType === 'artistique'` ET `formData.niveauPratique === 'autre'`, afficher un champ Input texte :
```text
<Input
  placeholder="Ex: Ecole de musique municipale, cours prives..."
  value={formData.niveauPratiqueAutre}
  onChange={...}
  required
/>
```

#### f) Mettre a jour la validation (ligne 438)

Ajouter une verification : si "autre" est selectionne, `niveauPratiqueAutre` doit etre rempli.

#### g) Mettre a jour la sauvegarde (lignes 283-284)

Inclure `niveauPratiqueAutre` dans les donnees envoyees a l'edge function.

#### h) Mettre a jour la recuperation (lignes 819-820)

Ajouter `niveauPratiqueAutre` dans le mapping de recuperation des donnees.

#### i) Mettre a jour la reinitialisation du formulaire (ligne 733)

Ajouter `niveauPratiqueAutre: ''` dans le reset.

### 3. Fichier : `supabase/functions/submit-candidature/index.ts`

#### a) Ajouter dans l'interface (ligne 45)

```text
niveauPratiqueAutre?: string;
```

#### b) Ajouter dans candidatureData (apres ligne 238)

```text
niveau_pratique_autre: data.niveauPratiqueAutre || null,
```

### 4. Fichier : `supabase/functions/get-candidature-progress/index.ts`

#### a) Ajouter `niveau_pratique_autre` dans les 3 requetes SELECT

Ajouter le champ dans les selects aux lignes 58, 139 et 205.

#### b) Ajouter dans le mapping de reponse (ligne 296)

```text
niveauPratiqueAutre: candidature.niveau_pratique_autre,
```

---

## Resume des fichiers

| Fichier | Modification |
|---------|-------------|
| Migration SQL | Ajouter colonne `niveau_pratique_autre` |
| `src/pages/Candidature.tsx` | Listes dynamiques, champ "autre", reset, validation, sauvegarde, recuperation |
| `supabase/functions/submit-candidature/index.ts` | Sauvegarder `niveauPratiqueAutre` |
| `supabase/functions/get-candidature-progress/index.ts` | Recuperer `niveauPratiqueAutre` |

---

## Comportement attendu

| Action | Resultat |
|--------|---------|
| Selection "Sportif" | Options : Departemental, Regional, National, International |
| Selection "Artiste" | Options : CNSM, CRR, CRD, CRC, CRI, Autre |
| Selection "Autre" (artiste) | Champ texte libre obligatoire apparait en dessous |
| Changement de profil (sportif vers artiste ou inversement) | Niveau reinitialise car les options ne sont plus compatibles |
| Fermeture et retour | Le candidat retrouve son niveau et son texte "autre" saisis |
