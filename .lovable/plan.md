
# Plan : Ajout de la question complémentaire

## Objectif

Ajouter une nouvelle question optionnelle à la fin des questions "Double Projet" pour les candidats School Talents :

**"Avez-vous un complément d'information à apporter au sujet de votre candidature ?"**

Cette question permet aux candidats de partager des informations supplémentaires qui ne rentrent pas dans les catégories précédentes.

---

## Modifications à apporter

### 1. Base de données

Ajouter une nouvelle colonne à la table `candidatures` :

```sql
ALTER TABLE candidatures 
ADD COLUMN complement_info TEXT;
```

### 2. Fichier : `src/pages/Candidature.tsx`

#### Ajouter le champ dans formData (ligne 162)

```text
qualiteAtout: '',
complementInfo: '',  // Nouveau champ
// Parent info...
```

#### Ajouter la question après "qualiteAtout" (après ligne 1618)

```text
<div>
  <Label htmlFor="complementInfo">
    Avez-vous un complément d'information à apporter au sujet de votre candidature ?
  </Label>
  <Textarea
    id="complementInfo"
    value={formData.complementInfo}
    onChange={e => handleInputChange('complementInfo', e.target.value)}
    rows={8}
    placeholder="Cette question est facultative. Vous pouvez y ajouter toute information que vous jugez pertinente pour votre candidature."
  />
</div>
```

Note : Pas d'astérisque (*) car la question est optionnelle.

### 3. Fichier : `supabase/functions/submit-candidature/index.ts`

#### Ajouter dans l'interface CandidatureRequest (ligne 50)

```text
complementInfo?: string;
```

#### Ajouter dans candidatureData (après ligne 252)

```text
qualite_atout: data.qualiteAtout || null,
complement_info: data.complementInfo || null,  // Nouveau
```

### 4. Fichier : `supabase/functions/get-candidature-progress/index.ts`

Ajouter le champ dans la récupération des données pour que le candidat retrouve sa réponse s'il revient.

### 5. Fichier : `src/pages/admin/AdminCandidatures.tsx`

Ajouter l'affichage du "Complément d'information" dans la vue détaillée des candidatures, dans la section motivation/double projet.

---

## Résumé des fichiers

| Fichier | Modification |
|---------|--------------|
| Migration SQL | Ajouter colonne `complement_info` |
| `src/pages/Candidature.tsx` | Ajouter champ formData + textarea optionnelle |
| `supabase/functions/submit-candidature/index.ts` | Sauvegarder le nouveau champ |
| `supabase/functions/get-candidature-progress/index.ts` | Récupérer le champ |
| `src/pages/admin/AdminCandidatures.tsx` | Afficher le champ dans la vue admin |

---

## Résultat attendu

- La question apparaît en dernière position des questions "Double Projet"
- Elle est clairement indiquée comme optionnelle (pas d'astérisque)
- Le candidat peut laisser le champ vide et continuer
- Si remplie, la réponse est sauvegardée en temps réel
- L'admin peut voir cette information dans la vue détaillée
